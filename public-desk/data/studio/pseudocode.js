'use strict';
const e=(signal,text,files)=>({signal,expected:{text,...(files&&{files})}});
const l=(id,title,concept,steps,example,signal,prompt,starter,hint,solution,cases)=>({id,title,concept,steps,example,signal,prompt,starter,hint,solution,cases});
module.exports={id:'pseudocode',name:'Pseudocode',label:'Think in algorithms',symbol:'{ }',engine:'Cambridge AS notation · step and trace',
 intro:'Describe an algorithm clearly before turning it into a program. Run the same idea with different test data and see exactly where it changes.',
 note:'This track uses the existing Cambridge AS pseudocode engine. The full lab adds a larger trace view, speed and more examples. For an official paper, use the insert supplied with that paper.',
 reading:['Pseudocode Pro','https://pseudocode.pro/'],
 references:[['9618-21-mj-2026',4,'Sentinel and counting','Try the sentinel as the first input and trace the zero case.'],['9618-22-mj-2026',5,'Bubble sort and parameter passing','Trace one pass before writing the loops and parameter list.']],
 inputs:{label:'Virtual files (JSON: filename → text)',value:'{}'},
 lessons:[
 l('values','Declare, assign and output','A declaration gives a name and a type. `←` writes a value; `=` tests equality. Decide what input and output types fit.',
 ['Write an identifier named after its purpose.','Give every variable a value before using it.','Step through one statement at a time and inspect the variables.'],
 `DECLARE Width, Height, Area : INTEGER
INPUT Width
INPUT Height
Area ← Width * Height
OUTPUT Area`,'4\n3',
 'Read two integers and output the perimeter of a rectangle.',
 `DECLARE Width, Height, Result : INTEGER
INPUT Width
INPUT Height
Result ← Width * Height
OUTPUT Result`,
 'Add the two lengths, then multiply by two. Do not reuse the area calculation.',
 `DECLARE Width, Height, Result : INTEGER
INPUT Width
INPUT Height
Result ← 2 * (Width + Height)
OUTPUT Result`,[e('4\n3','14'),e('1\n8','18')]),
 l('selection','Branch on a condition','Selection runs one block when the condition holds and a different block otherwise. State which cases you want to cover before choosing the tests.',
 ['Write the condition using comparisons and words such as AND.','Check the exact lower and upper boundaries.','Trace one example for each branch.'],
 `DECLARE Mark : INTEGER
INPUT Mark
IF Mark >= 50 THEN
    OUTPUT "Pass"
ELSE
    OUTPUT "Retry"
ENDIF`,'50',
 'Read an age. Output Valid if it is from 11 to 18 inclusive and Invalid otherwise.',
 `DECLARE Age : INTEGER
INPUT Age
IF Age >= 11 THEN
    OUTPUT "Valid"
ELSE
    OUTPUT "Invalid"
ENDIF`,
 'Both boundaries must be true together. Join Age >= 11 and Age <= 18 with AND.',
 `DECLARE Age : INTEGER
INPUT Age
IF Age >= 11 AND Age <= 18 THEN
    OUTPUT "Valid"
ELSE
    OUTPUT "Invalid"
ENDIF`,[e('10','Invalid'),e('11','Valid'),e('18','Valid'),e('19','Invalid')]),
 l('repetition','Repeat a known number of times','A `FOR` loop is a good fit when you know the number of inputs. In Cambridge notation `TO` includes the upper bound.',
 ['Initialize the total outside the loop.','Read one value inside the loop and add it once.','Use OUTPUT outside NEXT when you want a single result.'],
 `DECLARE I, Reading, Total : INTEGER
Total ← 0
FOR I ← 1 TO 3
    INPUT Reading
    Total ← Total + Reading
NEXT I
OUTPUT Total`,'1\n3\n5',
 'Read exactly three integers and count how many are positive.',
 `DECLARE I, Reading, Count : INTEGER
Count ← 0
FOR I ← 1 TO 3
    INPUT Reading
    Count ← Count + 1
NEXT I
OUTPUT Count`,
 'Only increment Count inside an IF Reading > 0 decision.',
 `DECLARE I, Reading, Count : INTEGER
Count ← 0
FOR I ← 1 TO 3
    INPUT Reading
    IF Reading > 0 THEN
        Count ← Count + 1
    ENDIF
NEXT I
OUTPUT Count`,[e('1\n-3\n4','2'),e('0\n0\n-1','0')]),
 l('sentinel','Stop at a sentinel','A sentinel is a marker, not data. A pre-condition loop can skip its body when the first input is already the marker.',
 ['Read the first value before the loop.','Only count the value after checking it is not the sentinel.','Read another value inside the loop to avoid running forever.'],
 `DECLARE N, Count : INTEGER
Count ← 0
INPUT N
WHILE N <> -1 DO
    Count ← Count + 1
    INPUT N
ENDWHILE
OUTPUT Count`,'8\n0\n-1',
 'Read integers until -1. Output the sum of all the data values (not the sentinel).',
 `DECLARE N, Total : INTEGER
Total ← 0
INPUT N
WHILE N <> -1 DO
    Total ← Total + 1
    INPUT N
ENDWHILE
OUTPUT Total`,
 'Add the data value N, not 1. If -1 is first, the result should be 0.',
 `DECLARE N, Total : INTEGER
Total ← 0
INPUT N
WHILE N <> -1 DO
    Total ← Total + N
    INPUT N
ENDWHILE
OUTPUT Total`,[e('8\n-2\n-1','6'),e('-1','0')]),
 l('arrays','Find a value in an array','An array has a declared index range. In a linear search, compare from the first position and store the first matching index or a not-found value.',
 ['Declare the bounds and fill each position.','Pick 0 to mean not found because this array starts at 1.','Do not replace the first match when a later value also matches.'],
 `DECLARE Codes : ARRAY[1:3] OF INTEGER
DECLARE I : INTEGER
FOR I ← 1 TO 3
    INPUT Codes[I]
NEXT I
OUTPUT Codes[1]`,'4\n5\n4\n4',
 'Read three items, then a target. Output the index of the first match or 0 if not found.',
 `DECLARE Codes : ARRAY[1:3] OF INTEGER
DECLARE I, Target, Found : INTEGER
FOR I ← 1 TO 3
    INPUT Codes[I]
NEXT I
INPUT Target
Found ← 0
FOR I ← 1 TO 3
    // Check Target and preserve the first match
NEXT I
OUTPUT Found`,
 'Use IF Found = 0 AND Codes[I] = Target THEN. This protects the first hit.',
 `DECLARE Codes : ARRAY[1:3] OF INTEGER
DECLARE I, Target, Found : INTEGER
FOR I ← 1 TO 3
    INPUT Codes[I]
NEXT I
INPUT Target
Found ← 0
FOR I ← 1 TO 3
    IF Found = 0 AND Codes[I] = Target THEN
        Found ← I
    ENDIF
NEXT I
OUTPUT Found`,[e('4\n5\n4\n4','1'),e('4\n5\n4\n3','0'),e('4\n5\n4\n5','2')]),
 l('functions','Use a function with a return value','A function has a defined contract: the caller supplies parameters and receives a value back. A procedure can perform an action without returning a value.',
 ['Declare a function name, parameter type and return type.','Use RETURN rather than OUTPUT inside the calculation.','Call the function with normal and boundary values.'],
 `FUNCTION Double(BYVAL N : INTEGER) RETURNS INTEGER
    RETURN 2 * N
ENDFUNCTION
DECLARE InputValue : INTEGER
INPUT InputValue
OUTPUT Double(InputValue)`,'7',
 'Write a function ClampZero that returns 0 for negative integers and returns the input unchanged otherwise. Read, call, and output once.',
 `FUNCTION ClampZero(BYVAL N : INTEGER) RETURNS INTEGER
    RETURN N
ENDFUNCTION
DECLARE InputValue : INTEGER
INPUT InputValue
OUTPUT ClampZero(InputValue)`,
 'Add an IF that returns 0 early when N < 0. Keep the usual return for other inputs.',
 `FUNCTION ClampZero(BYVAL N : INTEGER) RETURNS INTEGER
    IF N < 0 THEN
        RETURN 0
    ENDIF
    RETURN N
ENDFUNCTION
DECLARE InputValue : INTEGER
INPUT InputValue
OUTPUT ClampZero(InputValue)`,[e('-3','0'),e('0','0'),e('6','6')]),
 l('files','Challenge: read and count lines','Process a sequential file one line at a time. Test EOF before READFILE. An empty line is a valid string, not necessarily the end.',
 ['Give the file a string name. Open it for READ.','Count a line only after reading it and checking its content.','Close the file, then output the count. Try an empty file.'],
 `DECLARE Item : STRING
OPENFILE "log.txt" FOR READ
WHILE NOT EOF("log.txt") DO
    READFILE "log.txt", Item
    OUTPUT Item
ENDWHILE
CLOSEFILE "log.txt"`,'',
 'Count lines that are exactly OK in log.txt. Ignore other lines and empty lines.',
 `DECLARE Item : STRING
DECLARE Count : INTEGER
Count ← 0
OPENFILE "log.txt" FOR READ
WHILE NOT EOF("log.txt") DO
    READFILE "log.txt", Item
    // Your condition
ENDWHILE
CLOSEFILE "log.txt"
OUTPUT Count`,
 'Compare the complete Item string to "OK". Do not count "NOT OK" or blanks.',
 `DECLARE Item : STRING
DECLARE Count : INTEGER
Count ← 0
OPENFILE "log.txt" FOR READ
WHILE NOT EOF("log.txt") DO
    READFILE "log.txt", Item
    IF Item = "OK" THEN
        Count ← Count + 1
    ENDIF
ENDWHILE
CLOSEFILE "log.txt"
OUTPUT Count`,[{setup:'{"log.txt":"OK\\nNOT OK\\n\\nOK"}',expected:{text:'2'}},{setup:'{"log.txt":""}',expected:{text:'0'}}])
 ]};
module.exports.lessons.at(-1).setup = '{"log.txt":"OK\\nNOT OK\\n\\nOK"}';
module.exports.extension={title:'Keep and search a small inventory',steps:[
  'Use a 1-based array for names and a parallel array for quantities. Write down which row is active and how you represent not found.',
  'Use a search function that returns the first matching position. Then write a separate routine that reports items below a chosen threshold.',
  'Trace an empty inventory, a repeated name and a quantity exactly at the threshold. Use the traces to improve the design before translating to Python.'
]};
