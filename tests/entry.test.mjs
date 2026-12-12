import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { webcrypto } from "node:crypto";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8")
  .replace(/bindEvents\(\);\r?\ninitApp\(\);/, "");

function fixture({ roster = [], alreadyMember = false, fail = false } = {}) {
  const calls = [];
  const store = new Map();
  const localStorage = {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: key => store.delete(key),
  };
  const location = new URL("https://example.org/footer/?momento=x&convite=TEST#fragment");
  const groups = [
    { group_id: "old", role: "player", is_favorite: true, groups: { name: "Primeiro" } },
    { group_id: "new", role: "player", groups: { name: "Segundo" } },
  ];
  const client = {
    from(table) {
      return {
        select() { return this; },
        eq(key, value) {
          if (table === "group_members") return this;
          assert.equal(table, "players");
          assert.equal(key, "group_id");
          assert.equal(value, "new");
          return { data: roster, error: fail ? { message: "offline" } : null };
        },
        order() { return { data: groups }; },
      };
    },
    async rpc(method, args) {
      calls.push({ method, ...args });
      if (method === "accept_group_invite") return { data: "new" };
      if (method === "preview_group_invite") return { data: [{ valid: true, already_member: alreadyMember }] };
      if (method === "get_group_invite") return { data: "club-code" };
      assert.equal(method, "create_own_player");
      return { data: "p1" };
    },
  };
  const context = createContext({
    console, URL, Intl, URLSearchParams, crypto: webcrypto, localStorage, location, client,
    history: { replaceState(_state, _title, url) { location.href = url; } },
    window: { location, localStorage, crypto: webcrypto, addEventListener() {} },
    document: { querySelector: () => null, querySelectorAll: () => [], addEventListener() {} },
  });
  const run = text => runInContext(text, context);
  run(source);
  run(`
    remoteEnabled = true;
    supabaseClient = client;
    currentSession = { user: { id: "u" } };
    currentProfile = { display_name: "Ana" };
    loadAccountState = async preferred => { groupsLoadedOk = await loadMyGroups(preferred); };
    loadRemoteState = async () => {};
    updateAccessUi = render = showView = () => {};
  `);
  return { run, calls, location };
}

test("partilhar a app nunca inclui convite, momento ou fragmento da página", () => {
  const { run } = fixture();
  assert.equal(run("getRegistrationLink()"), "https://example.org/footer/?registo=1");
  assert.equal(run("getInviteLink('club')"), "https://example.org/footer/?convite=club");
});

test("um link de registo limpa o convite pendente sem aceitar nem criar um clube", () => {
  const { run, calls, location } = fixture();
  run("capturePendingInviteFromUrl()");
  assert.equal(run("readPendingInviteCode()"), "test");
  location.href = run("getRegistrationLink()");
  run("capturePendingInviteFromUrl()");
  assert.equal(run("registrationLink"), true);
  assert.equal(run("readPendingInviteCode()"), null);
  assert.equal(location.search, "");
  assert.equal(calls.length, 0);
});

test("sem clube, Eu apresenta o jogador pessoal e o acesso a criar clube", () => {
  const { run } = fixture();
  const html = run("groupsLoadedOk = true; getMePanelHtml()");
  assert.match(html, /Ana/);
  assert.match(html, /data-me-new-club/);
  assert.doesNotMatch(html, /data-me-claim|data-me-create-player/);
});

test("a entrada usa o clube convidado mesmo com favorito e ignora duplo toque", async () => {
  const { run, calls } = fixture({ roster: [{ linked_user_id: "other" }] });
  await run("capturePendingInviteFromUrl(); refreshPendingInvite()");
  await run("Promise.all([acceptPendingInvite(), acceptPendingInvite()])");
  assert.deepEqual(calls.map(c => c.method), ["preview_group_invite", "accept_group_invite", "create_own_player"]);
  assert.equal(calls[2].p_group_id, "new");
  assert.equal(calls[2].p_name, "Ana");
  assert.equal(run("activeGroupId"), "new");
  assert.equal(run("readPendingInviteCode()"), null);
  await run("loadMyGroups()");
  assert.equal(run("activeGroupId"), "old");
});

test("dono que só organiza fica sem ficha do clube", async () => {
  const { run, calls } = fixture();
  assert.equal(await run("enterClub('new', false)"), true);
  assert.equal(calls.length, 0);
});

test("reabrir um convite não inscreve como jogador quem já era membro", async () => {
  const { run, calls } = fixture({ alreadyMember: true });
  await run("capturePendingInviteFromUrl(); refreshPendingInvite()");
  await run("acceptPendingInvite()");
  assert.equal(run("activeGroupId"), "new");
  assert.equal(calls.some(c => c.method === "create_own_player"), false);
});

for (const [name, options] of [
  ["ficha já ligada", { roster: [{ linked_user_id: "u" }] }],
  ["ficha livre com possível histórico", { roster: [{ linked_user_id: null }] }],
  ["falha de leitura do plantel", { fail: true }],
  ["pedido de associação pendente", { pending: true }],
]) {
  test("não criar uma ficha automaticamente em caso de " + name, async () => {
    const { run, calls } = fixture(options);
    if (options.pending) run('playerClaims = [{user_id:"u",status:"pending"}]');
    await run("enterClub('new', true)");
    assert.equal(calls.length, 0);
  });
}

test("um convite recebido depois de mudar de clube é descartado", async () => {
  const { run } = fixture();
  assert.equal(await run('isAdmin = true; activeGroupId = "old"; var task = loadInviteCode(false); activeGroupId = "new"; task'), false);
  assert.equal(run("currentInviteCode"), null);
});
