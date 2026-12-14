/* MUSCLE MAKER ― One More Rep (appId: muscle_maker_konami)
   Game logic core — a browser port of the Unified Node Engine v1.9
   (unifiedNodeEngine.ts: validateDocument + applyAction semantics).
   This is NOT the NONO GAMES common core socialCore.js; it is not used.
   Pure logic: browser (window.MuscleCore) and Node (module.exports).

   App-layer determinations (nono-side-determinations-2026-12-14, MUSCLE):
   1. easy/stall weight change = +/-1 x the TARGET machine's stepKg,
      overriding the data's fixed +/-5 literal.
   2. All three feedbacks decrement setsLeft by 1 (already in the data).
   3. swap edges are presented to the player as choices (swapTo());
      the engine's weight-max auto-select is NOT used for occupied. */
(function (global) {
"use strict";

var SAVE_KEY = "muscle_maker_save_v1";
var DATA = {"core": {"appId": "muscle_maker_konami", "coreVersion": "1.9", "domain": "workout", "activeNodeId": "eq_chest_press", "stepCount": 0, "globals": {"mode": "health", "modeSwitchRule": "set_globals_mode_and_sync_reps_rest_sets", "targetMinutes": 45, "repsRange": "10-12", "restSec": 75, "defaultSets": 3, "dietRepsRange": "12-15", "dietRestSec": 45, "dietDefaultSets": 3, "contestRepsRange": "6-10", "contestRestSec": 120, "contestDefaultSets": 4, "healthRepsRange": "10-12", "healthRestSec": 75, "healthDefaultSets": 3, "cardioStepEnabled": true}, "title": "MUSCLE MAKER ― One More Rep", "saveKey": "muscle_maker_save_v1"}, "nodes": [{"id": "eq_chest_press", "label": "チェストプレス", "kind": "machine", "layer": "chest", "metrics": {"weightKg": 20, "stepKg": 5, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "chest_push"}, "tags": ["compound", "horizontal_push", "konami_ref"]}, {"id": "eq_pectoral", "label": "ペクトラル", "kind": "machine", "layer": "chest", "metrics": {"weightKg": 15, "stepKg": 5, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "chest_fly"}, "tags": ["isolation", "horizontal_adduction", "konami_ref"]}, {"id": "eq_lat_pulldown", "label": "ラットプルダウン", "kind": "machine", "layer": "back", "metrics": {"weightKg": 25, "stepKg": 5, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "back_pull"}, "tags": ["compound", "vertical_pull", "konami_ref"]}, {"id": "eq_low_row", "label": "ローロー", "kind": "machine", "layer": "back", "metrics": {"weightKg": 25, "stepKg": 5, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "back_row"}, "tags": ["compound", "horizontal_pull", "konami_ref"]}, {"id": "eq_shoulder_press", "label": "ショルダープレス", "kind": "machine", "layer": "shoulder", "metrics": {"weightKg": 15, "stepKg": 2.5, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "shoulder_press"}, "tags": ["compound", "vertical_push", "konami_ref"]}, {"id": "eq_leg_press", "label": "レッグプレス", "kind": "machine", "layer": "legs_glutes", "metrics": {"weightKg": 50, "stepKg": 10, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "leg_press"}, "tags": ["compound", "lower_body", "konami_ref"]}, {"id": "eq_leg_extension", "label": "レッグエクステンション", "kind": "machine", "layer": "legs_glutes", "metrics": {"weightKg": 20, "stepKg": 5, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "quad_iso"}, "tags": ["isolation", "quads", "konami_ref"]}, {"id": "eq_leg_curl", "label": "レッグカール", "kind": "machine", "layer": "legs_glutes", "metrics": {"weightKg": 20, "stepKg": 5, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "ham_iso"}, "tags": ["isolation", "hamstrings", "konami_ref"]}, {"id": "eq_total_abdominal", "label": "トータルアブドミナル", "kind": "machine", "layer": "core", "metrics": {"weightKg": 15, "stepKg": 5, "setsLeft": 3, "restSec": 60}, "state": {"occupied": false, "swapGroup": "core_crunch"}, "tags": ["isolation", "core", "konami_ref"]}, {"id": "cardio_finisher", "label": "締め有酸素ステップ", "kind": "cardio", "layer": "cardio", "metrics": {"minutes": 15, "intensityLevel": 2}, "state": {"modality": "treadmill_or_bike", "completed": false}, "tags": ["finisher", "cardio"]}, {"id": "eq_abductor", "label": "アブダクター", "kind": "machine", "layer": "legs_glutes", "metrics": {"weightKg": 20, "stepKg": 5, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "hip_abduction"}, "tags": ["isolation", "gluteus_medius", "konami_ref"]}, {"id": "eq_adductor", "label": "アダクター", "kind": "machine", "layer": "legs_glutes", "metrics": {"weightKg": 20, "stepKg": 5, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "hip_adduction"}, "tags": ["isolation", "adductors", "konami_ref"]}, {"id": "eq_multi_hip", "label": "マルチヒップ", "kind": "machine", "layer": "legs_glutes", "metrics": {"weightKg": 15, "stepKg": 5, "setsLeft": 3, "restSec": 75}, "state": {"occupied": false, "swapGroup": "multi_hip"}, "tags": ["compound", "hip_extension_flexion", "konami_ref"]}], "edges": [{"from": "eq_chest_press", "to": "eq_pectoral", "relation": "swap", "weight": 0.9}, {"from": "eq_pectoral", "to": "eq_chest_press", "relation": "swap", "weight": 0.9}, {"from": "eq_chest_press", "to": "eq_lat_pulldown", "relation": "next", "weight": 1.0}, {"from": "eq_lat_pulldown", "to": "eq_low_row", "relation": "swap", "weight": 0.9}, {"from": "eq_lat_pulldown", "to": "eq_shoulder_press", "relation": "next", "weight": 1.0}, {"from": "eq_shoulder_press", "to": "eq_leg_press", "relation": "next", "weight": 1.0}, {"from": "eq_leg_press", "to": "eq_leg_extension", "relation": "swap", "weight": 0.85}, {"from": "eq_leg_press", "to": "eq_leg_curl", "relation": "swap", "weight": 0.85}, {"from": "eq_leg_press", "to": "eq_abductor", "relation": "swap", "weight": 0.85}, {"from": "eq_leg_press", "to": "eq_total_abdominal", "relation": "next", "weight": 1.0}, {"from": "eq_total_abdominal", "to": "cardio_finisher", "relation": "next", "weight": 1.0}, {"from": "eq_abductor", "to": "eq_adductor", "relation": "swap", "weight": 0.9}, {"from": "eq_adductor", "to": "eq_multi_hip", "relation": "swap", "weight": 0.85}, {"from": "eq_multi_hip", "to": "eq_leg_press", "relation": "next", "weight": 1.0}], "actions": {"easy": {"label": "余裕", "effects": [{"target": "metrics.weightKg", "op": "add", "value": 5}, {"target": "metrics.setsLeft", "op": "add", "value": -1}, {"target": "metrics.restSec", "op": "add", "value": -10}, {"target": "inference.vectors.chest", "op": "add", "value": -0.05}]}, "ok": {"label": "適正", "effects": [{"target": "metrics.setsLeft", "op": "add", "value": -1}]}, "stall": {"label": "失速", "effects": [{"target": "metrics.weightKg", "op": "add", "value": -5}, {"target": "metrics.setsLeft", "op": "add", "value": -1}, {"target": "metrics.restSec", "op": "add", "value": 15}, {"target": "inference.vectors.chest", "op": "add", "value": 0.15}, {"target": "inference.biases.fatigueCut", "op": "add", "value": 0.1}]}, "occupied": {"label": "使用中", "effects": [{"target": "activeNodeId", "op": "swap_edge", "value": "swap"}]}, "advance": {"label": "次の種目へ", "effects": [{"target": "activeNodeId", "op": "advance_node", "value": "next"}]}}, "inference": {"vectors": {"chest": 0.0, "back": 0.0, "shoulder": 0.0, "legs_glutes": 0.0, "core": 0.0}, "biases": {"fatigueCut": 0.0, "cardioMinutes": 15}}};

var MODES = {
  diet:    { id: "diet",    label: "ダイエット", repsRange: DATA.core.globals.dietRepsRange,    restSec: DATA.core.globals.dietRestSec,    defaultSets: DATA.core.globals.dietDefaultSets },
  health:  { id: "health",  label: "健康",       repsRange: DATA.core.globals.healthRepsRange,  restSec: DATA.core.globals.healthRestSec,  defaultSets: DATA.core.globals.healthDefaultSets },
  contest: { id: "contest", label: "コンテスト", repsRange: DATA.core.globals.contestRepsRange, restSec: DATA.core.globals.contestRestSec, defaultSets: DATA.core.globals.contestDefaultSets }
};
var REST_MIN = 30, REST_MAX = 180;

function deepClone(o) { return JSON.parse(JSON.stringify(o)); }
function nodeById(doc, id) { return doc.nodes.find(function (n) { return n.id === id; }) || null; }
function edgesFrom(doc, id, relation) {
  return doc.edges.filter(function (e) { return e.from === id && (!relation || e.relation === relation); });
}

/* ---- validator: port of unifiedNodeEngine.validateDocument ---- */
function validateDocument(input) {
  var errors = [];
  function push(p, m) { errors.push({ path: p, message: m }); }
  function isObj(v) { return typeof v === "object" && v !== null && !Array.isArray(v); }
  function isPrim(v) { return v === null || typeof v === "string" || typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v)); }
  if (!isObj(input)) return { valid: false, errors: [{ path: "$", message: "Document root must be a plain object." }] };
  var core = input.core, nodeIds = new Set();
  if (!isObj(core)) push("$.core", "Required object 'core' is missing.");
  else {
    if (typeof core.appId !== "string" || !core.appId) push("$.core.appId", "Must be a non-empty string.");
    if (core.coreVersion !== "1.9") push("$.core.coreVersion", "Must equal '1.9'.");
    if (["workout", "dungeon_defense"].indexOf(core.domain) < 0) push("$.core.domain", "Must be workout|dungeon_defense.");
    if (typeof core.activeNodeId !== "string" || !core.activeNodeId) push("$.core.activeNodeId", "Must be a non-empty string.");
    if (!Number.isInteger(core.stepCount) || core.stepCount < 0) push("$.core.stepCount", "Must be an integer >= 0.");
    if (!isObj(core.globals)) push("$.core.globals", "Must be an object.");
    else for (var gk in core.globals) if (!isPrim(core.globals[gk])) push("$.core.globals." + gk, "Must be primitive.");
  }
  if (!Array.isArray(input.nodes)) push("$.nodes", "Required array 'nodes' is missing.");
  else input.nodes.forEach(function (node, idx) {
    var p = "$.nodes[" + idx + "]";
    if (!isObj(node)) { push(p, "Node entry must be an object."); return; }
    if (typeof node.id !== "string" || !node.id) push(p + ".id", "Must be a non-empty string.");
    else if (nodeIds.has(node.id)) push(p + ".id", "Duplicate node id '" + node.id + "'.");
    else nodeIds.add(node.id);
    if (typeof node.label !== "string") push(p + ".label", "Must be a string.");
    if (typeof node.kind !== "string") push(p + ".kind", "Must be a string.");
    if (!isObj(node.metrics)) push(p + ".metrics", "Must be a numeric record.");
    else for (var mk in node.metrics) if (typeof node.metrics[mk] !== "number" || !Number.isFinite(node.metrics[mk])) push(p + ".metrics." + mk, "Metric value must be a finite number.");
    if (!Array.isArray(node.tags) || !node.tags.every(function (t) { return typeof t === "string"; })) push(p + ".tags", "Must be an array of strings.");
  });
  if (isObj(core) && typeof core.activeNodeId === "string" && nodeIds.size && !nodeIds.has(core.activeNodeId))
    push("$.core.activeNodeId", "Node '" + core.activeNodeId + "' does not exist in nodes.");
  if (!Array.isArray(input.edges)) push("$.edges", "Required array 'edges' is missing.");
  else input.edges.forEach(function (edge, idx) {
    var p = "$.edges[" + idx + "]";
    if (!isObj(edge)) { push(p, "Edge entry must be an object."); return; }
    if (!nodeIds.has(edge.from)) push(p + ".from", "Unknown source node '" + edge.from + "'.");
    if (!nodeIds.has(edge.to)) push(p + ".to", "Unknown target node '" + edge.to + "'.");
    if (["next", "swap", "corridor", "vertical", "bypass"].indexOf(edge.relation) < 0) push(p + ".relation", "Unsupported relation '" + edge.relation + "'.");
    if (edge.weight !== undefined && (typeof edge.weight !== "number" || !Number.isFinite(edge.weight))) push(p + ".weight", "Must be a finite number if provided.");
  });
  if (!isObj(input.actions)) push("$.actions", "Required object 'actions' is missing.");
  else for (var ak in input.actions) {
    var act = input.actions[ak], p2 = "$.actions." + ak;
    if (!isObj(act)) { push(p2, "Action definition must be an object."); continue; }
    if (typeof act.label !== "string") push(p2 + ".label", "Must be a string.");
    if (!Array.isArray(act.effects)) push(p2 + ".effects", "Must be an array.");
    else act.effects.forEach(function (ef, i) {
      var ep = p2 + ".effects[" + i + "]";
      if (!isObj(ef)) { push(ep, "Effect must be an object."); return; }
      if (typeof ef.target !== "string" || !ef.target) push(ep + ".target", "Must be a non-empty target path.");
      if (["add", "clamp", "set", "swap_edge", "advance_node"].indexOf(ef.op) < 0) push(ep + ".op", "Unsupported op '" + ef.op + "'.");
      if (!("value" in ef)) push(ep + ".value", "Required field 'value' is missing.");
    });
  }
  if (!isObj(input.inference)) push("$.inference", "Required object 'inference' is missing.");
  else ["vectors", "biases"].forEach(function (field) {
    var rec = input.inference[field];
    if (!isObj(rec)) push("$.inference." + field, "Must be a numeric record.");
    else for (var k in rec) if (typeof rec[k] !== "number" || !Number.isFinite(rec[k])) push("$.inference." + field + "." + k, "Inference value must be a finite number.");
  });
  return { valid: errors.length === 0, errors: errors };
}

