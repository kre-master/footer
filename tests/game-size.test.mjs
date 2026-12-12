import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { webcrypto } from "node:crypto";

// Jogos grandes (2026-12-12): maximo por convocatoria ate 30 e equipas desiguais.
const source = readFileSync(new URL("../app.js", import.meta.url), "utf8")
  .replace(/bindEvents\(\);\r?\ninitApp\(\);/, "");

function setup() {
  const context = createContext({
    console, Intl, crypto: webcrypto, URLSearchParams, performance,
    window: { FIVE5_CONFIG: {}, location: { search: "" }, crypto: webcrypto, addEventListener() {} },
    document: { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } },
    localStorage: { getItem() { return null; }, setItem() {} },
  });
  const run = (code) => runInContext(code, context);
  run(source);
  run(`var makePlayers = (n) => Array.from({ length: n }, (_, i) => player("p" + i, "J" + i,
    40 + (i * 7) % 50, 40 + (i * 11) % 50, 40 + (i * 5) % 50, 40 + (i * 13) % 50, 40 + (i * 3) % 50, 40 + (i * 17) % 50, 40 + (i * 19) % 50));`);
  return { run, json: (code) => JSON.parse(run(`JSON.stringify(${code})`)) };
}

test("o maximo de jogadores fica entre 10 e 30", () => {
  const app = setup();
  assert.equal(app.run("clampGameMaxPlayers(18)"), 18);
  assert.equal(app.run("clampGameMaxPlayers(30)"), 30);
  assert.equal(app.run("clampGameMaxPlayers(40)"), 30);
  assert.equal(app.run("clampGameMaxPlayers(4)"), 10);
  assert.equal(app.run("clampGameMaxPlayers(undefined)"), 12);
  assert.equal(app.run("describeTeamSplit(17)"), "9 contra 8");
});

for (const n of [15, 17, 18, 22, 29, 30]) {
  test(`faz equipas equilibradas com ${n} jogadores`, () => {
    const app = setup();
    const result = app.json(`generateSuggestions(makePlayers(${n}), []).map((s) => ({ a: s.teamA.length, b: s.teamB.length, diff: s.diffTotal, ids: [...s.teamA, ...s.teamB].map((p) => p.id) }))`);
    assert.ok(result.length > 1);
    const best = result[0];
    assert.equal(best.a + best.b, n);
    assert.ok(Math.abs(best.a - best.b) <= 1);
    assert.equal(new Set(best.ids).size, n);
    assert.ok(best.diff <= 3, `diferenca ${best.diff}`);
  });
}

test("a pesquisa para jogos grandes encontra a melhor divisao de 14", () => {
  const app = setup();
  const exhaustive = app.run("generateSuggestions(makePlayers(14), [])[0].score");
  const searched = app.run(`searchTeamDivisions(makePlayers(14), 7, { pairHistory: new Map(), teamHistory: new Map(), ratingOptions: { ratingFor: getPlayerRatingForBalance } })
    .sort((a, b) => a.score - b.score)[0].score`);
  assert.equal(searched, exhaustive);
});

test("cada jogador tem um lugar proprio no campo ate 15 por equipa", () => {
  const app = setup();
  for (let size = 5; size <= 15; size += 1) {
    const spots = app.json(`Array.from({ length: ${size} }, (_, i) => getPosition("a", i, ${size}))`);
    assert.equal(new Set(spots.map((p) => `${p.x}:${p.y}`)).size, size, `equipa de ${size}`);
    spots.forEach((p) => assert.ok(p.x > 0 && p.x < 50 && p.y > 0 && p.y < 100));
  }
  assert.equal(app.run('getPitchClass(6, 6)'), "pitch");
  assert.equal(app.run('getPitchClass(9, 8)'), "pitch pitch-crowded pitch-packed");
  assert.equal(app.run('getPitchClass(15, 14)'), "pitch pitch-crowded pitch-packed pitch-full");
  assert.deepEqual(app.json("getFieldLines(15)"), [5, 5, 5]);
  assert.deepEqual(app.json("getFieldLines(13)"), [5, 4, 4]);
  assert.equal(app.run('getGameFormatLabel({ teamA: ["a","b","c"], teamB: ["d","e"] })'), "3V2");
});
