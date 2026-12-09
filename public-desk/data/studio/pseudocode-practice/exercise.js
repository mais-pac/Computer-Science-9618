'use strict';

// Editorial source: [[...]] marks the part the student writes. Keep I/O and
// declarations outside the block when a scaffold helps. The marks are never
// passed to the interpreter. Cases are fixed examples, not exam grades.
const gap = /^([ ]*)\[\[\n([\s\S]*?)^[ ]*\]\]$/gm;
const tape = value => (Array.isArray(value) ? value : [value]).join('\n');
const c = (input, output, files, written) => ({
  signal: tape(input),
  ...(files && { setup: JSON.stringify(files, null, 2) }),
  expected: { text: tape(output), ...(written && { files: written }) }
});
const q = (id, level, title, concept, prompt, hint, model, cases) => {
  const starter = model.replace(gap, '$1// TODO: write your algorithm here');
  if (starter === model) throw Error(`Missing practice block: ${id}`);
  const solution = model.replace(gap, (_, _indent, code) => code.trimEnd());
  return { id: `pc-${id}`, level: { E:'easy', M:'medium', H:'hard' }[level], title, concept, prompt, hint, starter, solution, cases };
};
module.exports = { q, c };