/* ---- reachability (BFS over all edges, undirected traversal of directed edges) ---- */
function reachableIds(doc, startId) {
  var seen = new Set([startId]), queue = [startId];
  while (queue.length) {
    var cur = queue.shift();
    doc.edges.forEach(function (e) {
      if (e.from === cur && !seen.has(e.to)) { seen.add(e.to); queue.push(e.to); }
    });
  }
  return seen;
}

/* ---- mode sync (globals.modeSwitchRule = set_globals_mode_and_sync_reps_rest_sets)
   App-layer choice (see BUILD-NOTES): syncing a mode sets globals
   mode/repsRange/restSec/defaultSets AND resets every machine node's
   setsLeft/restSec to the mode defaults. Weights are preserved. ---- */
function syncMode(doc, modeId) {
  var m = MODES[modeId];
  if (!m) throw new Error("Unknown mode '" + modeId + "'.");
  doc.core.globals.mode = modeId;
  doc.core.globals.repsRange = m.repsRange;
  doc.core.globals.restSec = m.restSec;
  doc.core.globals.defaultSets = m.defaultSets;
  doc.nodes.forEach(function (n) {
    if (n.kind === "machine") { n.metrics.setsLeft = m.defaultSets; n.metrics.restSec = m.restSec; }
  });
  return doc;
}

