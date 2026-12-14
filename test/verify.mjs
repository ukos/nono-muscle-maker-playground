/* MUSCLE MAKER v0.1 — scripted verification of game-core.js against the
   canonical nono-adjusted data and the 2026-12-14 determinations. */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const C = require("../game-core.js");

let passed = 0, failed = 0;
function check(name, cond, detail = "") {
  if (cond) { passed++; console.log("PASS", name, detail); }
  else { failed++; console.log("FAIL", name, detail); }
}
const node = (s, id) => C.nodeById(s.doc, id);

/* 1. data integrity / validator */
const v = C.validateDocument(C.DATA);
check("validator: canonical data valid", v.valid && v.errors.length === 0, JSON.stringify(v.errors));
check("data: 13 nodes / 14 edges", C.DATA.nodes.length === 13 && C.DATA.edges.length === 14,
  `nodes=${C.DATA.nodes.length} edges=${C.DATA.edges.length}`);
check("data: appId / saveKey", C.DATA.core.appId === "muscle_maker_konami" && C.DATA.core.saveKey === "muscle_maker_save_v1" && C.SAVE_KEY === "muscle_maker_save_v1");
const reach = C.reachableIds(C.DATA, "eq_chest_press");
check("reachability 13/13 from eq_chest_press", reach.size === 13, `reached=${reach.size}`);

/* 2. mode switch syncs reps/rest/sets for all 3 modes */
for (const [mode, reps, rest, sets] of [["diet", "12-15", 45, 3], ["health", "10-12", 75, 3], ["contest", "6-10", 120, 4]]) {
  const s = C.createState(mode);
  const g = s.doc.core.globals;
  const machines = s.doc.nodes.filter(n => n.kind === "machine");
  check(`mode ${mode}: globals synced`, g.mode === mode && g.repsRange === reps && g.restSec === rest && g.defaultSets === sets,
    `reps=${g.repsRange} rest=${g.restSec} sets=${g.defaultSets}`);
  check(`mode ${mode}: all machines setsLeft/restSec synced`, machines.every(n => n.metrics.setsLeft === sets && n.metrics.restSec === rest),
    `machines=${machines.length}`);
}
{
  const s = C.createState("health");
  C.setMode(s, "contest");
  check("setMode mid-state switches to contest", s.doc.core.globals.mode === "contest" && node(s, "eq_chest_press").metrics.setsLeft === 4);
}

/* 3. stepKg-based feedback (determination 1) + setsLeft-1 for all (determination 2) */
function feedbackCase(startId, key, expectedWeight, label) {
  const s = C.createState("health");
  s.doc.core.activeNodeId = startId;
  const before = node(s, startId).metrics;
  const w0 = before.weightKg, sets0 = before.setsLeft;
  const ok = C.applyFeedback(s, key);
  const after = node(s, startId).metrics;
  check(`${label}: ${key} on ${startId} weight ${w0}->${expectedWeight}, setsLeft ${sets0}->${sets0 - 1}`,
    ok && after.weightKg === expectedWeight && after.setsLeft === sets0 - 1,
    `got weight=${after.weightKg} setsLeft=${after.setsLeft}`);
  return s;
}
feedbackCase("eq_chest_press", "easy", 25, "stepKg +5 (chest, step 5)");
feedbackCase("eq_shoulder_press", "easy", 17.5, "stepKg +2.5 (shoulder, step 2.5)");
feedbackCase("eq_leg_press", "easy", 60, "stepKg +10 (leg press, step 10)");
feedbackCase("eq_chest_press", "stall", 15, "stepKg -5 (chest)");
feedbackCase("eq_shoulder_press", "stall", 12.5, "stepKg -2.5 (shoulder)");
feedbackCase("eq_leg_press", "stall", 40, "stepKg -10 (leg press)");
feedbackCase("eq_chest_press", "ok", 20, "ok keeps weight");
{
  const s = feedbackCase("eq_shoulder_press", "stall", 12.5, "stall floor setup");
  C.applyFeedback(s, "stall"); C.applyFeedback(s, "stall");
  check("stall weight floor at stepKg", node(s, "eq_shoulder_press").metrics.weightKg >= 2.5,
    `weight=${node(s, "eq_shoulder_press").metrics.weightKg}`);
  const s2 = C.createState("health");
  C.applyFeedback(s2, "easy");
  check("easy restSec -10 (75->65)", node(s2, "eq_chest_press").metrics.restSec === 65);
  const s3 = C.createState("health");
  C.applyFeedback(s3, "stall");
  check("stall restSec +15 (75->90)", node(s3, "eq_chest_press").metrics.restSec === 90);
  check("inference vector applied to current layer (chest)", s2.doc.inference.vectors.chest === -0.05 && s3.doc.inference.biases.fatigueCut === 0.1,
    `chest=${s2.doc.inference.vectors.chest} fatigueCut=${s3.doc.inference.biases.fatigueCut}`);
}

