'use strict';
const { q, c } = require('./exercise');
module.exports = [
  q('sentinel-count','E','Count completed entries','Priming read and sentinel exclusion',
    'Read non-negative integers until -1. Output the number of values entered before -1. An immediate -1 means there were no entries.',
    'Read once before the loop so you can test the first value. Read again at the end of the loop so it can terminate.',
    `DECLARE Entry, Count : INTEGER
[[
Count ← 0
INPUT Entry
WHILE Entry <> -1 DO
   Count ← Count + 1
   INPUT Entry
ENDWHILE
]]
OUTPUT Count`,[c(-1,0),c([0,-1],1),c([12,7,0,-1],3)]),
  q('stop-word','E','Read until DONE','Case-sensitive text sentinel',
    'Read words until the exact word DONE (uppercase). Output each earlier word unchanged, one per line. Do not output DONE. The lowercase word done is a normal entry.',
    'Choose a `STRING` variable and compare it with `"DONE"` before outputting it.',
    `DECLARE Word : STRING
INPUT Word
[[
WHILE Word <> "DONE" DO
   OUTPUT Word
   INPUT Word
ENDWHILE
]]`,[c('DONE',''),c(['one','two','DONE'],['one','two']),c(['done','DONE'],'done')]),
  q('validate-percent','E','Accept only a valid percentage','REPEAT UNTIL with an inclusive range',
    'Read integer percentages until the first value from 0 to 100 inclusive. Output INVALID on its own line for each rejected integer, then output the accepted value. Inputs always end with a valid percentage.',
    'Use `OR` for the invalid check, but `AND` for the valid exit test.',
    `DECLARE Mark : INTEGER
[[
REPEAT
   INPUT Mark
   IF Mark < 0 OR Mark > 100 THEN
      OUTPUT "INVALID"
   ENDIF
UNTIL Mark >= 0 AND Mark <= 100
]]
OUTPUT Mark`,[c(0,0),c(100,100),c([-1,101,42],['INVALID','INVALID',42])]),
  q('donation-total','E','Tally donations until zero','Accumulate before the stop value',
    'Read positive integer donations in cents until the first zero, which indicates stop. Output the sum of the donations. An immediate zero gives 0.',
    'Do not ask for another number after the sentinel. Use the sum before the current input is replaced.',
    `DECLARE Donation, Total : INTEGER
[[
Total ← 0
INPUT Donation
WHILE Donation <> 0 DO
   Total ← Total + Donation
   INPUT Donation
ENDWHILE
]]
OUTPUT Total`,[c(0,0),c([25,40,5,0],70),c([100,0],100)]),
  q('retry-letter','E','Read a yes/no choice','Normalise before validating',
    'Read choices one line at a time until the user enters Y or N (either case). Output the accepted letter in uppercase. Do not print rejected choices or other messages.',
    'Apply `TO_UPPER` after each input and use `UNTIL Choice = "Y" OR Choice = "N"`.',
    `DECLARE Choice : STRING
[[
REPEAT
   INPUT Choice
   Choice ← TO_UPPER(Choice)
UNTIL Choice = "Y" OR Choice = "N"
]]
OUTPUT Choice`,[c('Y','Y'),c(['yes','?','n'],'N'),c(['no','y'],'Y')]),
  q('guarded-average','M','Average a batch of readings','Sentinel, count and empty-case guard',
    'Read non-negative integer readings until -1. For a non-empty batch output the arithmetic mean without rounding. For an empty batch output NO DATA.',
    'Track sum and count separately. Decide whether division is safe after the loop.',
    `DECLARE Reading, Count, Total : INTEGER
[[
Count ← 0
Total ← 0
INPUT Reading
WHILE Reading <> -1 DO
   Total ← Total + Reading
   Count ← Count + 1
   INPUT Reading
ENDWHILE
IF Count = 0 THEN
   OUTPUT "NO DATA"
ELSE
   OUTPUT Total / Count
ENDIF
]]`,[c(-1,'NO DATA'),c([4,5,-1],4.5),c([0,-1],0),c([12,6,9,-1],9)]),
  q('skip-invalid','M','Separate good and invalid readings','A sentinel is neither accepted nor rejected',
    'Read integers until -999. Valid readings are from -20 through 50. Output the total of valid readings, then the number of invalid non-sentinel readings, on separate lines.',
    'Stop before validating -999. Put the invalid count in the `ELSE` branch of the range test.',
    `DECLARE Reading, Total, Rejected : INTEGER
[[
Total ← 0
Rejected ← 0
INPUT Reading
WHILE Reading <> -999 DO
   IF Reading >= -20 AND Reading <= 50 THEN
      Total ← Total + Reading
   ELSE
      Rejected ← Rejected + 1
   ENDIF
   INPUT Reading
ENDWHILE
]]
OUTPUT Total
OUTPUT Rejected`,[c(-999,[0,0]),c([-20,50,51,-21,0,-999],[30,2]),c([61,62,-999],[0,2])]),
  q('best-attempt','M','Maximum of a signed stream','Empty state and a correct initial maximum',
    'Read integer scores from -100 to 100 until 999. Output the greatest score, or EMPTY if the first value is 999. Negative scores are allowed.',
    'If the first value is data, initialise the maximum to it. Never initialise a general maximum to zero.',
    `DECLARE Score, Highest : INTEGER
INPUT Score
[[
IF Score = 999 THEN
   OUTPUT "EMPTY"
ELSE
   Highest ← Score
   WHILE Score <> 999 DO
      IF Score > Highest THEN
         Highest ← Score
      ENDIF
      INPUT Score
   ENDWHILE
   OUTPUT Highest
ENDIF
]]`,[c(999,'EMPTY'),c([-17,-5,-12,999],-5),c([0,999],0),c([50,50,2,999],50)]),
  q('quiz-tries','M','Limit attempts at a quiz answer','Two stopping conditions',
    'Read integer guesses for the answer 42. Stop at the first correct answer or after three guesses. Output CORRECT or LOCKED on the first line and the number of guesses read on the second line. The input supplies enough guesses; never read a fourth.',
    'A `REPEAT` loop reads at least one guess. Use `OR` for the exit condition and check correctness before declaring LOCKED.',
    `DECLARE Guess, Tries : INTEGER
[[
Tries ← 0
REPEAT
   INPUT Guess
   Tries ← Tries + 1
UNTIL Guess = 42 OR Tries = 3
IF Guess = 42 THEN
   OUTPUT "CORRECT"
ELSE
   OUTPUT "LOCKED"
ENDIF
OUTPUT Tries
]]`,[c(42,['CORRECT',1]),c([18,42],['CORRECT',2]),c([1,2,42],['CORRECT',3]),c([1,2,3,42],['LOCKED',3])]),
  q('retry-code-format','M','Validate a labelled code','Length before substring access',
    'Read strings until one is exactly four characters long, begins with uppercase X, and ends in three decimal digits. Output the first valid code unchanged. Inputs are non-empty. Do not output rejected entries.',
    'Check length before accessing characters. Do not rely on a general numeric check to reject decimal points or plus signs. Compare each suffix character with `"0"` and `"9"`.',
    `DECLARE CodeText, Digit : STRING
DECLARE Valid : BOOLEAN
DECLARE I : INTEGER
[[
REPEAT
   INPUT CodeText
   Valid ← FALSE
   IF LENGTH(CodeText) = 4 THEN
      Valid ← LEFT(CodeText, 1) = "X"
      FOR I ← 2 TO 4
         Digit ← MID(CodeText, I, 1)
         IF Digit < "0" OR Digit > "9" THEN
            Valid ← FALSE
         ENDIF
      NEXT I
   ENDIF
UNTIL Valid
]]
OUTPUT CodeText`,[c('X001','X001'),c(['X','X1.2','x123','XY99','X999'],'X999'),c(['X+02','X1234','X000'],'X000')]),
  q('budget-stops','M','Stop on a limit or a sentinel','While condition with independent exits',
    'Read a positive budget in cents, followed by positive donations or a sentinel 0. Stop when the sum first reaches or exceeds the budget, or when a 0 is read. Output the sum and the number of donations included on separate lines. Do not read another donation after reaching the budget.',
    'A donation that crosses the limit still counts. Use an end flag for the sentinel and a separate sum check.',
    `DECLARE Budget, Donation, Total, Count : INTEGER
DECLARE Ended : BOOLEAN
INPUT Budget
[[
Total ← 0
Count ← 0
Ended ← FALSE
WHILE Total < Budget AND NOT Ended DO
   INPUT Donation
   IF Donation = 0 THEN
      Ended ← TRUE
   ELSE
      Total ← Total + Donation
      Count ← Count + 1
   ENDIF
ENDWHILE
]]
OUTPUT Total
OUTPUT Count`,[c([100,0],[0,0]),c([100,50,40,0],[90,2]),c([100,51,49],[100,2]),c([100,80,40],[120,2])]),
  q('longest-streak','H','Longest consecutive success streak','Reset a running count without losing the best',
    'Read a stream of integers: 1 means success, 0 means unsuccessful and -1 ends the stream. Output the length of the longest uninterrupted run of successes. Output 0 if no success occurs.',
    'Reset the current length at an unsuccessful result. Update the best after each success so a run at the end is not missed.',
    `DECLARE Status, CurrentRun, Best : INTEGER
[[
CurrentRun ← 0
Best ← 0
INPUT Status
WHILE Status <> -1 DO
   IF Status = 1 THEN
      CurrentRun ← CurrentRun + 1
      IF CurrentRun > Best THEN
         Best ← CurrentRun
      ENDIF
   ELSE
      CurrentRun ← 0
   ENDIF
   INPUT Status
ENDWHILE
]]
OUTPUT Best`,[c(-1,0),c([0,0,-1],0),c([1,1,0,1,1,1,-1],3),c([1,1,1,0,1,-1],3)]),
  q('safe-running-balance','H','Validate a stream of transactions','Running balance, overdraft and inclusive limits',
    'Read a starting balance from 0 to 500. Read signed integer transactions until 0; positives deposit and negatives withdraw. Apply a transaction only if the resulting balance remains from 0 to 500 inclusive. Output final balance, accepted count and rejected count on separate lines.',
    'Compute a candidate balance first. Do not change the running balance when the candidate is rejected.',
    `DECLARE Balance, Change, Candidate, Accepted, Rejected : INTEGER
INPUT Balance
[[
Accepted ← 0
Rejected ← 0
INPUT Change
WHILE Change <> 0 DO
   Candidate ← Balance + Change
   IF Candidate >= 0 AND Candidate <= 500 THEN
      Balance ← Candidate
      Accepted ← Accepted + 1
   ELSE
      Rejected ← Rejected + 1
   ENDIF
   INPUT Change
ENDWHILE
]]
OUTPUT Balance
OUTPUT Accepted
OUTPUT Rejected`,[c([100,0],[100,0,0]),c([100,-101,400,1,-500,-1,0],[0,2,3]),c([1,-1,500,-499,0],[1,3,0])]),
  q('survey-batches','H','Summarise several survey batches','Nested sentinel loops and empty batches',
    'Read the number B of survey batches (0–6). Each batch consists of signed votes -1 or 1 ending with a 0. For each batch output `positive,negative` (two counts with a comma and no spaces). After all batches output the 1-based index of the batch with the most positive votes. On ties choose the first; output 0 if B is 0.',
    'Reset counts within the outer loop. Start the best positive count at -1 so even the first empty batch can win.',
    `DECLARE B, I, Vote, Positives, Negatives, BestCount, BestBatch : INTEGER
INPUT B
[[
BestCount ← -1
BestBatch ← 0
FOR I ← 1 TO B
   Positives ← 0
   Negatives ← 0
   INPUT Vote
   WHILE Vote <> 0 DO
      IF Vote = 1 THEN
         Positives ← Positives + 1
      ELSE
         Negatives ← Negatives + 1
      ENDIF
      INPUT Vote
   ENDWHILE
   OUTPUT Positives, ",", Negatives
   IF Positives > BestCount THEN
      BestCount ← Positives
      BestBatch ← I
   ENDIF
NEXT I
OUTPUT BestBatch
]]`,[c(0,0),c([2,0,0],['0,0','0,0',1]),c([3,1,-1,0,1,1,0,-1,1,1,0],['1,1','2,0','2,1',2])])
];