function createState(modeId) {
  var doc = deepClone(DATA);
  syncMode(doc, modeId || DATA.core.globals.mode || "health");
  return {
    version: 1,
    doc: doc,
    completedIds: [],     // machines whose setsLeft reached 0 and were left via advance
    history: [],          // stack of previously visited node ids, for the back button
    totalSetsDone: 0,
    finished: false,
    result: null
  };
}
function setMode(state, modeId) { syncMode(state.doc, modeId); return state; }
function currentNode(state) { return nodeById(state.doc, state.doc.core.activeNodeId); }
function swapCandidates(state, nodeId) {
  var doc = state.doc, id = nodeId || doc.core.activeNodeId;
  return edgesFrom(doc, id, "swap").map(function (e) { return nodeById(doc, e.to); }).filter(Boolean);
}
function nextCandidate(state, nodeId) {
  var doc = state.doc, id = nodeId || doc.core.activeNodeId;
  var e = edgesFrom(doc, id, "next")[0];
  return e ? nodeById(doc, e.to) : null;
}

/* Generic effect application mirroring the TS engine, except:
   - metrics.weightKg add on easy/stall is replaced by +/- stepKg (determination 1);
     the sign is taken from the data effect value.
   - inference.vectors.<layer>: the data hardcodes "chest"; the app layer
     applies the delta to the CURRENT node's layer when that layer has a
     vector (chest/back/shoulder/legs_glutes/core), otherwise skips it. */
