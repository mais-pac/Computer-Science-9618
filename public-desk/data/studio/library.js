'use strict';

// Original examples for Cambridge 9618 AS Paper 2. `syntax` shows the paper's
// notation rather than every shorthand the lab accepts. Angle brackets mark
// placeholders. Examples double as fixtures for the shipped interpreter.
const card = (id,title,purpose,syntax,rule,source,output,more={})=>({id,title,purpose,syntax,rule,source,output,...more});
const quick = (id,title,purpose,syntax,rule,expression,output,more)=>
  card(id,title,purpose,syntax,rule,`OUTPUT ${expression}`,output,more);
const group = (id,title,intro,cards)=>({id,title,intro,cards});

module.exports = [
  group('basics','Input, output & declarations','Read a value, give it a type, and make the program show a result.',[
    card('input','INPUT', 'Read one value from the user into a variable or an individual array element or record field.',
      'INPUT <variable>', 'Declare the destination first. The input must fit its type. To prompt the user, put an OUTPUT on the line before INPUT.',
      `DECLARE Marks : INTEGER
INPUT Marks
OUTPUT Marks + 1`, '18', {inputs:'17', walkthrough:'The input 17 is stored in Marks; the expression prints 18 without changing Marks.'}),
    card('output','OUTPUT', 'Display text, values, or calculated results.',
      'OUTPUT <expression>, <expression>', 'Use commas to output several values together. Include spaces in the text yourself; commas separate the expressions, not the displayed text.',
      `DECLARE Items : INTEGER
Items ← 3
OUTPUT "Items: ", Items, "."`, 'Items: 3.'),
    card('declare','DECLARE & data types','Give a variable a name and specify what it can store.',
      'DECLARE <identifier> : <data type>', 'Use INTEGER for whole numbers, REAL for fractions, CHAR for one character, STRING for text, BOOLEAN for TRUE/FALSE, and DATE for a calendar date. Use single quotes for CHAR and double quotes for STRING (including "" for empty text). The guide uses BOOLEAN; the syllabus also lists BOOL. ARRAY holds elements; for text file operations the filename is a STRING.',
      `DECLARE Seats : INTEGER
DECLARE Price : REAL
DECLARE Zone : CHAR
DECLARE City : STRING
DECLARE Booked : BOOLEAN
DECLARE VisitDate : DATE
Seats ← 4
Price ← 12.50
Zone ← 'B'
City ← "Ulaanbaatar"
Booked ← TRUE
VisitDate ← 23/04/2027
OUTPUT City, " ", Zone, " ", Seats
OUTPUT Price, " ", Booked, " ", VisitDate`, 'Ulaanbaatar B 4\n12.5 TRUE 23/04/2027',
      {walkthrough:'VisitDate is a DATE in day/month/year format, not a string or a division. A REAL literal has a digit on each side of the point; display formatting may omit a trailing zero.'}),
    card('constant','CONSTANT','Give a fixed literal a meaningful name so it is not repeated throughout the algorithm.',
      'CONSTANT <identifier> = <literal>', 'Use = in a constant declaration, not ←. The value must be a literal, not an expression or another name. Never assign a new value to a constant.',
      `CONSTANT FreeDeliveryAt = 50
DECLARE BasketTotal : INTEGER
BasketTotal ← 47
OUTPUT FreeDeliveryAt - BasketTotal`, '3'),
    card('assignment','Assignment ←','Evaluate the right-hand expression and store the result on the left.',
      '<variable> ← <expression>', 'The left side must be writable and the types must be compatible. Initialise accumulators before reading their old value. Use = for comparison, not assignment.',
      `DECLARE Total : INTEGER
Total ← 9
Total ← Total + 4
OUTPUT Total`, '13', {walkthrough:'The right side uses the old Total (9). Only after 9 + 4 is calculated does Total become 13.'}),
    card('notation','Identifiers, indentation & comments','Make the algorithm readable and make the boundaries of blocks clear.',
      `// <comment>
DECLARE <descriptive name> : <data type>`, 'Start a name with a letter; use letters, digits or underscores. Avoid keywords and do not distinguish names by case alone. Use uppercase keywords, mixed-case identifiers, one statement per line and indent nested statements (typically three spaces). // comments end at the line break.',
      `DECLARE BoxCount : INTEGER
// One box always stays on the shelf
BoxCount ← 4
IF BoxCount > 1 THEN
   OUTPUT BoxCount - 1
ENDIF`, '3'),
  ]),
  group('operators','Operators & expressions','Calculate, compare, combine conditions and join strings without changing variables accidentally.',[
    quick('arithmetic','Arithmetic: + − * /','Add, subtract, multiply and perform real division.',
      '<number> + <number>   <number> - <number>\n<number> * <number>   <number> / <number>',
      'Multiplication and division take priority over addition and subtraction. Use parentheses to show the intended order. / gives a REAL even when the operands are integers; do not divide by zero.',
      '(2 + 3) * 4 - 1, ", ", 7 / 2','19, 3.5'),
    quick('div-mod','DIV & MOD','Find the integer quotient and remainder, for example when converting total minutes to hours and minutes.',
      '<integer> DIV <non-zero integer>\n<integer> MOD <non-zero integer>',
      'Use DIV for complete groups and MOD for what is left. For positive inputs, 137 = (137 DIV 60) * 60 + (137 MOD 60).',
      '137 DIV 60, " h ", 137 MOD 60, " min"','2 h 17 min'),
    quick('comparison','Comparisons: = <> < <= > >=','Compare compatible values and produce TRUE or FALSE.',
      '<value> = <value>    <value> <> <value>\n<value> < <value>    <value> <= <value>\n<value> > <value>    <value> >= <value>',
      'Use = for equal and <> for not equal. Write two comparisons joined with AND instead of chaining them (not 1 <= Score <= 10).',
      '6 = 6, " ", 6 <> 7, " ", 6 < 7, " ", 6 <= 6, " ", 6 > 7, " ", 6 >= 6', 'TRUE TRUE TRUE TRUE FALSE TRUE'),
    card('logic','AND, OR & NOT','Express rules with more than one Boolean condition.',
      '<condition> AND <condition>\n<condition> OR <condition>\nNOT (<condition>)',
      'AND requires both conditions; OR requires at least one; NOT reverses one condition. Group comparisons and Boolean terms using parentheses.',
      `DECLARE Points : INTEGER
DECLARE Member : BOOLEAN
Points ← 7
Member ← FALSE
OUTPUT ((Points >= 5) AND (Points <= 10))
OUTPUT (Points >= 10) OR Member
OUTPUT NOT (Points = 0)`, 'TRUE\nFALSE\nTRUE'),
    quick('concatenation','Join strings with &','Build a new STRING from smaller strings.',
      '<string> & <string>', 'Use & instead of +. When displaying text and a number, use commas in OUTPUT or explicitly convert the number if the question provides a conversion routine.',
      '"CS" & "-" & "9618"', 'CS-9618'),
  ]),
  group('control','Selection & loops','Choose a branch, or decide when to repeat instructions and when to stop.',[
    card('if','IF / THEN / ELSE','Run an instruction only if a condition is true; use ELSE for the alternative.',
      `IF <condition> THEN
   <true branch>
ELSE
   <false branch>
ENDIF`, 'The condition is BOOLEAN. THEN and ENDIF are required; omit the whole ELSE branch when not needed. The paper may put THEN on a following line.',
      `DECLARE Score : INTEGER
INPUT Score
IF Score >= 50 THEN
   OUTPUT "Pass"
ELSE
   OUTPUT "Try again"
ENDIF`, 'Pass', {inputs:'50',walkthrough:'The boundary is included by >=. Try input 49 to test the other branch.'}),
    card('nested-if','Nested IF','Test a second condition only after reaching the relevant branch of the first.',
      `IF <first condition> THEN
   IF <second condition> THEN
      <statement(s)>
   ENDIF
ENDIF`, 'End each IF separately. The nearest unclosed IF owns its ELSE; indentation makes this visible.',
      `DECLARE Score : INTEGER
INPUT Score
IF Score >= 50 THEN
   IF Score >= 80 THEN
      OUTPUT "Distinction"
   ELSE
      OUTPUT "Pass"
   ENDIF
ELSE
   OUTPUT "Try again"
ENDIF`, 'Distinction', {inputs:'83'}),
    card('case','CASE OF / OTHERWISE','Choose one branch based on a single variable’s value.',
      `CASE OF <identifier>
   <value> : <statement>
   <low> TO <high> : <statement>
   OTHERWISE : <statement>
ENDCASE`, 'The first matching branch runs, then execution leaves the CASE. Write a colon after each label. A range includes both endpoints. If used, OTHERWISE must come last.',
      `DECLARE Zone : INTEGER
INPUT Zone
CASE OF Zone
   1 : OUTPUT "Local"
   2 TO 4 : OUTPUT "Regional"
   OTHERWISE : OUTPUT "Unknown zone"
ENDCASE`, 'Regional', {inputs:'4'}),
    card('for','FOR / TO / STEP / NEXT','Use a count-controlled loop for a known number of iterations or a known array range.',
      `FOR <integer counter> ← <start> TO <end> STEP <increment>
   <statement(s)>
NEXT <counter>`, 'Bounds are inclusive if reached. The default STEP is 1 and can be omitted. Use a nonzero negative step to count down. NEXT names the matching counter.',
      `DECLARE Count : INTEGER
FOR Count ← 5 TO 1 STEP -2
   OUTPUT Count
NEXT Count`, '5\n3\n1', {walkthrough:'The counter visits 5, 3, 1, then the next step would go below the end bound.'}),
    card('while','WHILE / ENDWHILE','Use a pre-condition loop when the body may need to execute zero times.',
      `WHILE <condition>
   <statement(s)>
ENDWHILE`, 'Test before entering and continue while the condition is TRUE. Initialise the values used by the condition before the loop and update them inside it.',
      `DECLARE Stock : INTEGER
INPUT Stock
WHILE Stock >= 4
   Stock ← Stock - 4
ENDWHILE
OUTPUT Stock`, '2', {inputs:'14',walkthrough:'14 → 10 → 6 → 2. At 2 the test is false. An initial value of 2 would skip the loop.'}),
    card('repeat','REPEAT / UNTIL','Use a post-condition loop for an operation that must happen at least once.',
      `REPEAT
   <statement(s)>
UNTIL <condition>`, 'The test is at the end. Stop when the condition is TRUE (not false). There is no ENDREPEAT.',
      `DECLARE Choice : INTEGER
REPEAT
   INPUT Choice
UNTIL (Choice >= 1) AND (Choice <= 3)
OUTPUT Choice`, '2', {inputs:'0\n5\n2',walkthrough:'0 and 5 fail the range check. 2 makes the UNTIL condition true, so the program accepts it.'}),
    card('sentinel','Sentinel loop','Process an unknown number of inputs until a special value signals the end.',
      `INPUT <value>
WHILE <value> <> <sentinel>
   <process value>
   INPUT <value>
ENDWHILE`, 'Read before testing, and read again at the end of every iteration. Choose a sentinel outside the valid data domain and do not add it to totals.',
      `DECLARE Reading : INTEGER
DECLARE Total : INTEGER
Total ← 0
INPUT Reading
WHILE Reading <> -1
   Total ← Total + Reading
   INPUT Reading
ENDWHILE
OUTPUT Total`, '11', {inputs:'7\n4\n-1',walkthrough:'The two readings are added. −1 is examined by the condition but never added; an immediate −1 leaves Total at 0.'}),
  ]),
  group('data','Arrays, records & algorithms','Use indices to organise related values, then search, sort or summarise them.',[
    card('array-1d','1D ARRAY','Store a fixed-length list of values of one type.',
      'DECLARE <name> : ARRAY[<lower>:<upper>] OF <type>\n<name>[<index>] ← <value>',
      'Bounds are inclusive. Use square brackets and integer indices within the declared bounds. Initialise the elements you will read. Use a loop to write a range, not Name[1 TO 3] ← Value.',
      `DECLARE Temps : ARRAY[0:2] OF INTEGER
DECLARE I : INTEGER
FOR I ← 0 TO 2
   INPUT Temps[I]
NEXT I
OUTPUT Temps[0], " / ", Temps[2]`, '5 / 9', {inputs:'5\n7\n9',walkthrough:'0, 1, 2 are valid indices; there is no element at index 3.'}),
    card('array-2d','2D ARRAY & nested FOR','Store a fixed rectangular grid and visit each cell with two loop counters.',
      'DECLARE <name> : ARRAY[<row low>:<row high>, <column low>:<column high>] OF <type>\n<name>[<row index>, <column index>] ← <value>',
      'Keep the row then column in a single pair of brackets. Give each nested FOR its own counter and use the correct range for that dimension.',
      `DECLARE Grid : ARRAY[1:2, 1:3] OF INTEGER
DECLARE Row : INTEGER
DECLARE Col : INTEGER
FOR Row ← 1 TO 2
   FOR Col ← 1 TO 3
      Grid[Row, Col] ← Row * 10 + Col
   NEXT Col
NEXT Row
OUTPUT Grid[2, 3]`, '23', {walkthrough:'The inner loop visits three columns for each of two rows. For row 2, column 3, the value is 2 × 10 + 3.'}),
    card('array-copy','Copy an array','Copy all elements into a separate compatible array.',
      '<destination array> ← <source array>',
      'Use matching shape and element type. Use a loop to copy only selected elements. Match bounds when working in the lab.',
      `DECLARE Current : ARRAY[1:2] OF INTEGER
DECLARE Saved : ARRAY[1:2] OF INTEGER
Current[1] ← 9
Current[2] ← 4
Saved ← Current
Current[1] ← 6
OUTPUT Saved[1]`, '9'),
    card('summarise-array','Total, count, mean, minimum & maximum','Use one traversal to collect running evidence about array data.',
      `FOR <index> ← <lower> TO <upper>
   <update total, count, smallest or largest>
NEXT <index>`,
      'Start sum/count at zero. For a nonempty array, start minimum and maximum with the first element, not zero. Check the denominator before dividing if a collection may be empty.',
      `DECLARE Scores : ARRAY[1:3] OF INTEGER
DECLARE I : INTEGER
DECLARE Total : INTEGER
DECLARE Count : INTEGER
DECLARE Smallest : INTEGER
DECLARE Largest : INTEGER
Scores[1] ← -4
Scores[2] ← -1
Scores[3] ← -7
Total ← 0
Count ← 0
Smallest ← Scores[1]
Largest ← Scores[1]
FOR I ← 1 TO 3
   Total ← Total + Scores[I]
   Count ← Count + 1
   IF Scores[I] < Smallest THEN
      Smallest ← Scores[I]
   ENDIF
   IF Scores[I] > Largest THEN
      Largest ← Scores[I]
   ENDIF
NEXT I
OUTPUT "Total: ", Total, ", mean: ", Total / Count
OUTPUT "Min: ", Smallest, ", max: ", Largest`, 'Total: -12, mean: -4\nMin: -7, max: -1'),
    card('linear-search','Linear search','Inspect elements in order until a target is found or there are no elements left.',
      `WHILE (<index> <= <upper bound>) AND (NOT <found flag>)
   <check element, record match or advance>
ENDWHILE`,
      'Initialise the index and flag. Guard the access with a bounds check; do not rely on a compound Boolean expression to avoid evaluating a bad index. Handle not-found explicitly.',
      `DECLARE Names : ARRAY[1:3] OF STRING
DECLARE Index : INTEGER
DECLARE Target : STRING
DECLARE Found : BOOLEAN
Names[1] ← "Mia"
Names[2] ← "Ari"
Names[3] ← "Kai"
INPUT Target
Index ← 1
Found ← FALSE
WHILE (Index <= 3) AND (NOT Found)
   IF Names[Index] = Target THEN
      Found ← TRUE
   ELSE
      Index ← Index + 1
   ENDIF
ENDWHILE
IF Found THEN
   OUTPUT "At index ", Index
ELSE
   OUTPUT "Not found"
ENDIF`, 'At index 2', {inputs:'Ari',walkthrough:'Mia does not match, so Index becomes 2. Ari matches and the next test stops. An absent name visits all three items and reports Not found.'}),
    card('bubble-sort','Bubble sort','Sort values by repeatedly comparing and swapping neighbours that are out of order.',
      `FOR <last comparison> ← <upper bound - 1> TO <lower bound> STEP -1
   FOR <index> ← <lower bound> TO <last comparison>
      IF <array>[<index>] > <array>[<index + 1>] THEN
         <swap left and right values>
      ENDIF
   NEXT <index>
NEXT <last comparison>`,
      'Compare Index with Index + 1, so the inner loop must stop before the final position. Use a temporary variable. After each upward pass the largest remaining element is in place at the end.',
      `DECLARE Scores : ARRAY[1:3] OF INTEGER
DECLARE LastPair : INTEGER
DECLARE I : INTEGER
DECLARE Temp : INTEGER
Scores[1] ← 8
Scores[2] ← 2
Scores[3] ← 5
FOR LastPair ← 2 TO 1 STEP -1
   FOR I ← 1 TO LastPair
      IF Scores[I] > Scores[I + 1] THEN
         Temp ← Scores[I]
         Scores[I] ← Scores[I + 1]
         Scores[I + 1] ← Temp
      ENDIF
   NEXT I
NEXT LastPair
OUTPUT Scores[1], ", ", Scores[2], ", ", Scores[3]`, '2, 5, 8',
      {walkthrough:'First pass: [8, 2, 5] → [2, 8, 5] → [2, 5, 8]. Second pass checks 2 and 5; no swap is needed.'}),
    card('record','TYPE / ENDTYPE & record fields','Group values of different types (fields) under one name.',
      `TYPE <record type>
   DECLARE <field> : <data type>
ENDTYPE
DECLARE <variable> : <record type>
<variable>.<field> ← <value>`,
      'Define the type before declaring a record of that type. Use dot notation to read and write fields. For an array of records, select the element before the field.',
      `TYPE BookInfo
   DECLARE Title : STRING
   DECLARE Pages : INTEGER
ENDTYPE
DECLARE Books : ARRAY[1:2] OF BookInfo
Books[1].Title ← "Rivers"
Books[1].Pages ← 98
Books[2] ← Books[1]
Books[2].Pages ← 100
OUTPUT Books[2].Title, ": ", Books[2].Pages`, 'Rivers: 100', {walkthrough:'Copying the first record saves both fields to Books[2]; the next line changes only the second record’s page count.'}),
  ]),
  group('routines','Procedures & functions','Break an algorithm into named blocks with a clear interface.',[
    card('procedure','PROCEDURE / CALL','Name a group of statements that performs a task without returning a value.',
      `PROCEDURE <name>(<parameter> : <type>)
   <statement(s)>
ENDPROCEDURE
CALL <name>(<argument>)`,
      'CALL is a complete statement. Match the number, type and order of arguments. Use () when there are no parameters. Declare local variables inside the procedure.',
      `PROCEDURE PrintDivider()
   OUTPUT "----"
ENDPROCEDURE
PROCEDURE PrintTotal(Count : INTEGER)
   CALL PrintDivider()
   OUTPUT "Total: ", Count
ENDPROCEDURE
CALL PrintTotal(4)`, '----\nTotal: 4', {walkthrough:'Count is the parameter in the header. 4 is the argument sent by the caller. PrintDivider takes no arguments.'}),
    card('function','FUNCTION / RETURNS / RETURN','Calculate and supply a value to the expression that called the function.',
      `FUNCTION <name>(<parameter> : <type>) RETURNS <type>
   RETURN <expression>
ENDFUNCTION\n<variable> ← <name>(<argument>)`,
      'Give the return type in the header. Make each path return a compatible value. RETURN stops the function immediately. Use the function in an expression, without CALL.',
      `FUNCTION EntryFee(Age : INTEGER) RETURNS INTEGER
   IF Age < 16 THEN
      RETURN 4
   ELSE
      RETURN 7
   ENDIF
ENDFUNCTION
OUTPUT "Fee: ", EntryFee(15)`, 'Fee: 4'),
    card('passing-parameters','BYVAL & BYREF','Pass a copy for input-only data, or pass a reference when a procedure must change the caller’s variable.',
      `PROCEDURE <name>(BYVAL <input> : <type>, BYREF <destination> : <type>)
   <statement(s)>
ENDPROCEDURE`,
      'By value is the default; expressions can supply BYVAL arguments. For BYREF pass a writable variable of the right type, not a literal or calculated expression. A passing mode applies to following parameters until changed. Function parameters are passed by value.',
      `PROCEDURE AddPoints(BYVAL Earned : INTEGER, BYREF Total : INTEGER)
   Total ← Total + Earned
   Earned ← 0
ENDPROCEDURE
DECLARE NewPoints : INTEGER
DECLARE Score : INTEGER
NewPoints ← 3
Score ← 10
CALL AddPoints(NewPoints, Score)
OUTPUT NewPoints, ", ", Score`, '3, 13',
      {walkthrough:'Changing the local Earned copy does not change NewPoints. Writing to Total updates Score because they refer to the same variable.'}),
    card('scope','Local variables & the routine interface','Keep working values private to the block that owns them.',
      `FUNCTION <name>(<input> : <type>) RETURNS <type>
   DECLARE <temporary> : <type>
   <assign temporary>
   RETURN <expression>
ENDFUNCTION`,
      'Declare a temporary where it is used. Pass data through parameters and return values rather than depending on outer variables. The interface is the header’s parameter list and, for a function, its return type.',
      `FUNCTION SeatsNeeded(Pairs : INTEGER) RETURNS INTEGER
   DECLARE Seats : INTEGER
   Seats ← Pairs * 2
   RETURN Seats
ENDFUNCTION
DECLARE Seats : INTEGER
Seats ← 20
OUTPUT SeatsNeeded(3), "/", Seats`, '6/20', {walkthrough:'The local Seats is 6 inside the function. The main program’s Seats remains 20.'}),
  ]),
  group('built-ins','String & numeric functions','Learn the guide’s common functions. In an exam, use the exact function names, argument types and return types printed in the question.',[
    quick('length','LENGTH','Count the characters in a string, including spaces.', 'LENGTH(Text : STRING) RETURNS INTEGER', 'Pass one STRING. The empty string contains zero characters.', 'LENGTH("A B"), ", ", LENGTH("")','3, 0'),
    quick('right','RIGHT','Extract the final characters of a string.', 'RIGHT(Text : STRING, Count : INTEGER) RETURNS STRING', 'Count is a length, not an index. Keep it between zero and the number of characters.', 'RIGHT("FILE-27", 2)','27'),
    quick('mid','MID','Extract a fixed-length substring starting at a given position.', 'MID(Text : STRING, Start : INTEGER, Count : INTEGER) RETURNS STRING', 'The first character has position 1. The third argument is a count, not the end position. The requested characters must fit inside the string.', 'MID("Q2-9618-AS", 4, 4)','9618'),
    quick('ucase-lcase','UCASE & LCASE','Convert one character to upper or lower case.', 'UCASE(Letter : CHAR) RETURNS CHAR\nLCASE(Letter : CHAR) RETURNS CHAR', 'The 2027–2029 guide uses CHAR for these examples. For whole strings, use only the signature or alternative name the exam provides. A character without the requested case stays unchanged.', 'UCASE(\'d\'), " / ", LCASE(\'R\'), " / ", UCASE(\'7\')','D / r / 7'),
    quick('int','INT','Take the integer part of a real number.', 'INT(Value : REAL) RETURNS INTEGER', 'INT is not rounding to nearest. To take the integer quotient of two integer operands use DIV instead.', 'INT(9.8)','9'),
    card('rand','RAND','Generate a random REAL from 0 up to but not including the supplied limit.',
      'RAND(Limit : INTEGER) RETURNS REAL', 'Supply a positive integer limit. For a die from 1 to 6, use INT(RAND(6)) + 1. Do not assume a particular result on a particular run.',
      `DECLARE Roll : INTEGER
Roll ← INT(RAND(6)) + 1
OUTPUT (Roll >= 1) AND (Roll <= 6)`, 'TRUE', {walkthrough:'The displayed assertion is always TRUE, even though the value of Roll can be different each run.'}),
  ]),
  group('provided','Routines supplied by a question','These additional examples are runnable in the Desk. They are not guaranteed names in every paper; use the insert or question’s definitions if they differ.',[
    quick('left','LEFT','Take the first characters of a string, when the question supplies this routine.', 'LEFT(Text : STRING, Count : INTEGER) RETURNS STRING', 'Count is the number of characters to take from the beginning. Check the supplied bounds.', 'LEFT("ROOM-12", 4)','ROOM'),
    card('number-text','IS_NUM, STR_TO_NUM & NUM_TO_STR','Validate numeric text before converting it and convert a number to text when building a message.',
      'IS_NUM(Text : STRING) RETURNS BOOLEAN\nSTR_TO_NUM(Text : STRING) RETURNS REAL\nNUM_TO_STR(Value : REAL) RETURNS STRING',
      'Treat these signatures as supplied for this example. IS_NUM is a test, not a conversion, and a numeric string can still be outside the required range. Do not convert invalid text.',
      `DECLARE Entry : STRING
DECLARE Price : REAL
INPUT Entry
IF IS_NUM(Entry) THEN
   Price ← STR_TO_NUM(Entry)
   OUTPUT "Price: " & NUM_TO_STR(Price)
ELSE
   OUTPUT "Enter a number"
ENDIF`, 'Price: 8.5', {inputs:'8.50',walkthrough:'The conversion loses formatting such as the final zero. Use a specific formatting routine only if its behaviour is defined.'}),
    quick('ascii','ASC & CHR','Convert between an ASCII character and its character code.', 'ASC(Letter : CHAR) RETURNS INTEGER\nCHR(Code : INTEGER) RETURNS CHAR', 'These examples assume ASCII (0 to 127). Use the encoding given in the question.', 'ASC(\'A\'), ", ", CHR(66)','65, B'),
    quick('text-case','TO_UPPER & TO_LOWER','Apply a case conversion across a whole STRING where the supplied routine supports it.', 'TO_UPPER(Text : STRING) RETURNS STRING\nTO_LOWER(Text : STRING) RETURNS STRING', 'These are lab alternatives, not replacements to assume in a paper. Read whether the question accepts STRING or CHAR.', 'TO_UPPER("Desk"), " / ", TO_LOWER("AS")','DESK / as'),
    card('dates','SETDATE, DAY, MONTH, YEAR & DAYINDEX','Build a date or extract one of its components when the question defines the operation.',
      'SETDATE(DayNo : INTEGER, MonthNo : INTEGER, YearNo : INTEGER) RETURNS DATE\nDAY(DateValue : DATE) RETURNS INTEGER\nMONTH(DateValue : DATE) RETURNS INTEGER\nYEAR(DateValue : DATE) RETURNS INTEGER\nDAYINDEX(DateValue : DATE) RETURNS INTEGER',
      'SETDATE accepts three integers in day, month, year order in the lab. DATE is a date, not text. In this example DAYINDEX uses Sunday = 1 and Saturday = 7; check the definition in the paper.',
      `DECLARE Visit : DATE
Visit ← SETDATE(10, 5, 2027)
OUTPUT DAY(Visit), "/", MONTH(Visit), "/", YEAR(Visit)
OUTPUT DAYINDEX(Visit)`, '10/5/2027\n2', {walkthrough:'10 May 2027 is a Monday. DAYINDEX uses the supplied numbering rather than the date’s day of the month.'}),
    card('today','TODAY & NOW (lab conventions)','Get the current date in the lab, or use the corresponding function defined in your question.',
      'TODAY() RETURNS DATE\nNOW() RETURNS DATE', 'These are the lab’s names; the lab does not return a time of day. A question can define its own name or meaning. Use a known date literal for reproducible hand traces.',
      `DECLARE CurrentDate : DATE
CurrentDate ← TODAY()
OUTPUT CurrentDate = NOW()`, 'TRUE', {walkthrough:'Both calls return the same date for one lab run, so the comparison is TRUE without having to know today’s date.'}),
  ]),
  group('files','Sequential text files','A text file stores lines beyond one execution. The browser lab uses virtual files; examples do not touch real files.',[
    card('read-line','OPENFILE / READFILE / CLOSEFILE','Read the next text line from a file into a STRING.',
      `OPENFILE <filename> FOR READ
READFILE <filename>, <string variable>
CLOSEFILE <filename>`,
      'Use a quoted filename or a variable holding it. Open the file before using it, read only in READ mode and close when finished. Check EOF before reading when the number of lines is unknown.',
      `DECLARE LineText : STRING
OPENFILE "names.txt" FOR READ
READFILE "names.txt", LineText
CLOSEFILE "names.txt"
OUTPUT LineText`, 'Mia', {files:{'names.txt':'Mia\nAri\n'},walkthrough:'READFILE reads the first line, not the whole file. A second READFILE before closing would read Ari.'}),
    card('eof','EOF & read all lines','Loop over every line without reading past the end of the file.',
      `OPENFILE <filename> FOR READ
WHILE NOT EOF(<filename>)
   READFILE <filename>, <string variable>
   <process the line>
ENDWHILE
CLOSEFILE <filename>`, 'EOF returns TRUE when no lines remain, including for an empty file. A blank line is still a line. Each READFILE advances the reading position.',
      `DECLARE RowText : STRING
DECLARE Count : INTEGER
Count ← 0
OPENFILE "survey.txt" FOR READ
WHILE NOT EOF("survey.txt")
   READFILE "survey.txt", RowText
   IF RowText <> "" THEN
      Count ← Count + 1
   ENDIF
ENDWHILE
CLOSEFILE "survey.txt"
OUTPUT Count`, '2', {files:{'survey.txt':'Yes\n\nNo\n'},walkthrough:'All three lines are read; only the two nonempty lines are counted.'}),
    card('write-file','WRITEFILE in WRITE mode','Create a new text output file or replace an existing file.',
      `OPENFILE <filename> FOR WRITE
WRITEFILE <filename>, <string expression>
CLOSEFILE <filename>`,
      'Opening in WRITE mode discards old contents. WRITEFILE adds one line. To keep the original contents, use APPEND instead.',
      `OPENFILE "summary.txt" FOR WRITE
WRITEFILE "summary.txt", "Complete"
CLOSEFILE "summary.txt"`, '', {files:{'summary.txt':'Old data\n'},written:{'summary.txt':'Complete\n'}}),
    card('append-file','WRITEFILE in APPEND mode','Add lines at the end of a text file without replacing old lines.',
      `OPENFILE <filename> FOR APPEND
WRITEFILE <filename>, <string expression>
CLOSEFILE <filename>`,
      'Use APPEND only on the destination. A file should be open in one mode at a time. Close it before opening the same file again in another mode.',
      `DECLARE NoteText : STRING
INPUT NoteText
OPENFILE "notes.txt" FOR APPEND
WRITEFILE "notes.txt", NoteText
CLOSEFILE "notes.txt"`, '', {inputs:'Paper 2',files:{'notes.txt':'Paper 1\n'},written:{'notes.txt':'Paper 1\nPaper 2\n'}}),
  ]),
  group('patterns','Putting it together','Turn a design into statements, trace by hand and test the boundary as well as a typical case.',[
    card('input-process-output','Sequence, design & tracing','Translate input → process → output in that order, whether the design is written in words, a flowchart or a structure chart.',
      `<declare named values and types>
<input the data>
<calculate or call the required routine>
<output the result>`,
      'Write a short identifier table before coding. Trace by tracking only changes to each variable and the output in order. Show exactly which values cross a routine’s interface.',
      `DECLARE TotalMins : INTEGER
DECLARE Hours : INTEGER
DECLARE Mins : INTEGER
INPUT TotalMins
Hours ← TotalMins DIV 60
Mins ← TotalMins MOD 60
OUTPUT Hours, " h ", Mins, " min"`, '1 h 15 min',
      {inputs:'75',walkthrough:'Identifier table: TotalMins is the input, Hours the quotient, Mins the remainder; all are INTEGER. Trace: after input TotalMins=75; next Hours=1; next Mins=15; then output.'}),
    card('validation','Validation & boundary tests','Check whether entered data is acceptable and try tests that reveal off-by-one errors.',
      `REPEAT
   INPUT <value>
UNTIL (<value> >= <low>) AND (<value> <= <high>)`,
      'Validation checks plausibility, not that the data is correct. Test normal values, both bounds, just beyond each bound and a wrong type if the algorithm accepts text.',
      `DECLARE Mark : INTEGER
REPEAT
   INPUT Mark
UNTIL (Mark >= 0) AND (Mark <= 75)
OUTPUT "Accepted: ", Mark`, 'Accepted: 75',
      {inputs:'76\n-1\n75',walkthrough:'76 and −1 are rejected. 75 is accepted. Try 0 and 40 separately. This example assumes typed INTEGER input; checking raw text would need a separate type check.'}),
  ]),
];
