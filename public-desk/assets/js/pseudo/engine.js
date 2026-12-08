/* Cambridge 9618 AS notation: lexer → AST → type checker → bounded, resumable interpreter.
   No JavaScript evaluation, DOM, real filesystem or network. */
(function (root) {
  'use strict';
  const LIMIT = Object.freeze({ source: 60000, tokens: 240, depth: 40, calls: 32, steps: 10000,
    work: 200000, array: 10000, text: 64000, files: 12, trace: 300 });
  const type = name => Object.freeze({ name });
  const INTEGER = type('INTEGER'), REAL = type('REAL'), CHAR = type('CHAR'), STRING = type('STRING');
  const BOOLEAN = type('BOOLEAN'), DATE = type('DATE');
  // The guide uses STRING filenames (rather than OS handles). FILE is accepted as a filename alias.
  const primitive = new Map(Object.entries({ INTEGER, REAL, CHAR, STRING, BOOLEAN, BOOL: BOOLEAN, DATE, FILE: STRING }));
  const numeric = t => t === INTEGER || t === REAL;
  const textual = t => t === CHAR || t === STRING;
  const precedence = new Map(Object.entries({ OR: 1, AND: 2, '=': 3, '<>': 3, '<': 3, '<=': 3, '>': 3, '>=': 3,
    '&': 4, '+': 5, '-': 5, '*': 6, '/': 6, DIV: 6, MOD: 6 }));
  const builtins = new Map(Object.entries({ LENGTH: [STRING, INTEGER], LEFT: [STRING, INTEGER, STRING], RIGHT: [STRING, INTEGER, STRING],
    MID: [STRING, INTEGER, INTEGER, STRING], INT: [REAL, INTEGER], RAND: [INTEGER, REAL], EOF: [STRING, BOOLEAN],
    DIV: [INTEGER, INTEGER, INTEGER], MOD: [INTEGER, INTEGER, INTEGER], TO_UPPER: [STRING, STRING], TO_LOWER: [STRING, STRING],
    ASC: [CHAR, INTEGER], CHR: [INTEGER, CHAR], IS_NUM: [STRING, BOOLEAN], NUM_TO_STR: [REAL, STRING], STR_TO_NUM: [STRING, REAL],
    TODAY: [DATE], NOW: [DATE], DAY: [DATE, INTEGER], MONTH: [DATE, INTEGER], YEAR: [DATE, INTEGER], DAYINDEX: [DATE, INTEGER],
    SETDATE: [INTEGER, INTEGER, INTEGER, DATE] }));
  const decimal = /^[+-]?\d+(?:\.\d+)?$/;
  const dateFunctions = new Set(['TODAY', 'NOW', 'DAY', 'MONTH', 'YEAR', 'DAYINDEX', 'SETDATE']);
  const reserved = new Set(`DECLARE CONSTANT ARRAY OF TYPE ENDTYPE IF THEN ELSE ENDIF CASE ENDCASE OTHERWISE
    WHILE DO ENDWHILE REPEAT UNTIL FOR TO STEP NEXT PROCEDURE ENDPROCEDURE FUNCTION ENDFUNCTION RETURNS RETURN
    CALL BYVAL BYREF INPUT OUTPUT OPENFILE CLOSEFILE READFILE WRITEFILE READ WRITE APPEND TRUE FALSE NOT
    AND OR CLASS ENDCLASS SET DEFINE RANDOM SEEK GETRECORD PUTRECORD`.trim().split(/\s+/).concat([...primitive.keys()], [...builtins.keys()].filter(name => !dateFunctions.has(name)), ['UCASE', 'LCASE']));
  const fail = (line, message) => { throw new Error(`Line ${line}: ${message}`); };
  const ident = /^[A-Za-z][A-Za-z_0-9]*$/;
  const dateLiteral = /^\d{2}\/\d{2}\/\d{4}$/;
  // Calendar comparisons use a sortable YYYYMMDD integer, not a timestamp.
  function packDate(d, m, y, line, raw = `${d}/${m}/${y}`) {
    const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
    if (y < 1 || y > 9999 || m < 1 || m > 12 || d < 1 || d > [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]) fail(line, `Invalid calendar date ${raw}`);
    return y * 10000 + m * 100 + d;
  }
  function parseDate(raw, line) {
    if (!dateLiteral.test(raw)) fail(line, 'Expected a date in DD/MM/YYYY form');
    const [d, m, y] = raw.split('/').map(Number);
    return packDate(d, m, y, line, raw);
  }
  const dateParts = date => [date % 100, Math.trunc(date / 100) % 100, Math.trunc(date / 10000)];
  const display = (value, t) => {
    if (value === null) return null;
    if (t === BOOLEAN) return value ? 'TRUE' : 'FALSE';
    if (t === DATE) { const date = String(value).padStart(8, '0'); return `${date.slice(6)}/${date.slice(4, 6)}/${date.slice(0, 4)}`; }
    return value;
  };
  function lex(source) {
    if (typeof source !== 'string' || source.length > LIMIT.source) fail(1, `Source limit is ${LIMIT.source.toLocaleString('en')} characters`);
    const lines = [];
    let pending = [], stack = [];
    source.split(/\r\n?|\n/).forEach((raw, index) => {
      const line = index + 1;
      let i = 0;
      function add(kind, value) {
        pending.push({ kind, value, line });
        if (pending.length > LIMIT.tokens) fail(line, 'Statement is too long');
      }
      while (i < raw.length) {
        const c = raw[i];
        if (/\s/.test(c)) { i++; continue; }
        if (raw.startsWith('//', i)) break;
        if (`"“”'‘’ꞌ`.includes(c)) {
          const close = ({ '“': '”', '‘': '’' })[c] || c;
          const end = raw.indexOf(close, i + 1);
          if (end < 0) fail(line, 'Unclosed text literal');
          const value = raw.slice(i + 1, end), kind = '"“”'.includes(c) ? 'STRING' : 'CHAR';
          if (kind === 'CHAR' && [...value].length !== 1) fail(line, 'CHAR must contain exactly one character');
          add(kind, value); i = end + 1;
          continue;
        }
        const tail = raw.slice(i);
        const date = tail.match(/^\d{2}\/\d{2}\/\d{4}(?![\d.])/);
        if (date) { add('DATE', parseDate(date[0], line)); i += date[0].length; continue; }
        const number = tail.match(/^\d+(?:\.\d+)?/);
        if (number) {
          const kind = number[0].includes('.') ? 'REAL' : 'INTEGER', value = Number(number[0]);
          if (!Number.isFinite(value) || (kind === 'INTEGER' && !Number.isSafeInteger(value))) fail(line, 'Number is outside the supported range');
          add(kind, value); i += number[0].length; continue;
        }
        const word = tail.match(/^[A-Za-z][A-Za-z_0-9]*/);
        if (word) { add('word', word[0].toUpperCase()); i += word[0].length; continue; }
        const sign = tail.match(/^(?:<-|<=|>=|<>|[←≤≥≠−+\-*\/&=<>()[\],.:])/u);
        if (!sign) fail(line, `Unexpected character ${JSON.stringify(c)}`);
        const value = ({ '<-': '←', '≤': '<=', '≥': '>=', '≠': '<>', '−': '-' })[sign[0]] || sign[0];
        if (value === '(' || value === '[') stack.push(value);
        if (value === ')' || value === ']') {
          if (stack.pop() !== (value === ')' ? '(' : '[')) fail(line, `Unmatched ${value}`);
        }
        if (stack.length > LIMIT.depth) fail(line, 'Too many nested delimiters');
        add('sign', value); i += sign[0].length;
      }
      if (!stack.length && pending.length) { lines.push(pending); pending = []; }
    });
    if (pending.length) fail(pending[0].line, 'Unclosed parenthesis or array bracket');
    return lines;
  }

  class Line {
    constructor(tokens) { this.tokens = tokens; this.at = 0; this.line = tokens[0].line; }
    get current() { return this.tokens[this.at]; }
    get key() { return this.current && ['word', 'sign'].includes(this.current.kind) ? this.current.value : ''; }
    error(message) { fail(this.current?.line || this.line, message); }
    take(key) { if (this.key !== key) return false; this.at++; return true; }
    need(key) { if (!this.take(key)) this.error(`Expected ${key}`); }
    end() { if (this.current) this.error(`Unexpected token ${this.current.value}`); }
    name() {
      const key = this.key;
      if (!ident.test(key) || reserved.has(key)) this.error('Expected an identifier (not a keyword)');
      this.at++; return key;
    }
    list(end) {
      const values = [];
      if (end && this.take(end)) return values;
      do { values.push(this.expr()); } while (this.take(','));
      if (end) this.need(end);
      return values;
    }
    expr(min = 0, depth = 0) {
      if (depth > LIMIT.depth) this.error('Expression is nested too deeply');
      let node;
      const t = this.current;
      if (!t) this.error('Expected an expression');
      const prefix = this.key;
      if (['-', '+', 'NOT'].includes(prefix)) { this.at++; node = { kind: 'unary', op: prefix, arg: this.expr(prefix === 'NOT' ? 2 : 7, depth + 1) }; }
      else if (this.take('(')) { node = this.expr(0, depth + 1); this.need(')'); }
      else if (primitive.has(t.kind) && !['word', 'sign'].includes(t.kind)) { this.at++; node = { kind: 'literal', value: t.value, type: primitive.get(t.kind) }; }
      else if (this.take('TRUE') || this.take('FALSE')) node = { kind: 'literal', value: prefix === 'TRUE', type: BOOLEAN };
      else if (t.kind === 'word') {
        if (builtins.has(prefix) || prefix === 'UCASE' || prefix === 'LCASE') this.at++;
        else this.name();
        if (this.take('(')) node = { kind: 'invoke', name: prefix, args: this.list(')') };
        else if (reserved.has(prefix)) this.error(`Expected (${prefix} arguments)`);
        else node = { kind: 'var', name: prefix };
      } else this.error('Expected an expression');
      node.line = t.line;
      node = this.access(node, depth);
      while ((precedence.get(this.key) || 0) > min) {
        const op = this.key;
        this.at++;
        node = { kind: 'binary', op, left: node, right: this.expr(precedence.get(op), depth + 1), line: t.line };
      }
      return node;
    }
    access(node, depth = 0) {
      while (true) {
        if (this.take('[')) {
          const indices = [];
          do { indices.push(this.expr(0, depth + 1)); } while (this.take(','));
          this.need(']'); node = { kind: 'index', parent: node, indices, line: node.line };
        } else if (this.take('.')) node = { kind: 'field', parent: node, name: this.name(), line: node.line };
        else return node;
      }
    }
    target() { const line = this.current?.line || this.line; return this.access({ kind: 'var', name: this.name(), line }); }
    datatype() {
      if (this.take('ARRAY')) {
        this.need('[');
        const bounds = [];
        do { const lo = this.expr(); this.need(':'); bounds.push([lo, this.expr()]); } while (this.take(','));
        this.need(']'); this.need('OF');
        if (bounds.length > 2) this.error('AS arrays have one or two dimensions');
        return { arr: bounds, item: this.datatypeName() };
      }
      return this.datatypeName();
    }
    datatypeName() { if (!primitive.has(this.key)) return this.name(); return this.tokens[this.at++].value; }
  }

  function parse(source) {
    const lines = lex(source);
    let index = 0;
    const kind = () => lines[index]?.[0]?.kind === 'word' ? lines[index][0].value : '';
    const next = () => new Line(lines[index++]);
    function closing(key, at) { if (kind() !== key) fail(at, `Missing end of block: expected ${key}`); const line = next(); line.need(key); return line; }
    function group(stops, depth, caseBody = false) {
      if (depth > LIMIT.depth) fail(lines[index]?.[0].line || 1, 'Too many nested blocks');
      const result = [];
      while (index < lines.length && !stops.includes(kind()) && !(caseBody && isCaseLabel(lines[index]))) result.push(statement(next(), depth));
      return result;
    }
    function isCaseLabel(tokens) {
      if (tokens[0].kind === 'word' && ['DECLARE', 'CONSTANT', 'PROCEDURE', 'FUNCTION', 'TYPE'].includes(tokens[0].value)) return false;
      let depth = 0;
      return tokens.some(t => {
        if (t.kind !== 'sign') return false;
        if (['[', '('].includes(t.value)) depth++;
        if ([']', ')'].includes(t.value)) depth--;
        return t.value === ':' && depth === 0;
      });
    }
    function declaration(p) {
      const names = [p.name()];
      while (p.take(',')) names.push(p.name());
      p.need(':'); const data = p.datatype(); p.end();
      return { names, data, line: p.line };
    }
    function statement(p, depth) {
      const line = p.line, op = p.key;
      const s = { op, line };
      const body = (...stops) => group(stops, depth + 1);
      const end = word => closing(word, line).end();
      switch (op) {
        case 'DECLARE': p.at++; Object.assign(s, declaration(p)); break;
        case 'CONSTANT': p.at++; s.name = p.name(); p.need('='); s.expr = p.expr(); break;
        case 'TYPE': {
          if (depth) fail(line, 'Define records at the top level');
          p.at++; s.name = p.name(); p.end(); s.fields = [];
          while (kind() === 'DECLARE') { const field = next(); field.need('DECLARE'); const d = declaration(field); s.fields.push(...d.names.map(name => ({ ...d, name }))); }
          if (!s.fields.length) fail(line, 'Expected DECLARE fields in a record TYPE');
          end('ENDTYPE'); break;
        }
        case 'IF': {
          p.at++; s.test = p.expr();
          if (!p.take('THEN')) { p.end(); closing('THEN', line).end(); }
          p.end(); s.yes = body('ELSE', 'ENDIF'); s.no = [];
          if (kind() === 'ELSE') { const e = next(); e.need('ELSE'); e.end(); s.no = body('ENDIF'); }
          end('ENDIF'); break;
        }
        case 'CASE': {
          p.at++; p.need('OF'); s.test = p.expr(); p.end(); s.cases = [];
          while (index < lines.length && kind() !== 'ENDCASE') {
            const label = next(), fallback = label.take('OTHERWISE');
            const low = fallback ? null : label.expr(), high = label.take('TO') ? label.expr() : null;
            label.need(':');
            const code = label.current ? [statement(label, depth + 1)] : [];
            code.push(...group(['ENDCASE'], depth + 1, true));
            s.cases.push({ line: label.line, low, high, body: code });
            if (fallback && kind() !== 'ENDCASE') fail(label.line, 'OTHERWISE must be the last case');
          }
          if (!s.cases.length) fail(line, 'CASE needs at least one branch');
          end('ENDCASE'); break;
        }
        case 'WHILE': p.at++; s.test = p.expr(); p.take('DO'); p.end(); s.body = body('ENDWHILE'); end('ENDWHILE'); break;
        case 'REPEAT': {
          p.at++; p.end(); s.body = body('UNTIL');
          const until = closing('UNTIL', line); s.testLine = until.line; s.test = until.expr(); until.end(); break;
        }
        case 'FOR': {
          p.at++; s.target = { kind: 'var', name: p.name(), line }; p.need('←'); s.first = p.expr(); p.need('TO'); s.last = p.expr();
          s.step = p.take('STEP') ? p.expr() : null;
          p.end(); s.body = body('NEXT');
          const n = closing('NEXT', line); s.nextLine = n.line;
          if (n.current && n.name() !== s.target.name) n.error(`NEXT must close FOR ${s.target.name}`);
          n.end(); break;
        }
        case 'PROCEDURE': case 'FUNCTION': {
          if (depth) fail(line, 'Declare subroutines at the top level');
          p.at++; s.name = p.name(); s.params = []; let ref = false;
          if (p.take('(') && !p.take(')')) {
            do {
              if (p.take('BYREF')) ref = true;
              else if (p.take('BYVAL')) ref = false;
              if (ref && op === 'FUNCTION') fail(line, 'Function parameters are passed BYVAL');
              const name = p.name(); p.need(':'); s.params.push({ name, data: p.datatype(), ref, line });
            } while (p.take(','));
            p.need(')');
          }
          if (op === 'FUNCTION') { p.need('RETURNS'); s.data = p.datatype(); }
          p.end(); s.body = body(`END${op}`); const close = closing(`END${op}`, line); close.end(); s.endLine = close.line;
          break;
        }
        case 'CALL': p.at++; s.name = p.name(); s.args = p.take('(') ? p.list(')') : []; break;
        case 'RETURN': p.at++; s.expr = p.expr(); break;
        case 'INPUT': p.at++; s.target = p.target(); break;
        case 'OUTPUT': p.at++; s.values = p.list(); break;
        case 'OPENFILE':
          p.at++; s.file = p.expr(); p.need('FOR'); s.mode = p.key;
          if (!['READ', 'WRITE', 'APPEND'].includes(s.mode)) p.error('Text file mode must be READ, WRITE or APPEND');
          p.at++; break;
        case 'CLOSEFILE': p.at++; s.file = p.expr(); break;
        case 'READFILE': p.at++; s.file = p.expr(); p.need(','); s.target = p.target(); break;
        case 'WRITEFILE': p.at++; s.file = p.expr(); p.need(','); s.expr = p.expr(); break;
        default:
          if (reserved.has(op)) p.error(`Unexpected or non-AS statement ${op}`);
          s.op = 'assign'; s.target = p.target(); p.need('←'); s.expr = p.expr();
      }
      p.end(); return s;
    }
    return group([], 0);
  }

  const scalar = t => !t.fields && !t.bounds;
  function same(a, b, exact = false) {
    if (a === b) return true;
    return Boolean(a.bounds && b.bounds && a.bounds.length === b.bounds.length && same(a.item, b.item, exact) &&
      a.bounds.every(([lo, hi], i) => (exact ? lo === b.bounds[i][0] && hi === b.bounds[i][1] : hi - lo === b.bounds[i][1] - b.bounds[i][0])));
  }
  const accepts = (expected, supplied) => same(expected, supplied) || (expected === REAL && supplied === INTEGER);
  const tellType = (required, actual, line, what) => { if (!accepts(required, actual)) fail(line, `${what} requires ${required.name}, got ${actual.name}`); };
  const checkComparable = (l, r, op, line) => {
    if (numeric(l) && numeric(r)) return;
    if (l === r && scalar(l) && (l !== BOOLEAN || op === '=' || op === '<>')) return;
    fail(line, `Cannot compare ${l.name} and ${r.name} with ${op}`);
  };
  function literal(e) {
    if (e.kind === 'literal') return { type: e.type, value: e.value };
    if (e.kind === 'unary' && ['-', '+'].includes(e.op) && e.arg.kind === 'literal' && numeric(e.arg.type)) {
      return { type: e.arg.type, value: e.op === '-' ? -e.arg.value : e.arg.value };
    }
    fail(e.line, 'CONSTANT requires a literal, not a variable or expression');
  }
  function nested(s) { return s.op === 'IF' ? [s.yes, s.no] : s.op === 'CASE' ? s.cases.map(c => c.body) : ['FOR', 'REPEAT', 'WHILE'].includes(s.op) ? [s.body] : []; }
  function compile(source) {
    const block = parse(source), globals = new Map(), records = new Map(), routines = new Map();
    for (const s of block) {
      if (s.op === 'TYPE') {
        if (records.has(s.name)) fail(s.line, `Duplicate type ${s.name}`);
        records.set(s.name, s);
      } else if (s.op === 'FUNCTION' || s.op === 'PROCEDURE') {
        if (routines.has(s.name)) fail(s.line, `Duplicate subroutine ${s.name}`);
        routines.set(s.name, s);
      }
    }
    const lookup = (scope, name) => scope.get(name) || globals.get(name);
    function define(scope, s, info) {
      if (scope.has(s.name) || (scope === globals && (records.has(s.name) || routines.has(s.name)))) fail(s.line, `Duplicate identifier ${s.name}`);
      scope.set(s.name, info);
    }
    function decls(body, scope, want) {
      for (const s of body) {
        if (s.op === want) {
          if (want === 'CONSTANT') define(scope, s, { ...literal(s.expr), constant: true });
          else {
            const t = resolve(s.data, scope, s.line);
            for (const name of s.names) define(scope, { name, line: s.line }, { type: t });
          }
        }
        for (const b of nested(s)) decls(b, scope, want);
      }
    }
    function bound(e, scope) {
      if (e.kind === 'literal' && e.type === INTEGER) return e.value;
      if (e.kind === 'var' && lookup(scope, e.name)?.constant && lookup(scope, e.name).type === INTEGER) return lookup(scope, e.name).value;
      if (e.kind === 'unary' && ['+', '-'].includes(e.op)) return (e.op === '-' ? -1 : 1) * bound(e.arg, scope);
      fail(e.line, 'Array bounds must be INTEGER literals or named INTEGER constants');
    }
    function resolve(data, scope, line, depth = 0) {
      if (depth > LIMIT.depth) fail(line, 'Types are nested too deeply');
      if (typeof data === 'string') {
        if (primitive.has(data)) return primitive.get(data);
        const decl = records.get(data);
        if (!decl) fail(line, `Unknown type ${data}`);
        if (decl.resolving) fail(line, `Record ${data} cannot contain itself`);
        if (decl.type) return decl.type;
        decl.resolving = true;
        const fields = new Map();
        for (const f of decl.fields) {
          if (fields.has(f.name)) fail(f.line, `Duplicate record field ${f.name}`);
          fields.set(f.name, resolve(f.data, globals, f.line, depth + 1));
        }
        decl.resolving = false;
        return (decl.type = { name: data, fields });
      }
      const bounds = data.arr.map(pair => pair.map(e => bound(e, scope)));
      const size = bounds.reduce((n, [lo, hi]) => {
        if (lo > hi) fail(line, 'Array lower bound exceeds upper bound');
        return n * (hi - lo + 1);
      }, 1);
      if (size > LIMIT.array) fail(line, `Array may have at most ${LIMIT.array.toLocaleString('en')} elements`);
      const item = resolve(data.item, scope, line, depth + 1);
      return { name: `ARRAY[${bounds.map(b => b.join(':')).join(', ')}] OF ${item.name}`, item, bounds, size };
    }
    decls(block, globals, 'CONSTANT');
    for (const record of records.values()) resolve(record.name, globals, record.line);
    decls(block, globals, 'DECLARE');
    for (const s of routines.values()) {
      s.scope = new Map();
      for (const p of s.params) {
        p.type = resolve(p.data, globals, p.line);
        define(s.scope, p, { type: p.type });
      }
      if (s.data) s.type = resolve(s.data, globals, s.line);
      decls(s.body, s.scope, 'CONSTANT'); decls(s.body, s.scope, 'DECLARE');
    }
    function reference(e, scope) {
      if (!['var', 'index', 'field'].includes(e.kind)) fail(e.line, 'Expected a writable variable');
      if (e.kind === 'var' && lookup(scope, e.name)?.constant) fail(e.line, `Cannot change constant ${e.name}`);
      if (e.parent) reference(e.parent, scope);
      return infer(e, scope);
    }
    function argumentsOf(node, scope, method) {
      const r = routines.get(node.name);
      if (!r || r.op !== method) fail(node.line, `Unknown ${method.toLowerCase()} ${node.name}`);
      if (node.args.length !== r.params.length) fail(node.line, `${node.name} expects ${r.params.length} argument(s)`);
      r.params.forEach((p, i) => {
        const a = node.args[i];
        if (p.ref) {
          const t = reference(a, scope);
          if (!same(p.type, t, true)) fail(a.line, `BYREF ${p.name} requires exactly ${p.type.name}, got ${t.name}`);
        } else tellType(p.type, infer(a, scope, p.type), a.line, `Argument ${i + 1} to ${node.name}`);
      });
      node.routine = r;
      return r.type;
    }
    function infer(e, scope, expected) {
      if (e.type) return e.type;
      const line = e.line;
      let t;
      switch (e.kind) {
        case 'var': t = lookup(scope, e.name)?.type; if (!t) fail(line, `Undeclared identifier ${e.name}`); break;
        case 'index': {
          const p = infer(e.parent, scope);
          if (!p.bounds) fail(line, 'Can only index an ARRAY');
          if (e.indices.length !== p.bounds.length) fail(line, `Array needs ${p.bounds.length} index value(s)`);
          for (const i of e.indices) tellType(INTEGER, infer(i, scope), i.line, 'Array index');
          t = p.item; break;
        }
        case 'field': t = infer(e.parent, scope).fields?.get(e.name); if (!t) fail(line, `Unknown record field ${e.name}`); break;
        case 'unary':
          t = infer(e.arg, scope);
          if (e.op === 'NOT') tellType(BOOLEAN, t, line, 'NOT');
          else if (!numeric(t)) fail(line, `${e.op} requires a number`);
          break;
        case 'binary': {
          const l = infer(e.left, scope), r = infer(e.right, scope), op = e.op;
          if (op === 'AND' || op === 'OR') { tellType(BOOLEAN, l, line, op); tellType(BOOLEAN, r, line, op); t = BOOLEAN; }
          else if (['=', '<>', '<', '>', '<=', '>='].includes(op)) { checkComparable(l, r, op, line); t = BOOLEAN; }
          else if (op === '&') { if (!textual(l) || !textual(r)) fail(line, '& joins text, not numbers; use comma-separated OUTPUT for mixed values'); t = STRING; }
          else if (op === 'DIV' || op === 'MOD') { tellType(INTEGER, l, line, op); tellType(INTEGER, r, line, op); t = INTEGER; }
          else {
            if (!numeric(l) || !numeric(r)) fail(line, 'Arithmetic requires numbers');
            t = op === '/' || l === REAL || r === REAL ? REAL : INTEGER;
          }
          break;
        }
        case 'invoke': {
          if (e.name === 'UCASE' || e.name === 'LCASE') {
            if (e.args.length !== 1 || !textual((t = infer(e.args[0], scope)))) fail(line, `${e.name} expects one CHAR or STRING`);
          } else if (e.name === 'STR_TO_NUM') {
            if (e.args.length !== 1 || !textual(infer(e.args[0], scope))) fail(line, 'STR_TO_NUM expects one CHAR or STRING');
            t = expected === INTEGER ? INTEGER : REAL;
          } else if (builtins.has(e.name)) {
            const signature = builtins.get(e.name);
            if (e.args.length !== signature.length - 1) fail(line, `${e.name} expects ${signature.length - 1} argument(s)`);
            e.args.forEach((arg, i) => tellType(signature[i], infer(arg, scope), arg.line, `${e.name} argument ${i + 1}`));
            t = e.name === 'NUM_TO_STR' && expected === CHAR ? CHAR : signature.at(-1);
          } else t = argumentsOf(e, scope, 'FUNCTION');
          break;
        }
      }
      return (e.type = t);
    }
    function check(code, scope, rtn) {
      for (const s of code) {
        const test = (e, t, what) => tellType(t, infer(e, scope, t), e.line, what);
        if (s.file) test(s.file, STRING, 'File name');
        switch (s.op) {
          case 'assign': test(s.expr, reference(s.target, scope), 'Assignment'); break;
          case 'RETURN':
            if (rtn?.op !== 'FUNCTION') fail(s.line, 'RETURN is only valid inside a FUNCTION');
            test(s.expr, rtn.type, 'Return value'); break;
          case 'CALL': argumentsOf(s, scope, 'PROCEDURE'); break;
          case 'INPUT': if (!scalar(reference(s.target, scope))) fail(s.line, 'INPUT requires a single value'); break;
          case 'OUTPUT': for (const e of s.values) if (!scalar(infer(e, scope))) fail(s.line, 'OUTPUT a single value or individual fields/elements'); break;
          case 'READFILE': tellType(STRING, reference(s.target, scope), s.line, 'READFILE target'); break;
          case 'WRITEFILE': test(s.expr, STRING, 'WRITEFILE data'); break;
          case 'IF': case 'WHILE': case 'REPEAT': test(s.test, BOOLEAN, s.op === 'REPEAT' ? 'UNTIL' : s.op); break;
          case 'FOR':
            tellType(INTEGER, reference(s.target, scope), s.line, 'FOR counter');
            for (const e of [s.first, s.last, s.step].filter(Boolean)) test(e, INTEGER, 'FOR bound or increment');
            break;
          case 'CASE': {
            const t = infer(s.test, scope);
            if (!scalar(t)) fail(s.line, 'CASE requires a scalar selector');
            for (const c of s.cases) {
              if (c.low) checkComparable(t, infer(c.low, scope), c.high ? '>=' : '=', c.line);
              if (c.high) checkComparable(t, infer(c.high, scope), '<=', c.line);
            }
            break;
          }
        }
        for (const child of nested(s)) check(child, scope, rtn);
      }
    }
    check(block, globals);
    for (const r of routines.values()) check(r.body, r.scope, r);
    return { block, globals };
  }

  const cell = t => ({ value: scalar(t) ? null : new Map() });
  function frameFor(scope, name) {
    return { name, scope, cells: new Map([...scope].map(([key, info]) => [key, info.constant ? { value: info.value } : cell(info.type)])) };
  }
  function boundedNumber(value, t, line) {
    if (!Number.isFinite(value) || (t === INTEGER && !Number.isSafeInteger(value))) fail(line, 'Number is outside the supported range');
    return value;
  }
  function calculate(op, a, b, t, line) {
    if (['/', 'DIV', 'MOD'].includes(op) && b === 0) fail(line, 'Division by zero');
    let v;
    switch (op) {
      case '=': return a === b;
      case '<>': return a !== b;
      case '<': return a < b;
      case '<=': return a <= b;
      case '>': return a > b;
      case '>=': return a >= b;
      case '&': if (a.length + b.length > LIMIT.text) fail(line, 'Text size limit reached'); return a + b;
      case '+': v = a + b; break;
      case '-': v = a - b; break;
      case '*': v = a * b; break;
      case '/': v = a / b; break;
      case 'DIV': v = Math.trunc(a / b); break;
      case 'MOD': v = a % b; break;
    }
    return boundedNumber(v, t, line);
  }
  function coordinates(offset, bounds) {
    if (bounds.length === 1) return String(bounds[0][0] + offset);
    const width = bounds[1][1] - bounds[1][0] + 1;
    return `${bounds[0][0] + Math.floor(offset / width)},${bounds[1][0] + offset % width}`;
  }
  function view(value, t, budget, depth = 0) {
    if (scalar(t)) return textual(t) && value?.length > 120 ? `${value.slice(0, 120)}…` : display(value, t);
    if (depth > 3) return `(${t.name})`;
    const out = Object.create(null);
    if (t.bounds) {
      for (const [i, c] of value) {
        if (--budget.n < 0) { out['…'] = 'more elements'; break; }
        out[`[${coordinates(i, t.bounds)}]`] = view(c.value, t.item, budget, depth + 1);
      }
    } else {
      for (const [k, ft] of t.fields) {
        if (--budget.n < 0) { out['…'] = 'more fields'; break; }
        out[k] = value.has(k) ? view(value.get(k).value, ft, budget, depth + 1) : null;
      }
    }
    return out;
  }

  class Machine {
    constructor(source, inputs = [], resources = {}) {
      const program = compile(source);
      if (!Array.isArray(inputs) || inputs.reduce((n, v) => n + String(v).length + 1, 0) > LIMIT.text) fail(1, 'Input data size limit reached');
      this.inputs = inputs.map(String); this.inputAt = 0;
      // Snapshot the browser's local day at Run/Reset so stepping across midnight is reproducible.
      const today = new Date();
      this.today = packDate(today.getDate(), today.getMonth() + 1, today.getFullYear(), 1);
      this.files = new Map(); this.open = new Map(); this.fileSize = 0;
      this.output = []; this.outputSize = 0; this.trace = []; this.steps = 0; this.work = 0; this.depth = 0;
      for (const [name, data] of Object.entries(resources)) {
        this.filename(name, 1);
        const text = String(data).replace(/\r\n?/g, '\n');
        this.fileSize += text.length;
        if (this.files.size === LIMIT.files || this.fileSize > LIMIT.text) fail(1, 'Virtual file size or count limit reached');
        const lines = text ? text.split('\n') : [];
        if (text.endsWith('\n')) lines.pop();
        this.files.set(name, { lines, size: text.length, trailing: text.endsWith('\n') });
      }
      this.global = frameFor(program.globals, 'Main');
      this.iterator = this.execute(program.block, this.global);
      this.current = this.iterator.next().value || null;
    }
    burn(line) { if (++this.work > LIMIT.work) fail(line, 'Evaluation work limit reached'); }
    copy(value, line) {
      this.burn(line);
      if (!(value instanceof Map)) return value;
      return new Map([...value].map(([k, c]) => [k, { value: this.copy(c.value, line) }]));
    }
    // Retain the storage cells of a record/array when assigning the whole value.
    // A BYREF parameter may already refer to one of those cells.
    store(target, value, t, line) {
      this.burn(line);
      if (scalar(t)) { target.value = value; return; }
      for (const [k, c] of target.value) this.store(c, value.get(k)?.value ?? cell(t.item || t.fields.get(k)).value, t.item || t.fields.get(k), line);
      for (const [k, c] of value) if (!target.value.has(k)) target.value.set(k, c);
    }
    snapshot(frame = this.current?.frame || this.global) {
      const out = Object.create(null), budget = { n: 40 }, frames = frame === this.global ? [frame] : [frame, this.global];
      for (const f of frames) for (const [k, c] of f.cells) {
        if (Object.hasOwn(out, k)) continue;
        if (--budget.n < 0) { out['…'] = 'more variables'; break; }
        out[k] = view(c.value, f.scope.get(k).type, budget);
      }
      return out;
    }
    step() {
      if (!this.current) return false;
      const { line, frame } = this.current;
      if (++this.steps > LIMIT.steps) { this.current = null; fail(line, 'Instruction limit reached (10,000)'); }
      try { const next = this.iterator.next(); this.current = next.done ? null : next.value; }
      catch (error) { this.current = null; throw error; }
      this.trace.push({ step: this.steps, line, routine: frame.name, vars: this.snapshot(frame) });
      if (this.trace.length > LIMIT.trace) this.trace.shift();
      return true;
    }
    *location(e, frame) {
      if (e.kind === 'var') return frame.cells.get(e.name) || this.global.cells.get(e.name);
      const parent = (yield* this.location(e.parent, frame)).value;
      const key = e.kind === 'field' ? e.name : yield* this.indexOf(e, frame);
      if (!parent.has(key)) parent.set(key, cell(e.type));
      return parent.get(key);
    }
    *indexOf(e, frame) {
      let offset = 0;
      for (const [i, [lo, hi]] of e.parent.type.bounds.entries()) {
        const index = yield* this.value(e.indices[i], frame);
        if (index < lo || index > hi) fail(e.line, `Index ${index} outside ${lo}:${hi} (dimension ${i + 1})`);
        offset = offset * (hi - lo + 1) + (index - lo);
      }
      return offset;
    }
    *value(e, frame) {
      this.burn(e.line);
      switch (e.kind) {
        case 'literal': return e.value;
        case 'var': case 'field': case 'index': {
          let v;
          if (e.kind === 'var') v = (frame.cells.get(e.name) || this.global.cells.get(e.name)).value;
          else {
            const parent = yield* this.value(e.parent, frame);
            const key = e.kind === 'field' ? e.name : yield* this.indexOf(e, frame);
            v = parent.get(key)?.value ?? cell(e.type).value;
          }
          if (v === null) fail(e.line, `${e.name || 'Array element'} has no value yet`);
          return v;
        }
        case 'unary': { const v = yield* this.value(e.arg, frame); return e.op === 'NOT' ? !v : e.op === '-' ? -v : v; }
        case 'binary': {
          const a = yield* this.value(e.left, frame);
          if (e.op === 'AND') return a && (yield* this.value(e.right, frame));
          if (e.op === 'OR') return a || (yield* this.value(e.right, frame));
          return calculate(e.op, a, yield* this.value(e.right, frame), e.type, e.line);
        }
        case 'invoke': {
          if (e.routine) return yield* this.invoke(e, frame);
          const args = [];
          for (const a of e.args) args.push(yield* this.value(a, frame));
          return this.builtin(e, args);
        }
      }
    }
    builtin(e, [a, b, c]) {
      const line = e.line;
      switch (e.name) {
        case 'INT': return boundedNumber(Math.trunc(a), INTEGER, line);
        case 'RAND': if (a <= 0) fail(line, 'RAND bound must be positive'); return Math.min(Math.random() * a, a - Number.EPSILON * a);
        case 'TODAY': case 'NOW': return this.today;
        case 'SETDATE': return packDate(a, b, c, line);
        case 'DAY': return dateParts(a)[0];
        case 'MONTH': return dateParts(a)[1];
        case 'YEAR': return dateParts(a)[2];
        case 'DAYINDEX': {
          const [day, month, year] = dateParts(a);
          const date = new Date(0);
          // Unlike Date.UTC(), setUTCFullYear also handles years 0001–0099 literally.
          date.setUTCFullYear(year, month - 1, day);
          return date.getUTCDay() + 1;
        }
        case 'DIV': case 'MOD': return calculate(e.name, a, b, INTEGER, line);
        case 'EOF': { const f = this.handle(a, line, 'READ'); return f.position >= f.data.lines.length; }
        case 'IS_NUM': return decimal.test(a.trim()) && Number.isFinite(Number(a));
        case 'STR_TO_NUM':
          if (!decimal.test(a.trim())) fail(line, 'STR_TO_NUM needs numeric text');
          return boundedNumber(Number(a), e.type, line);
        case 'NUM_TO_STR':
          if (e.type === CHAR && String(a).length !== 1) fail(line, 'NUM_TO_STR result is not a single character');
          return String(a);
        case 'ASC': if (a.codePointAt(0) > 127) fail(line, 'ASC expects an ASCII character'); return a.charCodeAt(0);
        case 'CHR': if (a < 0 || a > 127) fail(line, 'CHR expects an ASCII code from 0 to 127'); return String.fromCharCode(a);
        case 'TO_UPPER': case 'TO_LOWER': case 'UCASE': case 'LCASE': {
          const v = ['UCASE', 'TO_UPPER'].includes(e.name) ? a.toUpperCase() : a.toLowerCase();
          if (v.length > LIMIT.text) fail(line, 'Text size limit reached');
          return e.type === CHAR && [...v].length !== 1 ? a : v;
        }
        default: {
          const chars = [...a];
          this.work += chars.length;
          if (this.work > LIMIT.work) fail(line, 'Evaluation work limit reached');
          if (e.name === 'LENGTH') return chars.length;
          if (e.name === 'MID') {
            if (b < 1 || c < 0 || b - 1 + c > chars.length) fail(line, 'MID start/length outside string');
            return chars.slice(b - 1, b - 1 + c).join('');
          }
          if (b < 0 || b > chars.length) fail(line, `${e.name} length outside string`);
          return (e.name === 'LEFT' ? chars.slice(0, b) : chars.slice(chars.length - b)).join('');
        }
      }
    }
    *invoke(node, caller) {
      const r = node.routine;
      if (++this.depth > LIMIT.calls) fail(node.line, 'Subroutine depth limit reached');
      const callee = frameFor(r.scope, r.name);
      try {
        for (const [i, p] of r.params.entries()) {
          const a = node.args[i];
          if (p.ref) callee.cells.set(p.name, yield* this.location(a, caller));
          else callee.cells.get(p.name).value = this.copy(yield* this.value(a, caller), a.line);
        }
        yield { line: r.line, frame: callee };
        const ret = yield* this.execute(r.body, callee);
        if (r.op === 'FUNCTION') {
          if (!ret) fail(r.endLine, `Function ${r.name} ended without RETURN`);
          return this.copy(ret.value, r.endLine);
        }
        yield { line: r.endLine, frame: callee };
      } finally { this.depth--; }
    }
    input(t, line) {
      if (this.inputAt === this.inputs.length) fail(line, 'Not enough input values');
      const raw = this.inputs[this.inputAt++], trimmed = raw.trim();
      if (t === STRING) return raw;
      if (t === CHAR) { if ([...raw].length !== 1) fail(line, 'Input must be one character'); return raw; }
      if (t === DATE) return parseDate(trimmed, line);
      if (t === BOOLEAN) { if (!/^(TRUE|FALSE)$/i.test(trimmed)) fail(line, 'Input must be TRUE or FALSE'); return /^TRUE$/i.test(trimmed); }
      if (!(t === INTEGER ? /^[+-]?\d+$/ : /^[+-]?\d+(?:\.\d+)?$/).test(trimmed)) fail(line, `Input must be ${t.name}`);
      return boundedNumber(Number(trimmed), t, line);
    }
    filename(name, line) {
      if (!name || name.length > 96 || /[\r\n\x00-\x1f]/.test(name)) fail(line, 'Invalid virtual file name');
      return name;
    }
    handle(name, line, direction) {
      const f = this.open.get(name);
      if (!f) fail(line, `File ${name} is not open`);
      if (direction === 'READ' && f.mode !== 'READ') fail(line, `File ${name} is not open for READ`);
      if (direction === 'WRITE' && f.mode === 'READ') fail(line, `File ${name} is not open for WRITE or APPEND`);
      return f;
    }
    openFile(name, mode, line) {
      this.filename(name, line);
      if (this.open.has(name)) fail(line, `File ${name} is already open`);
      if (!this.files.has(name) && mode === 'READ') fail(line, `Virtual file ${name} is missing. Add it under Text files.`);
      if (mode === 'WRITE' || !this.files.has(name)) {
        if (!this.files.has(name) && this.files.size === LIMIT.files) fail(line, 'Virtual file count limit reached');
        this.fileSize -= this.files.get(name)?.size || 0;
        this.files.set(name, { lines: [], size: 0, trailing: false });
      }
      this.open.set(name, { mode, position: 0, data: this.files.get(name) });
    }
    fileText(name) { const f = this.files.get(name); return f ? f.lines.join('\n') + (f.trailing ? '\n' : '') : null; }
    *execute(block, frame) {
      for (const s of block) {
        const line = s.line;
        yield { line, frame };
        switch (s.op) {
          case 'assign': {
            const v = this.copy(yield* this.value(s.expr, frame), line);
            this.store(yield* this.location(s.target, frame), v, s.target.type, line); break;
          }
          case 'INPUT': (yield* this.location(s.target, frame)).value = this.input(s.target.type, line); break;
          case 'OUTPUT': {
            let out = '';
            for (const e of s.values) {
              out += String(display(yield* this.value(e, frame), e.type));
              if (this.outputSize + out.length + 1 > LIMIT.text) fail(line, 'Output size limit reached');
            }
            this.outputSize += out.length + 1; this.output.push(out); break;
          }
          case 'CALL': yield* this.invoke(s, frame); break;
          case 'RETURN': return { value: yield* this.value(s.expr, frame) };
          case 'IF': {
            const branch = (yield* this.value(s.test, frame)) ? s.yes : s.no;
            const ret = yield* this.execute(branch, frame); if (ret) return ret;
            break;
          }
          case 'CASE': {
            const v = yield* this.value(s.test, frame);
            for (const c of s.cases) {
              const lo = c.low ? yield* this.value(c.low, frame) : null;
              const matches = c.high ? v >= lo && v <= (yield* this.value(c.high, frame)) : !c.low || v === lo;
              if (matches) { const ret = yield* this.execute(c.body, frame); if (ret) return ret; break; }
            }
            break;
          }
          case 'WHILE':
            while (yield* this.value(s.test, frame)) {
              const ret = yield* this.execute(s.body, frame); if (ret) return ret;
              yield { line, frame };
            }
            break;
          case 'REPEAT':
            do {
              const ret = yield* this.execute(s.body, frame); if (ret) return ret;
              yield { line: s.testLine, frame };
              if (yield* this.value(s.test, frame)) break;
              yield { line, frame };
            } while (true);
            break;
          case 'FOR': {
            const counter = yield* this.location(s.target, frame);
            const start = yield* this.value(s.first, frame), end = yield* this.value(s.last, frame);
            const delta = s.step ? yield* this.value(s.step, frame) : 1;
            if (!delta) fail(line, 'FOR STEP cannot be zero');
            let cursor = start;
            counter.value = cursor;
            while (delta > 0 ? cursor <= end : cursor >= end) {
              const ret = yield* this.execute(s.body, frame); if (ret) return ret;
              yield { line: s.nextLine, frame };
              const next = cursor + delta;
              if (!Number.isSafeInteger(next)) { counter.value = cursor; break; }
              counter.value = cursor = next;
            }
            break;
          }
          case 'OPENFILE': this.openFile(yield* this.value(s.file, frame), s.mode, line); break;
          case 'READFILE': {
            const f = this.handle(yield* this.value(s.file, frame), line, 'READ');
            if (f.position >= f.data.lines.length) fail(line, 'Read past the end of file; check EOF before READFILE');
            (yield* this.location(s.target, frame)).value = f.data.lines[f.position++]; break;
          }
          case 'WRITEFILE': {
            const f = this.handle(yield* this.value(s.file, frame), line, 'WRITE');
            const text = yield* this.value(s.expr, frame);
            const added = text.length + 1 + Number(f.data.lines.length > 0 && !f.data.trailing);
            if (this.fileSize + added > LIMIT.text) fail(line, 'Virtual file size limit reached');
            f.data.lines.push(text); f.data.trailing = true; f.data.size += added; this.fileSize += added;
            break;
          }
          case 'CLOSEFILE': {
            const name = yield* this.value(s.file, frame); this.handle(name, line); this.open.delete(name); break;
          }
        }
      }
      return null;
    }
  }
  const api = { compile, Machine, LIMIT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PseudoEngine = api;
})(typeof window === 'undefined' ? globalThis : window);