function applyEffects(state, actionKey) {
  var doc = state.doc, node = currentNode(state);
  var action = doc.actions[actionKey];
  if (!action) throw new Error("Unknown action '" + actionKey + "'.");
  action.effects.forEach(function (ef) {
    if (ef.op === "swap_edge" || ef.op === "advance_node") return; // handled by swapTo()/advance()
    var parts = ef.target.split(".");
    if (ef.op === "add" && parts[0] === "metrics") {
      var key = parts.slice(1).join(".");
      if (key === "weightKg" && (actionKey === "easy" || actionKey === "stall")) {
        var step = node.metrics.stepKg || 0;
        var delta = (Number(ef.value) < 0 ? -step : step);
        var floor = node.metrics.stepKg || 0;
        node.metrics.weightKg = Math.max(floor, Number((node.metrics.weightKg + delta).toFixed(4)));
      } else if (key === "restSec") {
        node.metrics.restSec = Math.max(REST_MIN, Math.min(REST_MAX, node.metrics.restSec + Number(ef.value)));
      } else if (key === "setsLeft") {
        node.metrics.setsLeft = Math.max(0, node.metrics.setsLeft + Number(ef.value));
      } else {
        node.metrics[key] = Number(((node.metrics[key] || 0) + Number(ef.value)).toFixed(4));
      }
      return;
    }
    if (ef.op === "add" && parts[0] === "inference" && parts[1] === "vectors") {
      var layer = node.layer;
      if (layer && Object.prototype.hasOwnProperty.call(doc.inference.vectors, layer)) {
        doc.inference.vectors[layer] = Number((doc.inference.vectors[layer] + Number(ef.value)).toFixed(4));
      }
      return;
    }
    if (ef.op === "add" && parts[0] === "inference" && parts[1] === "biases") {
      var bk = parts.slice(2).join(".");
      if (Object.prototype.hasOwnProperty.call(doc.inference.biases, bk)) {
        doc.inference.biases[bk] = Number((doc.inference.biases[bk] + Number(ef.value)).toFixed(4));
      }
      return;
    }
    if (ef.op === "set" && parts[0] === "metrics") { node.metrics[parts.slice(1).join(".")] = ef.value; return; }
    if (ef.op === "clamp" && parts[0] === "metrics") {
      var ck = parts.slice(1).join(".");
      node.metrics[ck] = Math.min(ef.value[1], Math.max(ef.value[0], node.metrics[ck]));
      return;
    }
  });
}