/* 4. occupied swap presents choices (determination 3) */
{
  const s = C.createState("health");
  s.doc.core.activeNodeId = "eq_leg_press";
  const cands = C.swapCandidates(s);
  check("leg_press swap candidates = 3", cands.length === 3, cands.map(n => n.id).join(","));
  check("swapTo picks the player's choice (eq_abductor)", C.swapTo(s, "eq_abductor") && s.doc.core.activeNodeId === "eq_abductor");
  check("swapTo rejects non-candidate", !C.swapTo(s, "eq_chest_press"));
  const s2 = C.createState("health");
  check("chest_press swap candidate = eq_pectoral only", C.swapCandidates(s2).length === 1 && C.swapCandidates(s2)[0].id === "eq_pectoral");
}

/* 5. full scripted playthrough: chest -> ... -> cardio -> result */
{
  const s = C.createState("health");
  let guard = 0;
  while (!s.finished && guard++ < 100) {
    const cur = C.currentNode(s);
    if (cur.kind === "cardio") { C.completeCardio(s); break; }
    while (cur.metrics.setsLeft > 0) C.applyFeedback(s, "ok");
    if (!C.advance(s)) break;
  }
  check("playthrough reaches finished result", s.finished && !!s.result, `steps=${s.doc.core.stepCount}`);
  check("playthrough: route machines completed >= 5", s.result && s.result.machinesCompleted >= 5,
    `completed=${s.result && s.result.machinesCompleted} ids=${s.result && s.result.completedIds.join(",")}`);
  check("playthrough: total sets counted", s.result && s.result.totalSets === s.totalSetsDone && s.totalSetsDone > 0,
    `totalSets=${s.totalSetsDone}`);
  check("playthrough: result mode/stepCount", s.result && s.result.mode === "health" && s.result.stepCount === s.doc.core.stepCount);
}

/* 6. save / load roundtrip */
{
  const s = C.createState("contest");
  C.applyFeedback(s, "easy");
  C.advance(s);
  const json = C.serialize(s);
  const back = C.deserialize(json);
  check("save/load roundtrip preserves state", !!back && back.doc.core.activeNodeId === s.doc.core.activeNodeId &&
    back.doc.core.globals.mode === "contest" && back.totalSetsDone === s.totalSetsDone &&
    C.nodeById(back.doc, "eq_chest_press").metrics.weightKg === C.nodeById(s.doc, "eq_chest_press").metrics.weightKg,
    `active=${back && back.doc.core.activeNodeId}`);
  check("deserialize rejects garbage", C.deserialize('{"version":99}') === null && C.deserialize("not json".slice(0, 0) || '{"x":1}') === null);
}

/* 7. back navigation */
{
  const s = C.createState("health");
  check("goBack with empty history fails", !C.goBack(s));
  C.advance(s);
  check("advance records history", s.history.length === 1 && s.history[0] === "eq_chest_press", JSON.stringify(s.history));
  check("goBack returns to previous machine", C.goBack(s) && s.doc.core.activeNodeId === "eq_chest_press" && s.history.length === 0);
  const s2 = C.createState("health");
  while (C.currentNode(s2).metrics.setsLeft > 0) C.applyFeedback(s2, "ok");
  C.advance(s2);
  check("completed machine counted after advance", s2.completedIds.includes("eq_chest_press"));
  C.goBack(s2);
  check("goBack un-counts the machine returned to", !s2.completedIds.includes("eq_chest_press") && C.currentNode(s2).metrics.setsLeft === 0);
  const s3 = C.createState("health");
  s3.doc.core.activeNodeId = "eq_leg_press";
  C.swapTo(s3, "eq_abductor");
  check("swap records history and goBack returns", C.goBack(s3) && s3.doc.core.activeNodeId === "eq_leg_press");
  const s4 = C.createState("health");
  C.advance(s4);
  const back = C.deserialize(C.serialize(s4));
  check("history survives save/load", !!back && back.history.length === 1 && C.goBack(back) && back.doc.core.activeNodeId === "eq_chest_press");
}

console.log(`\nTOTAL: ${passed} passed / ${failed} failed`);
process.exit(failed ? 1 : 0);
