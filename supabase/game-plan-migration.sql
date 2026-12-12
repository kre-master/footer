-- Jogos regulares por clube (2026-12-12). Idempotente.
--
-- Cada clube escolhe como marca os jogos (groups.settings):
--   schedule_mode  'free'  = quando quiserem (sem dias fixos)
--                  'fixed' = dias fixos; o admin lanca a convocatoria (vem pre-preenchida com o proximo dia)
--                  'auto'  = dias fixos e a convocatoria abre sozinha auto_open_days dias antes
--   slots          [{"weekday": 0-6 (0 = domingo), "time": "HH:MM"}], um por dia, ate 7
--   auto_open_days 1..7
-- weekday/time continuam a existir (= primeiro dia), para o convite e versoes antigas da app.
--
-- private.open_scheduled_events: abre as convocatorias automaticas em falta (pg_cron de hora a hora,
-- e logo ao guardar o plano). Cada dia/hora abre so uma vez (private.auto_event_log): se o admin
-- apagar ou cancelar a convocatoria, ela nao volta a aparecer.
-- Horas em hora de Lisboa.

begin;

create table if not exists private.auto_event_log (
  group_id uuid not null references public.groups(id) on delete cascade,
  starts_at timestamptz not null,
  event_id text,
  created_at timestamptz not null default now(),
  primary key (group_id, starts_at)
);
revoke all on table private.auto_event_log from public, anon, authenticated;

-- Admin do grupo grava o plano de jogos.
create or replace function public.set_group_game_plan(p_group_id uuid, p_mode text, p_slots jsonb, p_open_days integer default 3)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_mode text := coalesce(p_mode, 'free');
  v_slots jsonb := '[]'::jsonb;
  v_first jsonb;
  v_open integer := least(greatest(coalesce(p_open_days, 3), 1), 7);
begin
  if not private.is_group_admin(p_group_id) then
    raise exception 'not_group_admin' using errcode = '42501';
  end if;
  if v_mode not in ('free', 'fixed', 'auto') then
    raise exception 'invalid_mode' using errcode = '22023';
  end if;
  if v_mode <> 'free' then
    -- Um dia por dia da semana, hora valida, ordenados de domingo a sabado.
    select coalesce(jsonb_agg(jsonb_build_object('weekday', weekday, 'time', start_time) order by weekday), '[]'::jsonb)
    into v_slots
    from (
      select distinct on ((slot ->> 'weekday')::integer)
        (slot ->> 'weekday')::integer as weekday, slot ->> 'time' as start_time
      from jsonb_array_elements(case when jsonb_typeof(p_slots) = 'array' then p_slots else '[]'::jsonb end) as slot
      where slot ->> 'weekday' ~ '^[0-6]$'
        and slot ->> 'time' ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
      order by (slot ->> 'weekday')::integer
    ) as clean;
    if jsonb_array_length(v_slots) = 0 then
      raise exception 'slots_required' using errcode = '22023';
    end if;
  end if;
  v_first := v_slots -> 0;

  update public.groups
  set settings = (coalesce(settings, '{}'::jsonb) - 'weekday' - 'time' - 'schedule_mode' - 'slots' - 'auto_open_days')
    || jsonb_build_object('schedule_mode', v_mode, 'slots', v_slots, 'auto_open_days', v_open)
    || case when v_first is not null
      then jsonb_build_object('weekday', (v_first ->> 'weekday')::integer, 'time', v_first ->> 'time')
      else '{}'::jsonb end
  where id = p_group_id;

  if v_mode = 'auto' then
    perform private.open_scheduled_events(p_group_id);
  end if;
end;
$$;

-- Abre as convocatorias automaticas que ja deviam estar abertas (todos os grupos, ou so um).
create or replace function private.open_scheduled_events(p_group_id uuid default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group record;
  v_slot jsonb;
  v_today date := (now() at time zone 'Europe/Lisbon')::date;
  v_day date;
  v_starts timestamptz;
  v_open integer;
  v_number integer;
  v_max integer;
  v_id text;
  v_count integer := 0;
begin
  for v_group in
    select grp.id, grp.name, grp.default_location, grp.settings
    from public.groups as grp
    where grp.deleted_at is null
      and grp.settings ->> 'schedule_mode' = 'auto'
      and jsonb_typeof(grp.settings -> 'slots') = 'array'
      and (p_group_id is null or grp.id = p_group_id)
  loop
    v_open := least(greatest(coalesce((v_group.settings ->> 'auto_open_days')::integer, 3), 1), 7);
    for v_slot in select value from jsonb_array_elements(v_group.settings -> 'slots') loop
      continue when not (v_slot ->> 'weekday' ~ '^[0-6]$' and v_slot ->> 'time' ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');
      for v_day in select (v_today + offs)::date from generate_series(0, v_open) as offs loop
        continue when extract(dow from v_day)::integer <> (v_slot ->> 'weekday')::integer;
        v_starts := (v_day + (v_slot ->> 'time')::time) at time zone 'Europe/Lisbon';
        continue when v_starts <= now() or v_starts - make_interval(days => v_open) > now();
        -- Ja aberta uma vez (mesmo que depois apagada) ou ja ha uma convocatoria a essa hora.
        continue when exists (select 1 from private.auto_event_log as log where log.group_id = v_group.id and log.starts_at = v_starts);
        continue when exists (
          select 1 from public.events as event
          where event.group_id = v_group.id
            and event.starts_at between v_starts - interval '90 minutes' and v_starts + interval '90 minutes'
        );

        select max((regexp_match(event.title, '^\s*(?:jogo\s*)?(\d{1,6})', 'i'))[1]::integer)
        into v_number
        from public.events as event where event.group_id = v_group.id;
        select event.max_players into v_max
        from public.events as event where event.group_id = v_group.id
        order by event.starts_at desc limit 1;

        v_id := 'e-' || (extract(epoch from now()) * 1000)::bigint || '-auto-' || left(replace(v_group.id::text, '-', ''), 8) || '-' || to_char(v_starts at time zone 'Europe/Lisbon', 'YYYYMMDDHH24MI');
        insert into public.events (id, title, sport, starts_at, location, min_players, max_players, status, visibility, group_id, created_by)
        values (
          v_id,
          case when v_number is not null then 'Jogo ' || (v_number + 1) else left(v_group.name, 60) end,
          'futsal', v_starts, coalesce(v_group.default_location, ''), 10, coalesce(v_max, 12), 'open', 'group', v_group.id, null
        );
        insert into private.auto_event_log (group_id, starts_at, event_id) values (v_group.id, v_starts, v_id);
        v_count := v_count + 1;
      end loop;
    end loop;
  end loop;
  return v_count;
end;
$$;

revoke all on function private.open_scheduled_events(uuid) from public, anon, authenticated;
revoke all on function public.set_group_game_plan(uuid, text, jsonb, integer) from public, anon;
grant execute on function public.set_group_game_plan(uuid, text, jsonb, integer) to authenticated;

commit;

-- Fora da transacao: se o pg_cron der erro aqui, ativa-o em Database > Extensions e corre so estas linhas.
select cron.unschedule('footer-open-scheduled-events') where exists (select 1 from cron.job where jobname = 'footer-open-scheduled-events');
select cron.schedule('footer-open-scheduled-events', '3 * * * *', 'select private.open_scheduled_events()');