/* Feedback: easy | ok | stall. Returns false on a cardio node / finished. */
function applyFeedback(state, key) {
  if (state.finished) return false;
  var node = currentNode(state);
  if (!node || node.kind !== "machine") return false;
  if (["easy", "ok", "stall"].indexOf(key) < 0) return false;
  if (node.metrics.setsLeft <= 0) return false;
  applyEffects(state, key);
  state.doc.core.stepCount += 1;
  state.totalSetsDone += 1;
  return true;
}

/* occupied: the player picks the swap target (determination 3). */
function swapTo(state, targetId) {
  if (state.finished) return false;
  var cands = swapCandidates(state);
  if (!cands.some(function (n) { return n.id === targetId; })) return false;
  if (!Array.isArray(state.history)) state.history = [];
  state.history.push(state.doc.core.activeNodeId);
  state.doc.core.activeNodeId = targetId;
  state.doc.core.stepCount += 1;
  return true;
}

/* advance: follow the single "next" edge. Available at any time
   (the data defines the action unconditionally); a machine counts as
   completed only if its setsLeft had reached 0. On the cardio node,
   advance is not possible — use completeCardio(). */
function advance(state) {
  if (state.finished) return false;
  var node = currentNode(state);
  if (!node || node.kind === "cardio") return false;
  var nxt = nextCandidate(state);
  if (!nxt) return false;
  if (node.metrics.setsLeft === 0 && state.completedIds.indexOf(node.id) < 0) state.completedIds.push(node.id);
  if (!Array.isArray(state.history)) state.history = [];
  state.history.push(node.id);
  state.doc.core.activeNodeId = nxt.id;
  state.doc.core.stepCount += 1;
  return true;
}

