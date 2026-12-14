/* Minimal DOM stub smoke test: loads nono-sfx.js, game-core.js and the
   inline script from index.html, then plays a full workout through the
   real button handlers (start -> ok x sets -> skip rest -> advance ...
   -> cardio complete -> result). */
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

class El {
  constructor(tag) {
    this.tagName = tag; this.children = []; this.style = {};
    this._listeners = {}; this._classes = new Set(); this._attrs = {};
    this.textContent = ""; this.disabled = false; this._innerHTML = "";
    const self = this;
    this.classList = {
      add(c) { self._classes.add(c); }, remove(c) { self._classes.delete(c); },
      contains(c) { return self._classes.has(c); }
    };
  }
  set className(v) { this._classes = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get className() { return [...this._classes].join(" "); }
  set innerHTML(v) { this._innerHTML = v; if (v === "") this.children = []; }
  get innerHTML() { return this._innerHTML; }
  getAttribute(k) { return k in this._attrs ? this._attrs[k] : null; }
  setAttribute(k, v) { this._attrs[k] = String(v); }
  addEventListener(type, fn) { (this._listeners[type] = this._listeners[type] || []).push(fn); }
  appendChild(c) { this.children.push(c); return c; }
  click() { if (this.disabled) return; (this._listeners.click || []).forEach(fn => fn({ target: this, preventDefault() {}, stopPropagation() {} })); }
}

const byId = {};
const screens = ["screen-title", "screen-game", "screen-result"].map(id => {
  const el = new El("section"); el.id = id; byId[id] = el; return el;
});
screens[0]._classes.add("on");
const modeBtns = ["diet", "health", "contest"].map(m => {
  const b = new El("button"); b.setAttribute("data-mode", m); return b;
});

const store = {};
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
global.window = global;
global.document = {
  getElementById(id) { if (!byId[id]) { const el = new El("div"); el.id = id; byId[id] = el; } return byId[id]; },
  querySelectorAll(sel) {
    if (sel === ".screen") return screens;
    if (sel === "#mode-switch button") return modeBtns;
    return [];
  },
  createElement(tag) { return new El(tag); },
  addEventListener() {}
};
global.scrollTo = () => {};

const root = path.join(__dirname, "..");
vm.runInThisContext(fs.readFileSync(path.join(root, "nono-sfx.js"), "utf8"), { filename: "nono-sfx.js" });
vm.runInThisContext(fs.readFileSync(path.join(root, "game-core.js"), "utf8"), { filename: "game-core.js" });
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).pop();
vm.runInThisContext(inline, { filename: "index-inline.js" });

const $ = id => byId[id];
$("btn-start").click();
if (!byId["screen-game"].classList.contains("on")) throw new Error("game screen not shown after start");
if ($("machine-name").textContent !== "チェストプレス") throw new Error("first machine is not chest press: " + $("machine-name").textContent);
if (!$("btn-back").disabled) throw new Error("back button should be disabled on first machine");
$("btn-advance").click();
if ($("machine-name").textContent === "チェストプレス") throw new Error("advance did not move");
if ($("btn-back").disabled) throw new Error("back button should be enabled after advance");
$("btn-back").click();
if ($("machine-name").textContent !== "チェストプレス") throw new Error("back did not return to chest press: " + $("machine-name").textContent);
console.log("back navigation ok");

let steps = 0;
while (steps++ < 120) {
  if (byId["screen-result"].classList.contains("on")) break;
  if ($("btn-complete").style.display !== "none" && $("machine-name").textContent.includes("有酸素")) { $("btn-complete").click(); continue; }
  if ($("rest-area").style.display !== "none" && $("rest-area").style.display !== undefined && $("rest-area").style.display !== "") { $("btn-rest-skip").click(); continue; }
  if (!$("btn-fb-ok").disabled) { $("btn-fb-ok").click(); continue; }
  if (!$("btn-advance").disabled) { $("btn-advance").click(); continue; }
  throw new Error("stuck at machine: " + $("machine-name").textContent);
}
if (!byId["screen-result"].classList.contains("on")) throw new Error("result screen not reached after " + steps + " steps");
console.log("DOM SMOKE PASS: full workout played through UI handlers in " + steps + " steps");
console.log("result stats:", $("result-stats").innerHTML.replace(/<br>/g, " / "));
console.log("save after finish (should be cleared):", store["muscle_maker_save_v1"] === undefined ? "cleared" : "PRESENT (unexpected)");
/* 3-confirm guard on start-over with an existing save */
$("btn-result-title").click();
const C = global.MuscleCore;
store["muscle_maker_save_v1"] = C.serialize(C.createState("health"));
$("btn-start").click();
if ($("confirm-dialog").style.display === "none") throw new Error("confirm dialog did not appear");
$("btn-confirm-yes").click();
$("btn-confirm-yes").click();
$("btn-confirm-no").click();
if (byId["screen-game"].classList.contains("on")) throw new Error("start-over proceeded despite cancel at 3rd confirm");
if (store["muscle_maker_save_v1"] === undefined) throw new Error("save was deleted despite cancel");
if ($("confirm-dialog").style.display !== "none") throw new Error("confirm dialog did not hide after cancel");
$("btn-start").click();
$("btn-confirm-no").click();
if (byId["screen-game"].classList.contains("on")) throw new Error("start-over proceeded despite cancel at 1st confirm");
$("btn-start").click();
$("btn-confirm-yes").click();
$("btn-confirm-yes").click();
$("btn-confirm-yes").click();
if (!byId["screen-game"].classList.contains("on")) throw new Error("start-over did not proceed after 3 confirms");
console.log("3-confirm start-over guard ok");
process.exit(0);
