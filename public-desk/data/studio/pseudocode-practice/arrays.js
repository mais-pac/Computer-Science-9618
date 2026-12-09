'use strict';
const { q, c } = require('./exercise');
module.exports = [
  q('array-position','E','Look up a seat by index','Array bounds are part of its declaration',
    'Read four integer seat IDs into an array indexed from 0 to 3, then one valid index. Output the ID at that index.',
    'The input order fills index 0 first. `Seats[Index]` gets a single value.',
    `DECLARE Seats : ARRAY[0:3] OF INTEGER
DECLARE I, Index : INTEGER
FOR I ← 0 TO 3
   INPUT Seats[I]
NEXT I
INPUT Index
[[
OUTPUT Seats[Index]
]]`,[c([31,42,58,62,0],31),c([31,42,58,62,3],62),c([-19,17,0,61,2],0)]),
  q('array-reverse','E','Output a shelf in reverse','Read forwards, traverse backwards',
    'Read five shelf labels into an array, then output them in reverse input order, one label per line. Do not change the array.',
    'Store the inputs in order. A `FOR` loop with `STEP -1` can walk the same positions backwards.',
    `DECLARE Shelf : ARRAY[1:5] OF STRING
DECLARE I : INTEGER
FOR I ← 1 TO 5
   INPUT Shelf[I]
NEXT I
[[
FOR I ← 5 TO 1 STEP -1
   OUTPUT Shelf[I]
NEXT I
]]`,[c(['A','B','C','D','E'],['E','D','C','B','A']),c(['left','lower shelf','x','x','right'],['right','x','x','lower shelf','left']),c(['a','b','a','c','a'],['a','c','a','b','a'])]),
  q('set-flags','E','Initialise reserved seats','Initialise and update an array of BOOLEAN',
    'There are four seats indexed 1–4. Read two valid seat numbers to reserve; they may be the same. Initialise all seats to FALSE, set the requested seats to TRUE, and output the four Boolean flags in index order, one per line.',
    'Use a loop for the default flags. Update exactly the two indicated positions before outputting.',
    `DECLARE Reserved : ARRAY[1:4] OF BOOLEAN
DECLARE First, Second, I : INTEGER
INPUT First
INPUT Second
[[
FOR I ← 1 TO 4
   Reserved[I] ← FALSE
NEXT I
Reserved[First] ← TRUE
Reserved[Second] ← TRUE
]]
FOR I ← 1 TO 4
   OUTPUT Reserved[I]
NEXT I`,[c([1,4],['TRUE','FALSE','FALSE','TRUE']),c([2,2],['FALSE','TRUE','FALSE','FALSE']),c([3,1],['TRUE','FALSE','TRUE','FALSE'])]),
  q('matrix-cell','E','Pick a grid cell','Row and column indices of a 2D array',
    'Read six integers into a two-row, three-column grid, filling the first row left to right before the second. Then read a valid row (1–2) and column (1–3). Output the chosen value.',
    'Keep the row as the first index and the column as the second. Row 2, column 1 holds the fourth input.',
    `DECLARE Grid : ARRAY[1:2,1:3] OF INTEGER
DECLARE R, C : INTEGER
FOR R ← 1 TO 2
   FOR C ← 1 TO 3
      INPUT Grid[R,C]
   NEXT C
NEXT R
INPUT R
INPUT C
[[
OUTPUT Grid[R,C]
]]`,[c([1,2,3,4,5,6,2,1],4),c([11,12,13,21,22,23,1,3],13),c([0,0,0,0,0,-8,2,3],-8)]),
  q('first-maximum','E','Find the index of the first maximum','Use an index rather than copying the value',
    'Read five integer scores into an array with indices 1 to 5. Output the index of the largest score. If there is a tie, output the lowest qualifying index.',
    'Keep the current best index. Update it only when the value at the new index is strictly greater.',
    `DECLARE Scores : ARRAY[1:5] OF INTEGER
DECLARE I, Best : INTEGER
FOR I ← 1 TO 5
   INPUT Scores[I]
NEXT I
[[
Best ← 1
FOR I ← 2 TO 5
   IF Scores[I] > Scores[Best] THEN
      Best ← I
   ENDIF
NEXT I
]]
OUTPUT Best`,[c([-2,-9,-4,-8,-2],1),c([2,9,3,9,1],2),c([1,2,3,4,5],5)]),
  q('find-first-index','M','Find the first matching label','Linear search with a found flag',
    'Read five labels and then a target label. Output the 1-based index of the first exact match, or 0 if not present. Do not examine more elements once a match is found.',
    'Use a `WHILE` loop bounded by the last index and whether the result is still 0. Access the array inside the loop, after testing the index.',
    `DECLARE Labels : ARRAY[1:5] OF STRING
DECLARE Target : STRING
DECLARE I, Found : INTEGER
FOR I ← 1 TO 5
   INPUT Labels[I]
NEXT I
INPUT Target
[[
I ← 1
Found ← 0
WHILE I <= 5 AND Found = 0 DO
   IF Labels[I] = Target THEN
      Found ← I
   ENDIF
   I ← I + 1
ENDWHILE
]]
OUTPUT Found`,[c(['A','B','A','C','D','A'],1),c(['z','x','y','u','v','v'],5),c(['A','B','C','D','E','a'],0)]),
  q('compact-array','M','Copy passing scores into a new array','Separate read and write positions',
    'Read five integer scores, then a pass threshold. Store scores at or above the threshold in a second array, contiguously and in input order. Output the size of the second array’s used portion, then each stored score on its own line.',
    'The output index advances only for accepted scores. A score of zero can be valid.',
    `DECLARE Scores, Kept : ARRAY[1:5] OF INTEGER
DECLARE I, Used, Threshold : INTEGER
FOR I ← 1 TO 5
   INPUT Scores[I]
NEXT I
INPUT Threshold
[[
Used ← 0
FOR I ← 1 TO 5
   IF Scores[I] >= Threshold THEN
      Used ← Used + 1
      Kept[Used] ← Scores[I]
   ENDIF
NEXT I
]]
OUTPUT Used
FOR I ← 1 TO Used
   OUTPUT Kept[I]
NEXT I`,[c([5,22,9,20,3,20],[2,22,20]),c([1,2,3,4,5,6],0),c([0,2,0,7,1,0],[5,0,2,0,7,1])]),
  q('array-delete','M','Delete a list entry in place','Shift left without overwriting unread data',
    'Read five integer IDs into an array and then a valid index (1–5) to remove. Shift later entries one slot left and output the four remaining IDs in order, one per line.',
    'Start shifting at the deleted slot and stop before the last slot, because each step reads one position to the right.',
    `DECLARE List : ARRAY[1:5] OF INTEGER
DECLARE I, Removed : INTEGER
FOR I ← 1 TO 5
   INPUT List[I]
NEXT I
INPUT Removed
[[
FOR I ← Removed TO 4
   List[I] ← List[I + 1]
NEXT I
]]
FOR I ← 1 TO 4
   OUTPUT List[I]
NEXT I`,[c([8,9,1,7,4,3],[8,9,7,4]),c([8,9,1,7,4,1],[9,1,7,4]),c([8,9,1,7,4,5],[8,9,1,7])]),
  q('array-frequencies','M','Build a rating histogram','Use a value as an array index',
    'Read N (0–20) then N ratings from 1 to 5. Use a five-element frequency array to count ratings. Output counts for ratings 1, 2, 3, 4 and 5 on separate lines.',
    'Start every count at zero. Each rating indexes the single counter to increment.',
    `DECLARE Count : ARRAY[1:5] OF INTEGER
DECLARE N, I, Rating : INTEGER
INPUT N
[[
FOR I ← 1 TO 5
   Count[I] ← 0
NEXT I
FOR I ← 1 TO N
   INPUT Rating
   Count[Rating] ← Count[Rating] + 1
NEXT I
]]
FOR I ← 1 TO 5
   OUTPUT Count[I]
NEXT I`,[c([6,1,5,2,1,5,5],[2,1,0,0,3]),c(0,[0,0,0,0,0]),c([3,3,3,3],[0,0,3,0,0])]),
  q('matrix-row-sum','M','Find the strongest row','Nested traversal and reset per row',
    'Read a grid of three rows and two columns of integers in row order. Output the row number (1–3) with the greatest row total, then the total, on separate lines. Keep the earliest row on a tie, and allow negative values.',
    'Reset the running sum at each new row. Treat the first row as the winner until you see a strictly larger total.',
    `DECLARE Grid : ARRAY[1:3,1:2] OF INTEGER
DECLARE I, J, Total, BestRow, BestTotal : INTEGER
FOR I ← 1 TO 3
   FOR J ← 1 TO 2
      INPUT Grid[I,J]
   NEXT J
NEXT I
[[
BestRow ← 1
BestTotal ← Grid[1,1] + Grid[1,2]
FOR I ← 2 TO 3
   Total ← 0
   FOR J ← 1 TO 2
      Total ← Total + Grid[I,J]
   NEXT J
   IF Total > BestTotal THEN
      BestRow ← I
      BestTotal ← Total
   ENDIF
NEXT I
]]
OUTPUT BestRow
OUTPUT BestTotal`,[c([3,7,11,1,7,5],[2,12]),c([-9,-1,-7,-1,-10,-1],[2,-8]),c([3,5,0,8,1,7],[1,8])]),
  q('stock-records','M','Report which items need ordering','Represent a row with a record',
    'Read three stock records into an array: for each record read label, quantity and minimum quantity in that order. Output the labels where quantity is strictly below the minimum, in input order. If none need ordering, output NONE.',
    'Fields belonging to one item are accessed through its array element, such as `Stock[I].Quantity`.',
    `TYPE Item
   DECLARE Label : STRING
   DECLARE Quantity, Minimum : INTEGER
ENDTYPE
DECLARE Stock : ARRAY[1:3] OF Item
DECLARE I, Needed : INTEGER
FOR I ← 1 TO 3
   INPUT Stock[I].Label
   INPUT Stock[I].Quantity
   INPUT Stock[I].Minimum
NEXT I
[[
Needed ← 0
FOR I ← 1 TO 3
   IF Stock[I].Quantity < Stock[I].Minimum THEN
      OUTPUT Stock[I].Label
      Needed ← Needed + 1
   ENDIF
NEXT I
IF Needed = 0 THEN
   OUTPUT "NONE"
ENDIF
]]`,[c(['Pen',0,1,'Pad',2,2,'Clip',1,5],['Pen','Clip']),c(['P',4,2,'Q',1,1,'R',0,0],'NONE'),c(['X',7,6,'Y',0,3,'Z',2,2],'Y')]),
  q('bubble-pass','M','Trace one bubble-sort pass','Adjacent swaps and pass boundaries',
    'Read five integers. Perform exactly one left-to-right pass of ascending bubble sort: compare positions 1 and 2, then 2 and 3, through 4 and 5. Swap a pair if out of order. Output the number of swaps and then the five new values (one per line).',
    'After a swap the larger value moves right and can be compared again in this pass. Do not start a second pass.',
    `DECLARE Values : ARRAY[1:5] OF INTEGER
DECLARE I, Temp, Swaps : INTEGER
FOR I ← 1 TO 5
   INPUT Values[I]
NEXT I
[[
Swaps ← 0
FOR I ← 1 TO 4
   IF Values[I] > Values[I + 1] THEN
      Temp ← Values[I]
      Values[I] ← Values[I + 1]
      Values[I + 1] ← Temp
      Swaps ← Swaps + 1
   ENDIF
NEXT I
]]
OUTPUT Swaps
FOR I ← 1 TO 5
   OUTPUT Values[I]
NEXT I`,[c([5,4,3,2,1],[4,4,3,2,1,5]),c([1,1,2,3,4],[0,1,1,2,3,4]),c([2,6,3,5,6],[2,2,3,5,6,6])]),
  q('bubble-early','H','Sort until no swaps occur','Bubble sort with a shrinking boundary',
    'Read six integers. Ascending bubble-sort them left to right, shortening the compared region by one after each pass. Stop as soon as a pass has no swaps or there are fewer than two elements left to compare. Output the number of passes executed (including any final no-swap pass), then the six sorted integers, one per line.',
    'Begin `Swapped` as TRUE to allow the first pass. Reset it before each pass, not before each comparison.',
    `DECLARE Values : ARRAY[1:6] OF INTEGER
DECLARE I, Last, Temp, Passes : INTEGER
DECLARE Swapped : BOOLEAN
FOR I ← 1 TO 6
   INPUT Values[I]
NEXT I
[[
Last ← 6
Passes ← 0
Swapped ← TRUE
WHILE Swapped AND Last > 1 DO
   Swapped ← FALSE
   FOR I ← 1 TO Last - 1
      IF Values[I] > Values[I + 1] THEN
         Temp ← Values[I]
         Values[I] ← Values[I + 1]
         Values[I + 1] ← Temp
         Swapped ← TRUE
      ENDIF
   NEXT I
   Last ← Last - 1
   Passes ← Passes + 1
ENDWHILE
]]
OUTPUT Passes
FOR I ← 1 TO 6
   OUTPUT Values[I]
NEXT I`,[c([1,2,3,4,5,6],[1,1,2,3,4,5,6]),c([6,5,4,3,2,1],[5,1,2,3,4,5,6]),c([1,-1,0,3,3,8],[2,-1,0,1,3,3,8])]),
  q('binary-first','H','Find the first duplicate by binary search','Shrink search bounds after a match',
    'Read eight integers in non-decreasing order, then a target integer. Use binary search to output the lowest 1-based index holding that target, or 0 when missing. The same value may appear more than once.',
    'When the midpoint matches, record it but keep searching the lower half. Exclude the midpoint from the next search window.',
    `DECLARE Values : ARRAY[1:8] OF INTEGER
DECLARE I, Target, Low, High, Middle, Answer : INTEGER
FOR I ← 1 TO 8
   INPUT Values[I]
NEXT I
INPUT Target
[[
Low ← 1
High ← 8
Answer ← 0
WHILE Low <= High DO
   Middle ← (Low + High) DIV 2
   IF Values[Middle] < Target THEN
      Low ← Middle + 1
   ELSE
      IF Values[Middle] = Target THEN
         Answer ← Middle
      ENDIF
      High ← Middle - 1
   ENDIF
ENDWHILE
]]
OUTPUT Answer`,[c([1,2,2,2,4,5,6,8,2],2),c([1,2,2,2,4,5,6,8,3],0),c([1,2,2,2,4,5,6,8,8],8),c([4,4,4,4,4,4,4,4,4],1)]),
  q('sorted-insert','H','Insert a value into a sorted list','Move right safely from the end',
    'Read five integers in non-decreasing order and then one new integer. Insert the new value into the same array (capacity six), after any equal values, without sorting from scratch. Output the 1-based insertion position, then the six values on separate lines.',
    'Shift larger values one slot right starting from the end. Test that a position exists before accessing it.',
    `DECLARE Values : ARRAY[1:6] OF INTEGER
DECLARE I, NewValue, Position : INTEGER
DECLARE Searching : BOOLEAN
FOR I ← 1 TO 5
   INPUT Values[I]
NEXT I
INPUT NewValue
[[
Position ← 6
Searching ← TRUE
WHILE Position > 1 AND Searching DO
   IF Values[Position - 1] > NewValue THEN
      Values[Position] ← Values[Position - 1]
      Position ← Position - 1
   ELSE
      Searching ← FALSE
   ENDIF
ENDWHILE
Values[Position] ← NewValue
]]
OUTPUT Position
FOR I ← 1 TO 6
   OUTPUT Values[I]
NEXT I`,[c([1,3,3,8,10,3],[4,1,3,3,3,8,10]),c([1,3,5,7,10,-2],[1,-2,1,3,5,7,10]),c([1,3,5,7,10,11],[6,1,3,5,7,10,11])]),
  q('merge-sorted','H','Merge two sorted lists','Two indexes and exhaustion of either list',
    'Read three integers already sorted from smallest to largest, then four more already sorted the same way. Merge them by comparing the current unused value from each list. Do not sort from scratch. Output all seven values in non-decreasing order, preserving duplicates, one per line.',
    'Merge while both lists still have values. After that, only one list may have unused values, so copy any remainder from each.',
    `DECLARE A : ARRAY[1:3] OF INTEGER
DECLARE B : ARRAY[1:4] OF INTEGER
DECLARE I, J : INTEGER
FOR I ← 1 TO 3
   INPUT A[I]
NEXT I
FOR J ← 1 TO 4
   INPUT B[J]
NEXT J
[[
I ← 1
J ← 1
WHILE I <= 3 AND J <= 4 DO
   IF A[I] <= B[J] THEN
      OUTPUT A[I]
      I ← I + 1
   ELSE
      OUTPUT B[J]
      J ← J + 1
   ENDIF
ENDWHILE
WHILE I <= 3 DO
   OUTPUT A[I]
   I ← I + 1
ENDWHILE
WHILE J <= 4 DO
   OUTPUT B[J]
   J ← J + 1
ENDWHILE
]]`,[c([1,3,5,1,2,7,8],[1,1,2,3,5,7,8]),c([8,9,10,1,2,3,4],[1,2,3,4,8,9,10]),c([-5,-3,-2,1,1,1,1],[-5,-3,-2,1,1,1,1])])
];