/* back: return to the previous node (the one the player came from).
   The node returned to leaves completedIds again — it is no longer
   "left as completed"; its sets/weight stay as they were left. */
function goBack(state) {
  if (state.finished) return false;
  if (!Array.isArray(state.history) || state.history.length === 0) return false;
  var targetId = state.history.pop();
  var idx = state.completedIds.indexOf(targetId);
  if (idx >= 0) state.completedIds.splice(idx, 1);
  state.doc.core.activeNodeId = targetId;
  state.doc.core.stepCount += 1;
  return true;
}

function completeCardio(state) {
  if (state.finished) return false;
  var node = currentNode(state);
  if (!node || node.kind !== "cardio") return false;
  node.state.completed = true;
  state.doc.core.stepCount += 1;
  state.finished = true;
  state.result = {
    machinesCompleted: state.completedIds.length,
    completedIds: state.completedIds.slice(),
    totalSets: state.totalSetsDone,
    mode: state.doc.core.globals.mode,
    stepCount: state.doc.core.stepCount
  };
  return true;
}

function serialize(state) { return JSON.stringify(state); }
function deserialize(json) {
  var s = typeof json === "string" ? JSON.parse(json) : json;
  if (!s || s.version !== 1 || !s.doc || !validateDocument(s.doc).valid) return null;
  if (!Array.isArray(s.completedIds) || typeof s.totalSetsDone !== "number") return null;
  if (!Array.isArray(s.history)) s.history = [];
  return s;
}

var api = {
  SAVE_KEY: SAVE_KEY, DATA: DATA, MODES: MODES, REST_MIN: REST_MIN, REST_MAX: REST_MAX,
  validateDocument: validateDocument, reachableIds: reachableIds,
  createState: createState, setMode: setMode, syncMode: syncMode,
  currentNode: currentNode, nodeById: nodeById, swapCandidates: swapCandidates, nextCandidate: nextCandidate,
  applyFeedback: applyFeedback, swapTo: swapTo, advance: advance, goBack: goBack, completeCardio: completeCardio,
  serialize: serialize, deserialize: deserialize
};
if (typeof module !== "undefined" && module.exports) module.exports = api;
global.MuscleCore = api;
})(typeof window !== "undefined" ? window : globalThis);
