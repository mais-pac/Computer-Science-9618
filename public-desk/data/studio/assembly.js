'use strict';
const mk=(id,title,concept,steps,example,setup,prompt,starter,hint,solution,cases)=>({id,title,concept,steps,example,setup,prompt,starter,hint,solution,cases});
const result=(acc,memory=[],rest={})=>({expected:{acc,memory},...rest});
module.exports={id:'assembly',name:'Assembly',label:'Instructions & trace tables',symbol:'↦',engine:'Cambridge-style · accumulator simulator',
 intro:'See how a few simple instructions become a loop. Step through the program and watch PC, ACC, IX, the comparison flag and memory.',
 note:'This lab uses a signed 16-bit teaching model and a documented subset of Cambridge-style instructions. IN consumes an integer; OUT emits ASCII. Use the instruction set and bit width given in each actual paper.',
 references:[['9618-11-mj-2026',3,'Accumulator instructions and addressing','Cross-check the effective address for each load.'],['9618-12-mj-2025',7,'Trace, immediate operations and bitwise instructions','Use the supplied instruction table; compute the mask in binary before reading the answer.']],
 inputs:{label:'Initial data memory (address = value)',value:''},
 lessons:[
 mk('load','PC, ACC and memory','ACC is a small working register; memory holds data in numbered locations. PC points to the next instruction.',
 ['Read `#5` as the actual number 5, not address 5.','`STO` copies ACC into an address. ACC is unchanged.','Use Step and record the state after each executed instruction.'],
 '200 LDM #5\n201 STO 300\n202 END','300 = 0',
 'Load 9 into ACC, store it at address 300, and stop.', '200 LDM #5\n201 STO 300\n202 END','Change the immediate operand of LDM.','200 LDM #9\n201 STO 300\n202 END',[result(9,[[300,9]])]),
 mk('address','Direct and indirect addressing','A direct load reads one memory cell. An indirect load follows a pointer stored in a memory cell and reads the cell it points to.',
 ['Find the value at 300. It is a pointer in this example.','Follow it to address 303.','Record the second value in ACC, not the address.'],
 '200 LDI 300\n201 END','300 = 303\n303 = 42','Use a direct load to put the value stored at 300 into ACC, without following the pointer.','200 LDI 300\n201 END','LDD is the direct load; check its trace against LDI.','200 LDD 300\n201 END',[result(303)]),
 mk('loop','Compare and branch','CMP changes the equality flag, not ACC. JPN branches if the comparison was false.',
 ['Start with an initial value.','Change ACC so the loop can get closer to its stop value.','After CMP, record both the flag and the actual next PC.'],
 '200 LDM #0\nNEXT: INC ACC\nCMP #3\nJPN NEXT\nEND','',
 'Count from 0 to 4 in steps of 2. Store the final value at address 310.',
 '200 LDM #0\nNEXT: ADD #1\nCMP #4\nJPN NEXT\nEND','Use ADD #2 and put STO after the jump, just before END.',
 '200 LDM #0\nNEXT: ADD #2\nCMP #4\nJPN NEXT\nSTO 310\nEND',[result(4,[[310,4]])]),
 mk('masks','Read, set and clear bits','A mask identifies which bits to keep or change. AND keeps a bit only when both inputs are 1. OR sets a bit if either is 1. XOR toggles wherever the mask is 1.',
 ['Write the two values aligned in binary.','Apply the operation one column at a time.','Convert back to denary and verify in ACC.'],
 '200 LDM #0b1010\nAND #0b0010\nEND','',
 'Toggle only the rightmost bit of the current pattern 1010.', '200 LDM #0b1010\nAND #0b0001\nEND','Use XOR with a mask that has just bit 0 set.','200 LDM #0b1010\nXOR #0b0001\nEND',[result(11)]),
 mk('index','Walk across contiguous data','IX holds an offset. `LDX 320` reads `memory[320 + IX]`, which is useful when several values occupy consecutive addresses.',
 ['Write out the addresses 320, 321 and 322.','Set IX to the offset, not the address.','Read the effective address before looking up the value.'],
 '200 LDR #1\nLDX 320\nEND','320 = 12\n321 = 18\n322 = 31',
 'Use indexed addressing to read the third value, then add 9 to ACC.', '200 LDR #1\nLDX 320\nEND','The third value is at offset 2. Use an immediate ADD for the constant.','200 LDR #2\nLDX 320\nADD #9\nEND',[result(40,[],{expected:{acc:40,ix:2}})]),
 mk('character','Input versus character output','The lab’s IN reads a number from the input list. OUT treats ACC as an ASCII code. It does not print the denary number itself.',
 ['Find 65 on an ASCII chart: it stands for A.','Load a value from the input, not from a hard-coded constant.','Run twice with different inputs.'],
 '200 LDM #65\nOUT\nEND','',
 'Read any ASCII value supplied as input and then output its character.', '200 LDM #65\nOUT\nEND','Replace the load with IN, which writes the next input to ACC.','200 IN\nOUT\nEND',[{signal:'66',expected:{text:'B'}},{signal:'97',expected:{text:'a'}}]),
 mk('counter','Challenge: count three matching codes','Build a loop with an index, a comparison and a count stored in memory. Avoid mixing up the index, the counter, and the character just loaded.',
 ['Use address 330 as the count, zero initially.','Read the next character with LDX. Only increment the count on a match.','Stop when IX reaches 3. Reload the count into ACC for inspection.'],
 '200 LDR #0\nLDX 320\nCMP #65\nEND','320 = 65\n321 = 66\n322 = 65\n330 = 0',
 'Count how many of the three codes equal 65. Put the finished count in ACC and address 330. Try the alternate dataset too.',
 '200 LDR #0\nAGAIN: LDX 320\nCMP #65\n; Jump over the count update when unequal\n; Update IX and loop until all three codes have been checked\nEND',
 'CMP compares ACC, not IX. After incrementing IX, MOV ACC copies IX to ACC so you can compare it with 3.',
 '200 LDR #0\nAGAIN: LDX 320\nCMP #65\nJPN SKIP\nLDD 330\nINC ACC\nSTO 330\nSKIP: INC IX\nMOV ACC\nCMP #3\nJPN AGAIN\nLDD 330\nEND',
 [result(2,[[330,2]]),result(0,[[330,0]],{setup:'320 = 66\n321 = 66\n322 = 67\n330 = 0'})])
 ]};
module.exports.extension={title:'Make a tiny status reader',steps:[
  'Store three packed status words at consecutive addresses. Use bit 0 for ready and bit 1 for error.',
  'Use indexed loads and a mask to count how many devices are ready but not in error. Design the branch logic before writing mnemonics.',
  'Show the final count in ACC. Verify on paper and in the emulator for zero, one and three qualifying devices.'
]};
