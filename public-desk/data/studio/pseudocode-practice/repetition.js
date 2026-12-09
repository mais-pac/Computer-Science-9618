'use strict';
const { q, c } = require('./exercise');
module.exports = [
  q('for-sequence','E','List the roll numbers','Inclusive FOR bounds',
    'Read a number N (0–20). Use FOR to output each integer from 1 through N, one per line. Output nothing when N is zero.',
    'Start at 1 and stop at N. Check the first and last outputs with a very small N.',
    `DECLARE N, I : INTEGER
INPUT N
[[
FOR I ← 1 TO N
   OUTPUT I
NEXT I
]]`,[c(1,1),c(4,[1,2,3,4]),c(0,'')]),
  q('reverse-step','E','Countdown by threes','Negative STEP',
    'Read a starting integer from 0 to 15. Output it and each number obtained by subtracting 3 until the next value would be below 0. Output each value on its own line.',
    'Use `STEP -3` in your `FOR` loop. Do not force a final zero if you never reach it.',
    `DECLARE StartValue, I : INTEGER
INPUT StartValue
[[
FOR I ← StartValue TO 0 STEP -3
   OUTPUT I
NEXT I
]]`,[c(8,[8,5,2]),c(9,[9,6,3,0]),c(0,0),c(2,2)]),
  q('readings-total','E','Add daily readings','Running total from a known number of inputs',
    'Read N (0–10), followed by N integers. Output their sum (0 if there are none).',
    'Initialise the total before the loop. Read exactly one value per iteration.',
    `DECLARE N, I, Reading, Total : INTEGER
INPUT N
[[
Total ← 0
FOR I ← 1 TO N
   INPUT Reading
   Total ← Total + Reading
NEXT I
]]
OUTPUT Total`,[c([4,7,-4,4,1],8),c([1,-5],-5),c(0,0)]),
  q('factorial','E','Compute a factorial','Multiplicative accumulator',
    'Read N (0–10). Output N factorial, the product of 1 through N. By definition 0 factorial is 1.',
    'Start a product at 1, not zero. The loop doing nothing for N = 0 should give the right answer.',
    `DECLARE N, I, Product : INTEGER
INPUT N
[[
Product ← 1
FOR I ← 1 TO N
   Product ← Product * I
NEXT I
]]
OUTPUT Product`,[c(0,1),c(1,1),c(5,120),c(8,40320)]),
  q('count-over','E','Count results over a target','Conditional counting in a loop',
    'Read a target integer, then N (0–10), then N integer results. Output the number of results strictly greater than the target. Results equal to the target do not count.',
    'An increment changes the count by 1. Do not add the value of the result to the count.',
    `DECLARE Target, N, I, Result, Count : INTEGER
INPUT Target
INPUT N
[[
Count ← 0
FOR I ← 1 TO N
   INPUT Result
   IF Result > Target THEN
      Count ← Count + 1
   ENDIF
NEXT I
]]
OUTPUT Count`,[c([5,4,5,7,5,-10],1),c([-3,3,-2,0,1],3),c([10,0],0)]),
  q('running-minimum','M','Find the smallest reading','Initialise with the first value',
    'Read N (1–20), followed by N signed integer readings. Output the smallest reading. Use no array.',
    'Read the first value into the minimum. Loop for only the remaining N - 1 values. An arbitrary initial zero fails for all-positive data.',
    `DECLARE N, I, Reading, Minimum : INTEGER
INPUT N
[[
INPUT Minimum
FOR I ← 2 TO N
   INPUT Reading
   IF Reading < Minimum THEN
      Minimum ← Reading
   ENDIF
NEXT I
]]
OUTPUT Minimum`,[c([4,52,30,61,50],30),c([2,-7,-9],-9),c([1,500],500)]),
  q('multiplication-grid','M','Generate a multiplication grid','Nested FOR loops and row construction',
    'Read a row count R and column count C, each 1–6. Output R rows. In row i, output i × 1 through i × C separated by commas with no spaces or trailing comma. Example: R=2, C=3 gives `1,2,3` then `2,4,6`.',
    'Reset a string for each new row. Add a comma before all but the first value. `NUM_TO_STR` converts each product to text.',
    `DECLARE Rows, Columns, R, C : INTEGER
DECLARE Line : STRING
INPUT Rows
INPUT Columns
[[
FOR R ← 1 TO Rows
   Line ← ""
   FOR C ← 1 TO Columns
      IF C > 1 THEN
         Line ← Line & ","
      ENDIF
      Line ← Line & NUM_TO_STR(R * C)
   NEXT C
   OUTPUT Line
NEXT R
]]`,[c([2,3],['1,2,3','2,4,6']),c([1,1],1),c([3,1],[1,2,3]),c([1,4],'1,2,3,4')]),
  q('digit-sum','M','Sum the digits of an integer','WHILE reduces the input with DIV',
    'Read an integer from 0 to 999999. Output the sum of its decimal digits, without converting it to a string.',
    'Take the last digit with `MOD 10`, then discard it using `DIV 10`. Finish once no digits remain.',
    `DECLARE N, Total : INTEGER
INPUT N
[[
Total ← 0
WHILE N > 0 DO
   Total ← Total + N MOD 10
   N ← N DIV 10
ENDWHILE
]]
OUTPUT Total`,[c(2039,14),c(0,0),c(808080,24),c(7,7)]),
  q('count-vowels','M','Count vowels in a label','Walk a string from index 1 to LENGTH',
    'Read one non-empty label. Count the English vowels A, E, I, O and U, treating uppercase and lowercase as equal. Output the count. Ignore all other characters.',
    'Normalise case once, then use `MID(Label, I, 1)` in the loop.',
    `DECLARE Label, Letter : STRING
DECLARE I, Count : INTEGER
INPUT Label
[[
Label ← TO_UPPER(Label)
Count ← 0
FOR I ← 1 TO LENGTH(Label)
   Letter ← MID(Label, I, 1)
   CASE OF Letter
      "A": Count ← Count + 1
      "E": Count ← Count + 1
      "I": Count ← Count + 1
      "O": Count ← Count + 1
      "U": Count ← Count + 1
   ENDCASE
NEXT I
]]
OUTPUT Count`,[c('AeIOu',5),c('Rhythm 7',0),c('One more!',4)]),
  q('grow-capacity','M','Double storage until it fits','WHILE with zero possible iterations',
    'Read integer Required capacity (0–10000). Begin with capacity 1 and double it until it is at least Required. Output the final capacity, then the number of doublings, on separate lines.',
    'Test the condition before doubling. If 1 already suffices, the loop runs zero times.',
    `DECLARE Required, Capacity, Doublings : INTEGER
INPUT Required
[[
Capacity ← 1
Doublings ← 0
WHILE Capacity < Required DO
   Capacity ← Capacity * 2
   Doublings ← Doublings + 1
ENDWHILE
]]
OUTPUT Capacity
OUTPUT Doublings`,[c(0,[1,0]),c(1,[1,0]),c(8,[8,3]),c(9,[16,4])]),
  q('first-pair','M','First equal neighbouring pair','Retain previous value and first match',
    'Read N (1–20), then N integers. Output the 1-based position of the first element of the earliest adjacent equal pair, or 0 if no such pair exists. Read all N values, even if you find a pair early. Do not use an array.',
    'Keep the previous value. If the two agree at current position I, the answer is I - 1. Save only the first match.',
    `DECLARE N, I, Previous, Reading, Found : INTEGER
INPUT N
[[
INPUT Previous
Found ← 0
FOR I ← 2 TO N
   INPUT Reading
   IF Found = 0 AND Reading = Previous THEN
      Found ← I - 1
   ENDIF
   Previous ← Reading
NEXT I
]]
OUTPUT Found`,[c([5,3,8,8,1,1],2),c([1,7],0),c([4,-2,-2,-2,3],1),c([4,1,2,3,4],0)]),
  q('euclid','H','Greatest common divisor','Reduce two values without losing the old one',
    'Read non-negative integers A and B, not both zero. Output their greatest common divisor. Use the Euclidean algorithm based on remainders and handle zero as either input.',
    'While B is non-zero, save A MOD B, move B into A and the saved remainder into B. A is the result when B reaches zero.',
    `DECLARE A, B, Remainder : INTEGER
INPUT A
INPUT B
[[
WHILE B <> 0 DO
   Remainder ← A MOD B
   A ← B
   B ← Remainder
ENDWHILE
]]
OUTPUT A`,[c([48,18],6),c([18,48],6),c([0,9],9),c([14,0],14),c([7,13],1)]),
  q('prime-test','H','Test for a prime','Bound the search and stop on a factor',
    'Read N (0–1000000). Output PRIME if N is prime, otherwise COMPOSITE if N is at least 2 or NEITHER if N is 0 or 1. Search for factors only while Divisor × Divisor is at most N and no factor has been found.',
    'If a factor pair exists, one of its factors is at most the square root. Include equality for perfect squares.',
    `DECLARE N, Divisor : INTEGER
DECLARE Prime : BOOLEAN
INPUT N
[[
IF N < 2 THEN
   OUTPUT "NEITHER"
ELSE
   Prime ← TRUE
   Divisor ← 2
   WHILE Prime AND Divisor * Divisor <= N DO
      IF N MOD Divisor = 0 THEN
         Prime ← FALSE
      ENDIF
      Divisor ← Divisor + 1
   ENDWHILE
   IF Prime THEN
      OUTPUT "PRIME"
   ELSE
      OUTPUT "COMPOSITE"
   ENDIF
ENDIF
]]`,[c(0,'NEITHER'),c(1,'NEITHER'),c(2,'PRIME'),c(49,'COMPOSITE'),c(97,'PRIME'),c(999983,'PRIME')]),
  q('run-length','H','Run-length encode a label','State changes and flushing the final run',
    'Read a non-empty string of uppercase letters. Compress consecutive equal letters by outputting the letter followed by its run length. Join the runs with no separator. For example, `AAABCAAA` becomes `A3B1C1A3`.',
    'Keep the current letter and its count. Add the completed run when the letter changes, then add the final run once after the loop.',
    `DECLARE Label, CurrentLetter, Letter, Encoded : STRING
DECLARE I, Count : INTEGER
INPUT Label
[[
Encoded ← ""
CurrentLetter ← LEFT(Label, 1)
Count ← 1
FOR I ← 2 TO LENGTH(Label)
   Letter ← MID(Label, I, 1)
   IF Letter = CurrentLetter THEN
      Count ← Count + 1
   ELSE
      Encoded ← Encoded & CurrentLetter & NUM_TO_STR(Count)
      CurrentLetter ← Letter
      Count ← 1
   ENDIF
NEXT I
OUTPUT Encoded & CurrentLetter & NUM_TO_STR(Count)
]]`,[c('AAABCAAA','A3B1C1A3'),c('Q','Q1'),c('ABC','A1B1C1'),c('ZZZZZZZZZZZ','Z11')])
];
