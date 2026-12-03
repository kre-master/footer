-- Gostos nos momentos (2026-12-03).
-- Cada jogador com conta pode dar um gosto (♥) a cada momento marcado, no video ou na lista, e tira-lo.
-- Um gosto por pessoa e por momento (chave primaria). Serve para escolher os melhores momentos da epoca
-- (jantar de fim de epoca: melhores golos, jogadas, passes...).
-- Todos os autenticados veem os gostos (para contar); cada um so da e tira os seus.
-- Apagar o momento ou a conta apaga os gostos (on delete cascade).
-- Correr depois de supabase/bookmarks-migration.sql.

create table if not exists public.game_video_bookmark_likes (
  bookmark_id uuid not null references public.game_video_bookmarks(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (bookmark_id, user_id)
);

create index if not exists game_video_bookmark_likes_user_idx on public.game_video_bookmark_likes (user_id);

alter table public.game_video_bookmark_likes enable row level security;
revoke all on table public.game_video_bookmark_likes from public, anon;
grant select, insert, delete on table public.game_video_bookmark_likes to authenticated;

drop policy if exists "moment likes read" on public.game_video_bookmark_likes;
create policy "moment likes read" on public.game_video_bookmark_likes for select to authenticated
using (true);

drop policy if exists "moment likes insert own" on public.game_video_bookmark_likes;
create policy "moment likes insert own" on public.game_video_bookmark_likes for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "moment likes delete own" on public.game_video_bookmark_likes;
create policy "moment likes delete own" on public.game_video_bookmark_likes for delete to authenticated
using (user_id = (select auth.uid()));

-- Ranking dos momentos mais gostados (para o jantar de fim de epoca).
-- security_invoker: quem consulta so ve o que as regras (RLS) das tabelas ja lhe deixam ver.
-- Exemplo: select * from public.game_video_bookmark_ranking where game_date >= '2026-09-01' limit 20;
create or replace view public.game_video_bookmark_ranking with (security_invoker = true) as
select
  bookmark.id as bookmark_id,
  bookmark.game_id,
  game.group_id,
  game.date as game_date,
  bookmark.youtube_id,
  bookmark.moment_s,
  bookmark.note,
  bookmark.author_name,
  count(liked.user_id)::integer as likes
from public.game_video_bookmarks as bookmark
left join public.games as game on game.id = bookmark.game_id
left join public.game_video_bookmark_likes as liked on liked.bookmark_id = bookmark.id
group by bookmark.id, game.group_id, game.date
order by likes desc, bookmark.created_at;

revoke all on public.game_video_bookmark_ranking from public, anon;
grant select on public.game_video_bookmark_ranking to authenticated;
