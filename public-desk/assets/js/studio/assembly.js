/* Cambridge-style accumulator machine. A teaching subset, not a native assembler. */
(function (root) {
  'use strict';
  const noOperand = new Set(['OUT','END']);
  const branches = new Set(['JMP','JPE','JPN']);
  const memoryOps = new Set(['LDD','LDI','LDX','STO','CMI']);
  const immediateOps = new Set(['LDM','LDR','AND','OR','XOR','LSL','LSR']);
  const valueOps = new Set(['ADD','SUB','CMP']);
  const registerOps = new Set(['INC','DEC','MOV','IN']);
  const literal = raw => /^#|^B[01]+$|^&[\dA-F]+$/i.test(raw);
  const immediate = raw => raw[0]==='#'?raw.slice(1):raw[0]==='B'?'0b'+raw.slice(1):'0x'+raw.slice(1);
  const valid = /^[+-]?(?:\d+|0x[\da-f]+|0b[01]+)$/i;
  const number = (value, where) => {
    const s = String(value).trim();
    if (!valid.test(s)) throw Error(`${where}: expected a decimal, 0x hex or 0b binary integer`);
    const n = (s[0]==='-'?-1:1)*Number(s.replace(/^[+-]/,''));
    if (!Number.isSafeInteger(n)) throw Error(`${where}: integer is out of range`);
    return n;
  };
  const address = (value, where) => {
    const n = number(value, where);
    if (n < 0 || n > 65535) throw Error(`${where}: address must be 0–65535`);
    return n;
  };
  const word = (n, where) => {
    if (n < -32768 || n > 32767 || !Number.isSafeInteger(n)) throw Error(`${where}: 16-bit signed value overflow`);
    return n;
  };
  function compile(source, cells='') {
    if (source.length > 14000 || cells.length > 5000) throw Error('This program or memory setup is too long for the lab.');
    const code = new Map(), memory = new Map(), labels = new Map();
    for (const [i,line] of cells.split(/\r?\n/).entries()) {
      if (!line.trim()) continue;
      const where = `Memory line ${i+1}`, m = /^\s*(\d+)\s*=\s*(\S+)\s*$/.exec(line);
      if (!m) throw Error(`${where}: write address = value, for example 300 = 7`);
      const a = address(m[1], where);
      if (memory.has(a)) throw Error(`${where}: address ${a} already has a value`);
      memory.set(a, word(number(m[2],where),where));
    }
    let pc = 0;
    for (const [i,line] of source.split(/\r?\n/).entries()) {
      let text = line.replace(/;.*$/, '').trim();
      if (!text) continue;
      const where = `Line ${i+1}`;
      const explicit = /^(\d+)\s+/.exec(text);
      if (explicit) { pc = address(explicit[1],where); text = text.slice(explicit[0].length); }
      const label = /^([a-z]\w*):\s*/i.exec(text);
      if (label) {
        const key = label[1].toUpperCase();
        if (labels.has(key)) throw Error(`${where}: duplicate label ${key}`);
        labels.set(key,pc); text = text.slice(label[0].length);
      }
      if (!text) continue;
      if (pc > 65535) throw Error(`${where}: instruction address would exceed 65535`);
      if (code.has(pc) || memory.has(pc)) throw Error(`${where}: address ${pc} is already used`);
      const [,op,raw=''] = /^(\S+)(?:\s+(.*))?$/.exec(text.toUpperCase());
      const needsOperand = !noOperand.has(op);
      if (![noOperand,branches,memoryOps,immediateOps,valueOps,registerOps].some(set => set.has(op))) throw Error(`${where}: unknown instruction ${op}`);
      if (op !== 'IN' && needsOperand !== !!raw) throw Error(`${where}: ${op} ${needsOperand ? 'needs one operand' : 'takes no operand'}`);
      code.set(pc,{op, raw, line:i+1, text:`${op}${raw ? ' '+raw : ''}`});
      pc++;
    }
    if (!code.size) throw Error('Add at least one instruction.');
    for (const ins of code.values()) {
      const {op,raw,line}=ins, where=`Line ${line}`;
      if (branches.has(op)) {
        ins.arg = labels.get(raw) ?? address(raw,where);
        if (!code.has(ins.arg)) throw Error(`${where}: no instruction at ${ins.arg}`);
      } else if (memoryOps.has(op) || valueOps.has(op) && !literal(raw)) ins.arg = address(raw,where);
      else if (immediateOps.has(op) || valueOps.has(op)) {
        if (!literal(raw)) throw Error(`${where}: use # for an immediate value`);
        ins.arg = word(number(immediate(raw),where),where);
        if ((op === 'LSL' || op === 'LSR') && (ins.arg < 0 || ins.arg > 15)) throw Error(`${where}: shift count must be 0–15`);
      } else if (registerOps.has(op) && !['ACC','IX'].includes(raw || 'ACC')) throw Error(`${where}: use ACC or IX`);
    }
    return {code,memory};
  }
  class Machine {
    constructor(source,memory='',input='') {
      const parsed=compile(source,memory);
      this.code=parsed.code; this.memory=parsed.memory; this.pc=this.code.keys().next().value;
      this.ACC=0; this.IX=0; this.equal=null; this.halted=false; this.steps=0; this.trace=[]; this.output=[];
      this.input=String(input).trim().split(/\s+/).filter(Boolean);
    }
    step() {
      if (this.halted) return false;
      if (this.steps >= 2000) throw Error('Stopped after 2,000 instructions. Check the branch and loop condition.');
      const at=this.pc, ins=this.code.get(at);
      if (!ins) throw Error(`No instruction at address ${at}. Add END or check the branch target.`);
      const {op,raw,arg,line}=ins, where=`Line ${line}`;
      const read = a => {
        if (!this.memory.has(a)) throw Error(`${where}: no data at address ${a}; initialize it first`);
        return this.memory.get(a);
      };
      const val = () => literal(raw) ? arg : read(arg);
      const bits = n => (n << 16) >> 16;
      let changed='';
      this.pc++;
      switch(op) {
        case 'LDM': this.ACC=arg; break;
        case 'LDR': this.IX=arg; break;
        case 'LDD': this.ACC=read(arg); break;
        case 'LDI': {const via=read(arg); this.ACC=read(via); changed=`[${arg}] points to ${via}`; break;}
        case 'LDX': this.ACC=read(arg+this.IX); changed=`address ${arg}+${this.IX}`; break;
        case 'STO':
          if (this.code.has(arg)) throw Error(`${where}: cannot store to an instruction address in this lab`);
          this.memory.set(arg,this.ACC); changed=`[${arg}] ← ${this.ACC}`; break;
        case 'ADD': this.ACC=word(this.ACC+val(),where); break;
        case 'SUB': this.ACC=word(this.ACC-val(),where); break;
        case 'INC': case 'DEC': this[raw]=word(this[raw]+(op==='INC'?1:-1),where); break;
        case 'MOV': if(raw==='ACC') this.ACC=this.IX; else this.IX=this.ACC; break;
        case 'CMP': this.equal=this.ACC===val(); break;
        case 'CMI': this.equal=this.ACC===read(read(arg)); break;
        case 'JMP': this.pc=arg; break;
        case 'JPE': case 'JPN':
          if (this.equal===null) throw Error(`${where}: compare before branching`);
          changed='no jump';
          if (this.equal === (op==='JPE')) {this.pc=arg;changed='jump taken';}
          break;
        case 'AND': this.ACC=bits(this.ACC&arg); break;
        case 'OR': this.ACC=bits(this.ACC|arg); break;
        case 'XOR': this.ACC=bits(this.ACC^arg); break;
        case 'LSL': this.ACC=bits(this.ACC<<arg); break;
        case 'LSR': this.ACC=bits((this.ACC&65535)>>>arg); break;
        case 'OUT': {
          if (this.ACC<0 || this.ACC>127) throw Error(`${where}: OUT needs an ASCII code (0–127); inspect ACC for a number`);
          const item=String.fromCharCode(this.ACC); this.output.push(item); changed=`output ${JSON.stringify(item)}`; break;
        }
        case 'IN': if(!this.input.length) throw Error(`${where}: input exhausted`); this[raw||'ACC']=word(number(this.input.shift(),where),where); break;
        case 'END': this.halted=true; this.pc=at; break;
      }
      this.steps++;
      this.trace.push([this.steps,at,ins.text,this.halted?'END':this.pc,this.ACC,this.IX,this.equal===null?'—':this.equal?'true':'false',changed||'—']);
      return true;
    }
    run() {while(this.step()) {} return this;}
    result() {return {text:this.output.join(''),acc:this.ACC,ix:this.IX,steps:this.steps,
      trace:this.trace.length>150 ? [...this.trace.slice(0,75), ...this.trace.slice(-75)] : this.trace.slice(),
      memory:[...this.memory.entries()].sort((a,b)=>a[0]-b[0]).slice(0,100)};}
  }
  const api={Machine,compile};
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.StudioAssembly=api;
})(globalThis);
