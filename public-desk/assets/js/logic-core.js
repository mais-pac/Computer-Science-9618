/* Pure combinational circuit model. Terminal ids are fixed at A–E and X–Z. */
(function (root) {
  'use strict';
  const inputs = 'ABCDE', outputs = 'XYZ';
  const gates = Object.freeze({ NOT: 1, AND: 2, OR: 2, XOR: 2, NAND: 2, NOR: 2, XNOR: 2 });
  const maxGates = 48;
  const own = (obj, key) => Object.hasOwn(obj, key);
  const letters = (order, n) => [...order.slice(0, n)];
  const inputIds = graph => letters(inputs, graph.inputs);
  const outputIds = graph => letters(outputs, graph.outputs);
  const blank = (n = 3, m = 1) => ({ inputs: n, outputs: m, gates: [], wires: [] });
  const clone = value => JSON.parse(JSON.stringify(value));
  function apply(type, a, b) {
    if (a == null || (type !== 'NOT' && b == null)) return null;
    switch (type) {
      case 'NOT': return 1 - a;
      case 'AND': return a & b;
      case 'OR': return a | b;
      case 'XOR': return a ^ b;
      case 'NAND': return 1 - (a & b);
      case 'NOR': return 1 - (a | b);
      case 'XNOR': return 1 - (a ^ b);
      default: return null;
    }
  }
  function wire(graph, from, to, port) {
    const gate = graph.gates.find(part => part.id === to);
    const arity = gate ? gates[gate.type] : outputIds(graph).includes(to) ? 1 : 0;
    if (!inputIds(graph).includes(from) && !graph.gates.some(part => part.id === from)) throw Error('Choose an input switch or a gate output.');
    if (!Number.isInteger(port) || port < 0 || port >= arity) throw Error('Choose an input pin or an output terminal.');
    const next = graph.wires.filter(edge => edge[1] !== to || edge[2] !== port);
    const reachable = [to], visited = new Set();
    for (let i = 0; i < reachable.length; i++) {
      const node = reachable[i];
      if (node === from) throw Error('This wire would form a feedback loop. Use a circuit that flows toward the outputs.');
      if (visited.has(node)) continue;
      visited.add(node);
      for (const [source, target] of next) if (source === node) reachable.push(target);
    }
    next.push([from, to, port]);
    return { ...graph, wires: next };
  }
  function sanitize(value) {
    if (!value || ![1,2,3,4,5].includes(value.inputs) || ![1,2,3].includes(value.outputs) || !Array.isArray(value.gates) || value.gates.length > maxGates ||
        !Array.isArray(value.wires) || value.wires.length > value.gates.length * 2 + value.outputs) throw Error('Invalid circuit');
    let graph = blank(value.inputs, value.outputs);
    for (const node of value.gates) {
      if (!/^g[1-9]\d{0,5}$/.test(node?.id) || !own(gates, node.type) || ![node.x,node.y].every(v => Number.isFinite(v) && v >= 0 && v <= 8192) || graph.gates.some(g => g.id === node.id)) throw Error('Invalid gate');
      graph.gates.push({ id: node.id, type: node.type, x: node.x, y: node.y });
    }
    for (const edge of value.wires) {
      if (!Array.isArray(edge) || edge.length !== 3 || graph.wires.some(w => w[1] === edge[1] && w[2] === edge[2])) throw Error('Invalid wire');
      graph = wire(graph, ...edge);
    }
    return graph;
  }
  function evaluate(graph, state = {}) {
    const values = Object.fromEntries(inputIds(graph).map(id => [id, state[id] === 1 ? 1 : 0]));
    const byId = new Map(graph.gates.map(gate => [gate.id, gate]));
    const into = new Map(graph.wires.map(([from, to, port]) => [`${to}:${port}`, from]));
    const visiting = new Set();
    function read(id) {
      if (!id || visiting.has(id)) return null;
      if (own(values, id)) return values[id];
      visiting.add(id);
      const gate = byId.get(id);
      const value = gate ? apply(gate.type, read(into.get(`${id}:0`)), read(into.get(`${id}:1`))) : read(into.get(`${id}:0`));
      visiting.delete(id);
      values[id] = value;
      return value;
    }
    for (const id of [...graph.gates.map(g => g.id), ...outputIds(graph)]) read(id);
    return values;
  }
  function truth(graph) {
    const cols = inputIds(graph), out = outputIds(graph);
    return Array.from({ length: 2 ** cols.length }, (_, i) => {
      const bits = cols.map((_, pos) => (i >> (cols.length - pos - 1)) & 1);
      const values = evaluate(graph, Object.fromEntries(cols.map((id, pos) => [id,bits[pos]])));
      return [...bits, ...out.map(id => values[id])];
    });
  }
  // Safe tokenizer for our editorial expressions, not JavaScript evaluation.
  function compile({ inputNames, signals = [], results }) {
    const names = new Map(inputNames.map((name, i) => [name, inputs[i]]));
    if (!inputNames.length || inputNames.length > 5 || new Set(inputNames).size !== inputNames.length || !results.length || results.length > 3) throw Error('Incorrect preset terminals');
    let graph = blank(inputNames.length, results.length);
    const depth = new Map(inputIds(graph).map(id => [id, 0]));
    const layers = new Map();
    const intern = new Map();
    const priority = { OR:1, NOR:1, XOR:2, XNOR:2, AND:3, NAND:3 };
    const node = (type, children) => {
      const key = `${type}:${children.join(',')}`;
      if (intern.has(key)) return intern.get(key);
      const id = `g${graph.gates.length + 1}`;
      const level = Math.max(...children.map(c => depth.get(c))) + 1;
      depth.set(id, level);
      const track = layers.get(level) || 0;
      layers.set(level, track + 1);
      graph.gates.push({ id, type, x: 195 + (level - 1) * 182, y: 55 + 105 * track });
      children.forEach((child, port) => { graph = wire(graph, child, id, port); });
      intern.set(key, id);
      return id;
    };
    function parse(source) {
      if (!/^[A-Za-z0-9() ]+$/.test(source) || source.length > 500) throw Error(`Invalid expression: ${source}`);
      const tokens = source.match(/[A-Za-z][A-Za-z0-9]*|[()]/g) || [];
      if (tokens.join('') !== source.replaceAll(' ', '')) throw Error(`Unknown token: ${source}`);
      let i = 0;
      function atom() {
        const here = tokens[i++];
        if (here === 'NOT') return node('NOT', [atom()]);
        if (here === '(') {
          const inside = expr(1);
          if (tokens[i++] !== ')') throw Error(`Missing close bracket: ${source}`);
          return inside;
        }
        if (!names.has(here)) throw Error(`Unknown signal: ${here}`);
        return names.get(here);
      }
      function expr(minimum) {
        let value = atom();
        while ((priority[tokens[i]] || 0) >= minimum) {
          const operator = tokens[i++];
          value = node(operator, [value, expr(priority[operator] + 1)]);
        }
        return value;
      }
      const result = expr(1);
      if (i !== tokens.length) throw Error(`Unexpected token in ${source}`);
      return result;
    }
    for (const [name, source] of signals) {
      if (names.has(name) || own(gates,name)) throw Error(`Duplicate signal ${name}`);
      names.set(name, parse(source));
    }
    results.forEach(([,expression], i) => {
      const source = parse(expression);
      graph = wire(graph, source, outputs[i], 0);
    });
    return sanitize(graph);
  }
  const api = { gates, maxGates, blank, clone, sanitize, inputIds, outputIds, wire, evaluate, truth, compile };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LogicCore = api;
})(typeof window === 'undefined' ? globalThis : window);
