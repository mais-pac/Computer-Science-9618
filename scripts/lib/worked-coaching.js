/* Independent study rules. These are hints, not a substitute for a part's worked answer. */
const coaches = {
  logic: ['Logic gates and truth tables', 'Evaluate the innermost gates first. NOT flips a bit; AND needs both inputs high; OR needs at least one; XOR needs exactly one.', [
    'Mark the inputs and trace each branch of the circuit separately. An output bubble inverts the preceding operation.',
    'Use a scratch column for each intermediate gate. For three inputs, enumerate 000 through 111 so no row is missed.',
    'Read the final value only after every input to the last gate is known.'
  ], 'A split wire sends the same value down both branches. A crossing without a junction does not connect the wires.'],
  image: ['Images, sound and compression', 'Bitmap bits = width × height × bits per pixel. Audio bits = samples per second × bits per sample × channels × seconds. Divide bits by 8 for bytes.', [
    'Underline the quantities and measure each in the units used by the formula. Include channels or duration only when applicable.',
    'Compute the uncompressed quantity first and then apply the given compression ratio or reduction.',
    'If comparing formats, describe what is stored, what changes when you scale or compress it, and the resulting effect on quality or size.'
  ], 'Resolution counts spatial samples; colour depth counts bits per pixel. They are not interchangeable.'],
  number: ['Binary, hexadecimal and data units', 'A digit in column k is multiplied by baseᵏ. Group binary in fours for hexadecimal. In n-bit two’s complement the leftmost weight is −2ⁿ⁻¹.', [
    'Write the base, bit width and signedness beside each given value. Pad with leading zeros only as needed to the fixed width.',
    'Show the column weights or make groups of four. To negate a fixed-width integer, invert all bits and add one.',
    'Check the sign and width of a binary answer. For data units use 1024 per binary step and 1000 per decimal step.'
  ], 'Keep the original bit width through the whole calculation. The same bit pattern can represent different signed and unsigned values.'],
  assembly: ['Processor registers and assembly', 'An address says where data lives. A register or memory location holds the value. For an indexed load, effective address = base address + IX.', [
    'Copy the initial memory and register values. Make one trace row after each instruction that changes a value.',
    'Use the given operand format: immediate uses the literal, direct reads its address, and indirect looks up another address before fetching data.',
    'Follow comparisons and jumps rather than assuming every printed line runs. Finish with the requested register or memory values.'
  ], 'When an address is used as an operand, check whether the instruction needs the address or the contents at that address.'],
  database: ['Relational databases and SQL', 'A primary key uniquely identifies a row. A foreign key refers to a key in a different table. SQL filters rows with WHERE before applying an aggregate.', [
    'Write the table names and their keys, then find the owner of each required attribute.',
    'For a query, decide which tables to join and which rows to keep before selecting or aggregating columns.',
    'For a normal-form question, test repeating groups, partial dependencies and then transitive dependencies, in that order.'
  ], 'Use the exact names printed in the schema. Explain what a dependency or a key does in this database, not just its definition.'],
  network: ['Networking and data transfer', 'Trace data from sender to destination. Each device or protocol has a different job: access, addressing, routing, delivery or interpreting the content.', [
    'Identify the devices, connections and destination in the scenario. Decide if the question is about a local connection or traffic between networks.',
    'Explain one action at a time, naming the device or protocol that does it.',
    'If recommending a connection, compare the requested needs (bandwidth, mobility, reliability or security) and give a consequence in this situation.'
  ], 'Separate the network that carries the data from the service that uses it. An IP address and a URL are not the same thing.'],
  security: ['Data security, privacy and integrity', 'Security protects data and services from threats. Privacy controls who may access or use personal data. Integrity concerns whether data remains correct and complete.', [
    'Identify the threat and the particular data at risk. Describe the unwanted consequence.',
    'Pair it with a measure that directly reduces that threat. Explain what the measure does, rather than just naming it.',
    'If asked for privacy or integrity, state how the outcome differs from keeping data available or protecting it against loss.'
  ], 'Give a distinct threat → measure → effect pair for each example. Repeating one protection under two names rarely earns two marks.'],
  storage: ['Memory and secondary storage', 'Primary memory supplies the processor. Volatile storage loses its state without power. Secondary storage keeps files long term.', [
    'Separate memory from storage, then identify the property the situation requires: volatility, speed, capacity or access method.',
    'For a mechanism question, follow the sequence from the address or position to how a bit is represented and read.',
    'Justify your choice by linking a stated property to the work the device must do.'
  ], 'Do not confuse a property, such as volatility, with an example, such as RAM. Use both if the question asks you to explain.'],
  devices: ['Hardware, sensors and control', 'Sensor → input reading → comparison or decision → actuator. A monitoring system reports; a control system adjusts the process.', [
    'Identify what is measured, the input device and the output device separately.',
    'Describe the decision the program takes from the reading, including what happens on each side of any threshold.',
    'State what changes in the real system (if anything) and how the next reading provides feedback.'
  ], 'A sensor measures and an actuator acts. A warning by itself can be monitoring rather than automatic control.'],
  systems: ['System software and translation', 'A compiler translates a whole program, an interpreter executes source in steps, and an assembler translates assembly language. The operating system manages resources.', [
    'Identify whether the question is about translating a program, running it, or managing the computer’s resources.',
    'Describe the relevant operation and its output, including when it happens.',
    'For a comparison, use the same criterion on both sides: when errors appear, what runs, or what is needed to run again.'
  ], 'State the consequence of each difference for the person developing or running the program.'],
  ethics: ['Software licences, copyright and ethics', 'A licence grants specified rights to use, inspect, modify or distribute software. Copyright and professional ethics are separate from whether it has a price.', [
    'Identify which action the scenario proposes: using, adapting, sharing or selling.',
    'Explain which right or restriction applies, and who must give permission where relevant.',
    'If comparing two licences, use the same rights on both sides.'
  ], 'Free of charge does not automatically mean open source or permission to redistribute.'],
  validation: ['Validation, verification and testing', 'Validation checks if a value meets rules. Verification checks if it matches the original. A test has input data, an expected result and a reason.', [
    'Write the rule or valid range before suggesting the check.',
    'Choose normal, boundary and invalid values that test different outcomes. Include equality when a bound is inclusive.',
    'State what happens with each value. Use a separate comparison with the original data if asked for verification.'
  ], 'An accepted value can still be wrong. A valid format or range does not prove the data was entered accurately.'],
  file: ['Text files and records', 'OPENFILE chooses a mode; READFILE consumes one line; EOF tests if there is a next line; CLOSEFILE finishes. APPEND keeps existing data.', [
    'Identify the file mode, field order and delimiter from the prompt.',
    'Use one loop per required record or line, checking EOF before reading. Update the running total or output only when intended.',
    'Trace an empty file and the final record. Check that every opened file is closed.'
  ], 'Do not use WRITE when the question requires adding to the end of an existing file.'],
  adt: ['Stacks, queues and linked lists', 'A stack removes the last item added (LIFO); a queue removes the first (FIFO). Linked nodes store a reference to the next node.', [
    'Draw the initial array, pointer or links. Write the bounds or null marker next to it.',
    'Check full or empty before changing anything. Change exactly the item and reference required by each operation.',
    'Trace two consecutive operations and check the edge case at a boundary, wrap or null link.'
  ], 'A pointer position is not the data it refers to. Record both the data change and the pointer change.'],
  search: ['Searches, sorting and algorithm traces', 'For binary search keep a sorted interval and compare its middle item. A trace records values after each executed step, including outputs.', [
    'Write the initial indices and values, including the array bounds. Identify the update and stopping condition.',
    'Run one comparison or swap at a time and record the new values immediately after it.',
    'Check a successful case and an unsuccessful or last-possible-index case.'
  ], 'Record only the lines that actually execute. In binary search, exclude the tested midpoint when moving a bound.'],
  types: ['Variables, types and parameters', 'A variable stores a changeable value. A constant does not change. BYVAL passes a copy; BYREF permits changing the caller’s variable.', [
    'Identify the kind of value needed: integer, real, Boolean, character, string or date. Note which values are passed in.',
    'Check whether the caller needs a return value or a change to its variables.',
    'Keep declaration, initialisation and update separate when tracing the code.'
  ], 'Match a declaration to the required value and operation, not just to the appearance of the sample data.'],
  string: ['String processing', 'Check the sitting’s insert for string functions and indexing. Keep the position, substring length and output string as separate quantities.', [
    'Mark the first and last positions of each needed substring. For a delimiter, decide what should happen before and after it.',
    'Take one concrete sample through the algorithm, tracking both the character pointer and the string you are building.',
    'Test the final character and a short string with no delimiter. Make sure the answer has the requested type.'
  ], 'Handle the final segment even if the input has no trailing delimiter.'],
  array: ['Arrays, loops and pseudocode', 'Loop over the stated bounds. Initialise a total or counter once, then update it only on the intended iterations.', [
    'List the input and output of each part. Copy the names, array ranges and parameters given in the question.',
    'Write the smallest step you can trace: one array element, one loop pass or one decision. Then put it inside the correct loop.',
    'Check the first and last element and a case that should make no update.'
  ], 'Check where you initialise an accumulator. Initialising inside the loop can erase earlier iterations.'],
  design: ['Algorithms, design and development', 'Break the task into inputs, processing and outputs. Trace each decision using a simple example before committing to the final form.', [
    'Identify the exact deliverable: a flowchart, structured English, test case, table or pseudocode.',
    'Break the scenario into separate stages and choose what information each stage receives or produces.',
    'Check every branch, including normal and unsuccessful outcomes, and give the answer in the requested notation.'
  ], 'If the question names a form, use that form. For a decision, show what happens for both true and false.'],
  generic: ['Exam technique', 'The command word determines the answer. Identify names a fact; describe gives its features; explain also links it to a reason or effect.', [
    'Underline the command word and the number of items requested. Identify which information from the question must be used.',
    'Write one distinct idea or calculation step per line. Include intermediate values if working is requested.',
    'Check the answer has the requested form and responds to the specific situation.'
  ], 'Marks can guide the amount of detail, but do not repeat the same idea to fill space.']
};
const patterns = [
  ['logic', /truth table|logic (?:gate|circuit|expression|statement)|\bboolean expression\b|\b(?:NAND|XNOR|NOR gate)\b/i],
  ['database', /\b(?:relational database|SQL|normal form|DBMS|primary key|foreign key|data dictionary)\b/i],
  ['assembly', /\b(?:ACC|LDM|LDX|assembly|processor register|fetch.execute|instruction set|accumulator|program counter|opcode)\b/i],
  ['image', /\b(?:bitmap|pixels?|sampling rate|colour depth|run.length|vector graphic|bit depth|compression)\b/i],
  ['number', /\b(?:denary|hexadecimal|two.s complement|kibibyte|mebibyte|gibibyte|tebibyte|binary number|binary integer|binary prefix|character set|bitwise|floating.point)\b/i],
  ['adt', /\b(?:stack|linked list|circular queue|FIFO|LIFO|enqueue|dequeue)\b/i],
  ['network', /\b(?:network|Ethernet|packets?|IP address|streaming|web browser|protocols?|internet|client.server|peer.to.peer|router)\b/i],
  ['ethics', /\b(?:copyright|software licen[cs]e|open.source|ethics|proprietary|freeware|shareware)\b/i],
  ['security', /\b(?:privacy|encryption|security|authentication|data integrity|unauthorised|brute.force|firewall|malware)\b/i],
  ['systems', /\b(?:compiler|interpreter|assembler|operating system|utilities|utility|translator|interrupt|device driver)\b/i],
  ['storage', /\b(?:RAM|ROM|magnetic disk|hard disk|primary memory|solid.state|flash memory|secondary storage|optical disc)\b/i],
  ['file', /\b(?:OPENFILE|READFILE|WRITEFILE|text file|delimited file|EOF)\b/i],
  ['validation', /\b(?:validation|verification|boundary test|invalid data|range check|test data|test plan)\b/i],
  ['search', /\b(?:bubble sort|binary search|linear search|insertion sort|trace table|dry run)\b/i],
  ['devices', /\b(?:monitoring|actuator|sensors?|embedded system|control system|hardware device)\b/i],
  ['string', /\b(?:concatenat\w+|substring|MID\(|LEFT\(|RIGHT\(|LCASE\(|UCASE\(|LENGTH\()|string processing/i],
  ['types', /\b(?:BYVAL|BYREF|parameter|declare|data type|variables?|constant)\b/i],
  ['array', /\b(?:array|pseudocode|FOR .* TO|REPEAT|WHILE|algorithm)\b/i],
  ['design', /\b(?:Program Development|life cycle|flowchart|structured English|structure chart|testing|software development|stepwise refinement)\b/i],
];
function coach(...sources) {
  let key;
  for (const source of sources) {
    if (!source) continue;
    const text = String(source);
    // Earliest actual topic in a mixed question is usually its framing, not a later side topic.
    const matches = patterns.map(([k,pattern], i) => [k, text.search(pattern), i]).filter(([,at]) => at >= 0);
    if (matches.length) { key = matches.sort((a,b) => a[1] - b[1] || a[2] - b[2])[0][0]; break; }
  }
  const [title, formula, steps, takeaway] = coaches[key || 'generic'];
  return { title, formula, steps, takeaway };
}
module.exports = { coach };
