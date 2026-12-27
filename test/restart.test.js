// Reiniciar no debe dejar viva la jugada pendiente de la máquina.
const test = require("node:test");
const assert = require("node:assert");
const vm = require("node:vm");
const script = require("./page.js");

function element() {
  const listeners = {};
  const classes = new Set();
  let html = "";
  return {
    children: [], dataset: {},
    classList: { add: (...c) => c.forEach(x => classes.add(x)) },
    get innerHTML() { return html; },
    set innerHTML(v) { html = v; this.children = []; },
    setAttribute() {},
    appendChild(child) { this.children.push(child); },
    addEventListener(type, fn) { listeners[type] = fn; },
    click() { listeners.click(); },
  };
}

function load() {
  const byId = {};
  const $ = id => (byId.board?.children.find(c => c.id === id)) || (byId[id] ||= element());
  const withData = (key, values) => values.map(v => Object.assign(element(), { dataset: { [key]: v } }));
  const groups = { "[data-mode]": withData("mode", ["cpu", "duo"]), "[data-lv]": withData("lv", ["easy", "mid", "hard"]) };
  const timers = new Map();
  let lastId = 0;
  vm.runInNewContext(script, {
    document: { getElementById: $, createElement: element, querySelectorAll: s => groups[s] },
    setTimeout: fn => { timers.set(++lastId, fn); return lastId; },
    clearTimeout: id => timers.delete(id),
  });
  return {
    $,
    groups,
    runTimers() {
      for (const [id, fn] of timers) { timers.delete(id); fn(); }
    },
    marks() {
      const html = $("board").children.map(c => c.innerHTML);
      return { X: html.filter(h => h.includes('class="mx"')).length, O: html.filter(h => h.includes('class="mo"')).length };
    },
  };
}

test("«Otra partida» mientras la máquina piensa: solo queda la jugada de la partida nueva", () => {
  const page = load();
  page.$("cell0").click();
  page.$("next").click(); // la partida nueva la empieza la máquina
  page.runTimers();
  assert.deepStrictEqual(page.marks(), { X: 0, O: 1 });
});

test("cambiar de nivel mientras la máquina piensa: el tablero nuevo queda vacío", () => {
  const page = load();
  page.$("cell0").click();
  page.groups["[data-lv]"][0].click();
  page.runTimers();
  assert.deepStrictEqual(page.marks(), { X: 0, O: 0 });
});
