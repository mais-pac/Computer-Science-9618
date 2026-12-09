'use strict';
const { q, c } = require('./exercise');
module.exports = [
  q('file-first-line','E','Read the first line','Open, guard, read and close',
    'Open the virtual file `note.txt`. Output the first line only, or EMPTY if there are no lines. Close the file afterwards. There is no keyboard input.',
    '`EOF` immediately after opening is TRUE for an empty file. Check it before reading.',
    `DECLARE Line : STRING
OPENFILE "note.txt" FOR READ
[[
IF EOF("note.txt") THEN
   OUTPUT "EMPTY"
ELSE
   READFILE "note.txt", Line
   OUTPUT Line
ENDIF
]]
CLOSEFILE "note.txt"`,[c('','Welcome',{'note.txt':'Welcome\nPlease read'}),c('','Single line',{'note.txt':'Single line'}),c('','EMPTY',{'note.txt':''})]),
  q('file-write-labels','E','Write a pair of labels','WRITE replaces a previous file',
    'Read two labels as keyboard input. Write them to `labels.txt` in input order, one per line. Replace any previous content. Do not print anything to the console.',
    '`OPENFILE ... FOR WRITE` creates or replaces a file. `WRITEFILE` adds one line at a time.',
    `DECLARE A, B : STRING
INPUT A
INPUT B
[[
OPENFILE "labels.txt" FOR WRITE
WRITEFILE "labels.txt", A
WRITEFILE "labels.txt", B
CLOSEFILE "labels.txt"
]]`,[c(['Desk','Shelf'],'',{}, {'labels.txt':'Desk\nShelf\n'}),c(['A','A'],'',{'labels.txt':'Old label\n'}, {'labels.txt':'A\nA\n'}),c(['North hall','West'],'',{}, {'labels.txt':'North hall\nWest\n'})]),
  q('file-count-lines','E','Count every file line','EOF controls an unknown-length loop',
    'Read `roster.txt` and output its line count. Count blank lines as lines, but a final newline terminates the last line rather than adding an extra line. Output 0 for an empty file. There is no keyboard input.',
    'Test `NOT EOF` before each READFILE and increment once for each successful read.',
    `DECLARE Line : STRING
DECLARE Count : INTEGER
OPENFILE "roster.txt" FOR READ
[[
Count ← 0
WHILE NOT EOF("roster.txt") DO
   READFILE "roster.txt", Line
   Count ← Count + 1
ENDWHILE
]]
CLOSEFILE "roster.txt"
OUTPUT Count`,[c('',0,{'roster.txt':''}),c('',1,{'roster.txt':'A\n'}),c('',3,{'roster.txt':'A\n\nB'})]),
  q('file-append-log','E','Append to a log','APPEND keeps older content',
    'Read one message. Append it on a new line to `log.txt` without deleting its existing lines. If the file does not exist, create it. Do not print anything to the console.',
    'Use `FOR APPEND` rather than `FOR WRITE`. Close the file after adding the message.',
    `DECLARE Message : STRING
INPUT Message
[[
OPENFILE "log.txt" FOR APPEND
WRITEFILE "log.txt", Message
CLOSEFILE "log.txt"
]]`,[c('arrived','',{'log.txt':'opened\n'}, {'log.txt':'opened\narrived\n'}),c('done','',{'log.txt':'start'}, {'log.txt':'start\ndone\n'}),c('first','',{}, {'log.txt':'first\n'})]),
  q('file-prefix-filter','M','Copy records with a prefix','Read one file and write another',
    'Copy lines of `notices.txt` beginning with `ALERT:` to `alerts.txt`, preserving order. Blank or short lines may occur. Replace any old output file. Output just the number of copied lines.',
    'Check line length before using `LEFT(Line, 6)`. Open the destination even when nothing matches.',
    `DECLARE Line : STRING
DECLARE Copied : INTEGER
OPENFILE "notices.txt" FOR READ
OPENFILE "alerts.txt" FOR WRITE
[[
Copied ← 0
WHILE NOT EOF("notices.txt") DO
   READFILE "notices.txt", Line
   IF LENGTH(Line) >= 6 THEN
      IF LEFT(Line, 6) = "ALERT:" THEN
         WRITEFILE "alerts.txt", Line
         Copied ← Copied + 1
      ENDIF
   ENDIF
ENDWHILE
]]
CLOSEFILE "notices.txt"
CLOSEFILE "alerts.txt"
OUTPUT Copied`,[c('',2,{'notices.txt':'A\nALERT: water\n\nALERT: lights\nInfo'}, {'alerts.txt':'ALERT: water\nALERT: lights\n'}),c('',0,{'notices.txt':'alert: case\nALERT','alerts.txt':'Old\n'}, {'alerts.txt':''}),c('',1,{'notices.txt':'ALERT:'}, {'alerts.txt':'ALERT:\n'})]),
  q('file-line-numbers','M','Add line numbers','Convert an integer before concatenating',
    'For every line of `draft.txt`, write to `numbered.txt` its 1-based line number, `: `, then the original text. Preserve blank lines as numbered lines. Overwrite the output file. Do not print anything to the console.',
    '`NUM_TO_STR` converts the position to text so you can build one line with `&`.',
    `DECLARE Line : STRING
DECLARE Number : INTEGER
OPENFILE "draft.txt" FOR READ
OPENFILE "numbered.txt" FOR WRITE
[[
Number ← 0
WHILE NOT EOF("draft.txt") DO
   READFILE "draft.txt", Line
   Number ← Number + 1
   WRITEFILE "numbered.txt", NUM_TO_STR(Number) & ": " & Line
ENDWHILE
]]
CLOSEFILE "draft.txt"
CLOSEFILE "numbered.txt"`,[c('','',{'draft.txt':'left\n\nright'}, {'numbered.txt':'1: left\n2: \n3: right\n'}),c('','',{'draft.txt':'','numbered.txt':'Old\n'}, {'numbered.txt':''}),c('','',{'draft.txt':'one\n'}, {'numbered.txt':'1: one\n'})]),
  q('file-sum-numbers','M','Read numbers from a mixed file','Validate before converting text',
    'Read `readings.txt`. Sum only lines accepted as numbers by `IS_NUM`, including signed and decimal values. Output the sum without rounding, then the number of non-numeric lines (including blanks), each on a separate line.',
    'A READFILE value is text. Use `IS_NUM` before `STR_TO_NUM` and accumulate into a REAL.',
    `DECLARE Line : STRING
DECLARE Total : REAL
DECLARE Rejected : INTEGER
OPENFILE "readings.txt" FOR READ
[[
Total ← 0
Rejected ← 0
WHILE NOT EOF("readings.txt") DO
   READFILE "readings.txt", Line
   IF IS_NUM(Line) THEN
      Total ← Total + STR_TO_NUM(Line)
   ELSE
      Rejected ← Rejected + 1
   ENDIF
ENDWHILE
]]
CLOSEFILE "readings.txt"
OUTPUT Total
OUTPUT Rejected`,[c('',[3.5,2],{'readings.txt':'2\n-1.5\n?\n\n3\n'}),c('',[0,0],{'readings.txt':''}),c('',[-5,0],{'readings.txt':'-5'}),c('',[0,2],{'readings.txt':'NaN\nunknown'})]),
  q('file-take','M','Make a short preview file','Guard EOF as well as the line limit',
    'Read a non-negative maximum number of lines N. Copy at most the first N lines of `source.txt` into a new `preview.txt`, replacing any old preview. Output the number of lines actually copied. If N is zero, the preview must be empty.',
    'The loop stops if the count reaches N or the source runs out. Reset the destination with WRITE regardless of the count.',
    `DECLARE N, Copied : INTEGER
DECLARE Line : STRING
INPUT N
OPENFILE "source.txt" FOR READ
OPENFILE "preview.txt" FOR WRITE
[[
Copied ← 0
WHILE Copied < N AND NOT EOF("source.txt") DO
   READFILE "source.txt", Line
   WRITEFILE "preview.txt", Line
   Copied ← Copied + 1
ENDWHILE
]]
CLOSEFILE "source.txt"
CLOSEFILE "preview.txt"
OUTPUT Copied`,[c(2,2,{'source.txt':'A\nB\nC'}, {'preview.txt':'A\nB\n'}),c(9,1,{'source.txt':'A'}, {'preview.txt':'A\n'}),c(0,0,{'source.txt':'A','preview.txt':'Old'}, {'preview.txt':''}),c(4,0,{'source.txt':''}, {'preview.txt':''})]),
  q('file-search','M','Find the first matching line','Early exit with a position counter',
    'Read a non-empty search word from the keyboard. Search `labels.txt` for the first whole line equal to it, ignoring case but not spaces. Output its 1-based line number or 0 if not found. Stop reading as soon as a match is found.',
    'Normalise both values to the same case. A separate result of 0 can represent not yet found.',
    `DECLARE Target, Line : STRING
DECLARE Position, Found : INTEGER
INPUT Target
OPENFILE "labels.txt" FOR READ
[[
Target ← TO_UPPER(Target)
Position ← 0
Found ← 0
WHILE Found = 0 AND NOT EOF("labels.txt") DO
   READFILE "labels.txt", Line
   Position ← Position + 1
   IF TO_UPPER(Line) = Target THEN
      Found ← Position
   ENDIF
ENDWHILE
]]
CLOSEFILE "labels.txt"
OUTPUT Found`,[c('gate',2,{'labels.txt':'gate 1\nGATE\ngate'}),c('gate',0,{'labels.txt':'side gate\n gate\n'}),c('anything',0,{'labels.txt':''}),c('a',1,{'labels.txt':'A\nB'})]),
  q('file-best-pair','M','Select the highest-scoring file record','Read complete two-line records',
    'File `score.txt` stores complete records of two lines: a non-empty label followed by one signed integer score. Output the label of the greatest score, keeping the first on ties. For an empty file output EMPTY. There is no keyboard input.',
    'Check EOF before each record. The second line always exists by the question’s guarantee. Use a flag so any signed first score can become the best.',
    `DECLARE Label, TextScore, BestLabel : STRING
DECLARE Score, BestScore : INTEGER
DECLARE Seen : BOOLEAN
OPENFILE "score.txt" FOR READ
[[
Seen ← FALSE
WHILE NOT EOF("score.txt") DO
   READFILE "score.txt", Label
   READFILE "score.txt", TextScore
   Score ← STR_TO_NUM(TextScore)
   IF NOT Seen THEN
      BestLabel ← Label
      BestScore ← Score
      Seen ← TRUE
   ELSE
      IF Score > BestScore THEN
         BestScore ← Score
         BestLabel ← Label
      ENDIF
   ENDIF
ENDWHILE
IF Seen THEN
   OUTPUT BestLabel
ELSE
   OUTPUT "EMPTY"
ENDIF
]]
CLOSEFILE "score.txt"`,[c('','B',{'score.txt':'A\n-8\nB\n-1\nC\n-1'}),c('','Only label',{'score.txt':'Only label\n0\n'}),c('','EMPTY',{'score.txt':''})]),
  q('file-diff','H','Compare two file versions','Bound two reads by separate EOF checks',
    'Compare `first.txt` and `second.txt` line by line, including blank lines and case. Output 0 if they are identical as sequences of lines. Otherwise output the 1-based line number of their first difference, including the first extra line if one file ends earlier.',
    'Read a pair only if neither file has ended. When one file runs out, distinguish both ended from one having an extra line.',
    `DECLARE A, B : STRING
DECLARE Position, Difference : INTEGER
OPENFILE "first.txt" FOR READ
OPENFILE "second.txt" FOR READ
[[
Position ← 0
Difference ← 0
WHILE Difference = 0 AND NOT EOF("first.txt") AND NOT EOF("second.txt") DO
   READFILE "first.txt", A
   READFILE "second.txt", B
   Position ← Position + 1
   IF A <> B THEN
      Difference ← Position
   ENDIF
ENDWHILE
IF Difference = 0 THEN
   IF EOF("first.txt") <> EOF("second.txt") THEN
      Difference ← Position + 1
   ENDIF
ENDIF
]]
CLOSEFILE "first.txt"
CLOSEFILE "second.txt"
OUTPUT Difference`,[c('',0,{'first.txt':'A\nB\n','second.txt':'A\nB'}),c('',2,{'first.txt':'A\nB\nC','second.txt':'A\nb\nD'}),c('',3,{'first.txt':'A\nB\nC','second.txt':'A\nB'}),c('',1,{'first.txt':'','second.txt':'x'}),c('',0,{'first.txt':'','second.txt':''})]),
  q('file-restock','H','Generate an order and reject log','Record processing with two outputs and a helper',
    'Read a positive desired stock level from the keyboard. `stock.txt` contains complete pairs: item label then quantity text. Quantity lines are either non-negative whole numbers (possibly 0) or invalid, and may contain decimals, negative numbers or other text. Write invalid item labels to `rejects.txt`. For each valid quantity below the desired level, write `Label:Needed` (no spaces around the colon) to `order.txt`, where Needed is the difference. Preserve order in each file, replace any old files, and output the total units ordered.',
    'Use `IS_NUM`, then compare the converted value with its integer part before treating it as a non-negative count. Keep rejection and reordering separate.',
    `FUNCTION ValidQuantity(TextValue : STRING) RETURNS BOOLEAN
   DECLARE Quantity : REAL
   [[
   IF NOT IS_NUM(TextValue) THEN
      RETURN FALSE
   ENDIF
   Quantity ← STR_TO_NUM(TextValue)
   RETURN Quantity >= 0 AND INT(Quantity) = Quantity
   ]]
ENDFUNCTION
DECLARE Desired, Needed, Total, Quantity : INTEGER
DECLARE Label, TextValue : STRING
INPUT Desired
OPENFILE "stock.txt" FOR READ
OPENFILE "order.txt" FOR WRITE
OPENFILE "rejects.txt" FOR WRITE
[[
Total ← 0
WHILE NOT EOF("stock.txt") DO
   READFILE "stock.txt", Label
   READFILE "stock.txt", TextValue
   IF ValidQuantity(TextValue) THEN
      Quantity ← STR_TO_NUM(TextValue)
      IF Quantity < Desired THEN
         Needed ← Desired - Quantity
         WRITEFILE "order.txt", Label & ":" & NUM_TO_STR(Needed)
         Total ← Total + Needed
      ENDIF
   ELSE
      WRITEFILE "rejects.txt", Label
   ENDIF
ENDWHILE
]]
CLOSEFILE "stock.txt"
CLOSEFILE "order.txt"
CLOSEFILE "rejects.txt"
OUTPUT Total`,[c(10,13,{'stock.txt':'Pens\n7\nTape\n?\nPads\n0\nCard\n10\nInk\n-1\nClips\n2.5'}, {'order.txt':'Pens:3\nPads:10\n','rejects.txt':'Tape\nInk\nClips\n'}),c(5,0,{'stock.txt':'','order.txt':'Old\n','rejects.txt':'Old\n'}, {'order.txt':'','rejects.txt':''}),c(4,1,{'stock.txt':'A\n9\nB\n3'}, {'order.txt':'B:1\n','rejects.txt':''})]),
  q('file-grade-summary','H','Write a results summary and track ties','Combine a record calculation, file output and best-count ties',
    'Read a pass threshold (integer). `marks.txt` contains complete three-line records: label, mark A and mark B (integers 0–50). Create `summary.txt` with one line per record in input order, formatted `Label:Total:PASS` when the sum reaches the threshold, otherwise `Label:Total:RETRY`. Output the highest total and then the number of records tied for highest on separate lines. If the file is empty, create an empty summary and output 0 then 0.',
    'Initialise the best to -1 because scores are non-negative. Reset the tie count on a new best; increment it on equality.',
    `DECLARE Threshold, MarksTotal, Best, Ties : INTEGER
DECLARE Label, TextA, TextB, Status : STRING
INPUT Threshold
OPENFILE "marks.txt" FOR READ
OPENFILE "summary.txt" FOR WRITE
[[
Best ← -1
Ties ← 0
WHILE NOT EOF("marks.txt") DO
   READFILE "marks.txt", Label
   READFILE "marks.txt", TextA
   READFILE "marks.txt", TextB
   MarksTotal ← INT(STR_TO_NUM(TextA)) + INT(STR_TO_NUM(TextB))
   IF MarksTotal >= Threshold THEN
      Status ← "PASS"
   ELSE
      Status ← "RETRY"
   ENDIF
   WRITEFILE "summary.txt", Label & ":" & NUM_TO_STR(MarksTotal) & ":" & Status
   IF MarksTotal > Best THEN
      Best ← MarksTotal
      Ties ← 1
   ELSE
      IF MarksTotal = Best THEN
         Ties ← Ties + 1
      ENDIF
   ENDIF
ENDWHILE
IF Ties = 0 THEN
   Best ← 0
ENDIF
]]
CLOSEFILE "marks.txt"
CLOSEFILE "summary.txt"
OUTPUT Best
OUTPUT Ties`,[c(60,[60,2],{'marks.txt':'Group A\n30\n30\nGroup B\n20\n39\nGroup C\n40\n20'}, {'summary.txt':'Group A:60:PASS\nGroup B:59:RETRY\nGroup C:60:PASS\n'}),c(0,[0,1],{'marks.txt':'A\n0\n0'}, {'summary.txt':'A:0:PASS\n'}),c(70,[0,0],{'marks.txt':''}, {'summary.txt':''}),c(40,[90,1],{'marks.txt':'A\n20\n20\nB\n25\n15\nC\n45\n45'}, {'summary.txt':'A:40:PASS\nB:40:PASS\nC:90:PASS\n'})]),
  q('file-merge','H','Merge two alphabetical files','Maintain one buffered line per open file',
    'Files `east.txt` and `west.txt` contain uppercase labels already sorted alphabetically, one per line. Merge both into `combined.txt` without reading all labels into an array. Keep duplicates, preserve ascending order, and replace any previous output. Either source may be empty. Do not print anything to the console.',
    'A read advances the file pointer. A Boolean flag should say whether a buffered value is still available, independently of EOF after the read.',
    `DECLARE East, West : STRING
DECLARE HasEast, HasWest, TakeEast : BOOLEAN
OPENFILE "east.txt" FOR READ
OPENFILE "west.txt" FOR READ
OPENFILE "combined.txt" FOR WRITE
[[
HasEast ← NOT EOF("east.txt")
HasWest ← NOT EOF("west.txt")
IF HasEast THEN
   READFILE "east.txt", East
ENDIF
IF HasWest THEN
   READFILE "west.txt", West
ENDIF
WHILE HasEast OR HasWest DO
   TakeEast ← HasEast
   IF HasEast AND HasWest THEN
      TakeEast ← East <= West
   ENDIF
   IF TakeEast THEN
      WRITEFILE "combined.txt", East
      HasEast ← NOT EOF("east.txt")
      IF HasEast THEN
         READFILE "east.txt", East
      ENDIF
   ELSE
      WRITEFILE "combined.txt", West
      HasWest ← NOT EOF("west.txt")
      IF HasWest THEN
         READFILE "west.txt", West
      ENDIF
   ENDIF
ENDWHILE
]]
CLOSEFILE "east.txt"
CLOSEFILE "west.txt"
CLOSEFILE "combined.txt"`,[c('','',{'east.txt':'A\nC\nE','west.txt':'A\nB\nZ\n'}, {'combined.txt':'A\nA\nB\nC\nE\nZ\n'}),c('','',{'east.txt':'','west.txt':'Y'}, {'combined.txt':'Y\n'}),c('','',{'east.txt':'A\nB','west.txt':''}, {'combined.txt':'A\nB\n'}),c('','',{'east.txt':'','west.txt':'','combined.txt':'OLD'}, {'combined.txt':''})])
];
