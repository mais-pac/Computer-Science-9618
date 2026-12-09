'use strict';
const { q, c } = require('./exercise');
module.exports = [
  q('trip-total','E','Total distance','Assignment and integer addition',
    'Read two non-negative journey distances in kilometres, one per line. Output their total as one integer.',
    'Use a third variable for the sum. `←` stores the result; `OUTPUT` displays it.',
    `DECLARE Outward, Homeward, Distance : INTEGER
INPUT Outward
INPUT Homeward
[[
Distance ← Outward + Homeward
]]
OUTPUT Distance`, [c([7,12],19),c([0,28],28),c([0,0],0)]),
  q('order-cost','E','Calculate an order cost','Integer multiplication',
    'Read the number of tickets, then the integer price per ticket in cents. Output the total in cents.',
    'Multiply the quantity by the unit price. Keep the unit of the output the same as the input price.',
    `DECLARE Quantity, Price, Cost : INTEGER
INPUT Quantity
INPUT Price
[[
Cost ← Quantity * Price
]]
OUTPUT Cost`,[c([3,250],750),c([0,125],0),c([1,9],9)]),
  q('fahrenheit','E','Convert Celsius to Fahrenheit','REAL division and expression order',
    'Read a Celsius temperature (REAL). Output Fahrenheit using 32 + Celsius × 9 ÷ 5. Do not round.',
    'Use `/` for real division, not `DIV`. Test -40, where both scales have the same value.',
    `DECLARE Celsius, Fahrenheit : REAL
INPUT Celsius
[[
Fahrenheit ← 32 + Celsius * 9 / 5
]]
OUTPUT Fahrenheit`,[c(25,77),c(-40,-40),c(12.5,54.5)]),
  q('whole-boxes','E','Fill whole cartons','Integer division with DIV',
    'Read a number of items (0 or more) and a carton size (at least 1). Output the number of completely filled cartons, ignoring the remainder.',
    'Use `DIV` so that a partial carton does not contribute to the result.',
    `DECLARE Items, Size, FullCartons : INTEGER
INPUT Items
INPUT Size
[[
FullCartons ← Items DIV Size
]]
OUTPUT FullCartons`,[c([29,6],4),c([5,6],0),c([12,6],2)]),
  q('clock-remainder','E','Minutes past the hour','Remainder with MOD',
    'Read a non-negative number of minutes since midnight. Output only the minutes past the most recent whole hour (0 to 59).',
    'The remainder after division by 60 is the part still within the hour.',
    `DECLARE Minutes : INTEGER
INPUT Minutes
[[
OUTPUT Minutes MOD 60
]]`,[c(139,19),c(120,0),c(59,59)]),
  q('swap-storage','E','Swap two readings','Values change when an assignment executes',
    'Read two integers into First and Second. Exchange the two stored values, then output First and Second on separate lines.',
    'Store the old First in a temporary variable before assigning to First.',
    `DECLARE First, Second, Temp : INTEGER
INPUT First
INPUT Second
[[
Temp ← First
First ← Second
Second ← Temp
]]
OUTPUT First
OUTPUT Second`,[c([3,8],[8,3]),c([-4,0],[0,-4]),c([5,5],[5,5])]),
  q('initials','E','Build a name label','LEFT and string concatenation',
    'Read a non-empty first name and a non-empty surname. Output their first letters in uppercase joined by a hyphen, for example J-L.',
    '`LEFT(Name, 1)` gives one character as a string. `&` joins strings; `TO_UPPER` converts case.',
    `DECLARE FirstName, LastName, Label : STRING
INPUT FirstName
INPUT LastName
[[
Label ← TO_UPPER(LEFT(FirstName, 1) & "-" & LEFT(LastName, 1))
]]
OUTPUT Label`,[c(['juno','lee'],'J-L'),c(['B','a'],'B-A'),c(['Amina','Davaa'],'A-D')]),
  q('weighted-reading','M','Weighted mark','Combining weighted REAL values',
    'Read a coursework mark and an exam mark (each 0 to 100). Output the weighted mark, with coursework worth 25% and exam worth 75%. Do not round.',
    'Multiply each value by its own weight before adding. Division by 4 after adding three exam marks and one coursework mark is equivalent.',
    `DECLARE Coursework, Examination, Weighted : REAL
INPUT Coursework
INPUT Examination
[[
Weighted ← (Coursework + 3 * Examination) / 4
]]
OUTPUT Weighted`,[c([60,72],69),c([100,0],25),c([1,0],0.25)]),
  q('split-seconds','M','Split a duration','Successive DIV and MOD operations',
    'Read a non-negative duration in seconds. Output whole hours, remaining whole minutes and remaining seconds, one value per line. Do not pad zeros.',
    'Remove full hours before finding the minutes. The final seconds can come directly from `MOD 60`.',
    `DECLARE SecondsTotal, Hours, Minutes, Seconds : INTEGER
INPUT SecondsTotal
[[
Hours ← SecondsTotal DIV 3600
Minutes ← (SecondsTotal MOD 3600) DIV 60
Seconds ← SecondsTotal MOD 60
]]
OUTPUT Hours
OUTPUT Minutes
OUTPUT Seconds`,[c(3661,[1,1,1]),c(3599,[0,59,59]),c(7200,[2,0,0])]),
  q('packed-tag','M','Decode a storage tag','MID, RIGHT and fixed positions',
    'Read a seven-character tag made from two site letters, three shelf characters, and two position characters. Output the three shelf characters and then the final two characters on separate lines. Preserve leading zeros.',
    '`MID` uses a 1-based position and a length. Keep the digits as strings.',
    `DECLARE Tag, Shelf, PositionCode : STRING
INPUT Tag
[[
Shelf ← MID(Tag, 3, 3)
PositionCode ← RIGHT(Tag, 2)
]]
OUTPUT Shelf
OUTPUT PositionCode`,[c('UB01503',['015','03']),c('BR40000',['400','00']),c('ABXYZ99',['XYZ','99'])]),
  q('tile-ceiling','M','Order enough packs','Round up an integer division',
    'Read Tiles (0 or more) and PackSize (at least 1). Output the minimum number of whole packs needed. Exact multiples must not buy an extra pack.',
    'When PackSize is positive, adding PackSize - 1 before `DIV` implements a ceiling, including the zero case.',
    `DECLARE Tiles, PackSize, Packs : INTEGER
INPUT Tiles
INPUT PackSize
[[
Packs ← (Tiles + PackSize - 1) DIV PackSize
]]
OUTPUT Packs`,[c([17,8],3),c([16,8],2),c([0,8],0),c([1,8],1)]),
  q('rotate-readings','M','Rotate a three-reading buffer','Tracing dependencies across assignments',
    'Read A, B and C (integers). Rotate the stored values one position to the right so the new order is old C, old A, old B. Output the new A, B and C on separate lines.',
    'Before overwriting C, save it. Then choose the update order so the next old value is still available.',
    `DECLARE A, B, C, Temp : INTEGER
INPUT A
INPUT B
INPUT C
[[
Temp ← C
C ← B
B ← A
A ← Temp
]]
OUTPUT A
OUTPUT B
OUTPUT C`,[c([2,8,4],[4,2,8]),c([-5,0,8],[8,-5,0]),c([7,7,2],[2,7,7])]),
  q('finish-clock','H','Find the finish time','Mixed units and wrapping a clock',
    'Read start hour (0–23), start minute (0–59), then a non-negative delay in minutes. Output elapsed midnights, finish hour and finish minute, in that order on separate lines. A delay of several days is valid.',
    'First represent the whole calculation in minutes. Divide by a named constant for a day, and split only the minutes that remain.',
    `CONSTANT DayMinutes = 1440
DECLARE StartHour, StartMinute, Delay, Total, WithinDay : INTEGER
INPUT StartHour
INPUT StartMinute
INPUT Delay
[[
Total ← StartHour * 60 + StartMinute + Delay
WithinDay ← Total MOD DayMinutes
OUTPUT Total DIV DayMinutes
OUTPUT WithinDay DIV 60
OUTPUT WithinDay MOD 60
]]`,[c([23,45,30],[1,0,15]),c([10,15,2880],[2,10,15]),c([0,0,0],[0,0,0]),c([23,59,1],[1,0,0])]),
  q('weighted-check-digit','H','Construct a check digit','Extract digits, weight them, preserve the code',
    'Read a string of exactly four decimal digits, possibly starting with zero. Weight the digits from left to right by 1, 3, 7 and 9 and add them. Append the single digit that makes the weighted sum plus that digit a multiple of 10. Output the resulting five-character string.',
    'Use `MID` to extract each digit and `STR_TO_NUM` in the integer calculation. `(10 - Total MOD 10) MOD 10` gives 0 if the sum is already divisible by 10.',
    `DECLARE CodeText : STRING
DECLARE A, B, C, D, Total, CheckDigit : INTEGER
INPUT CodeText
[[
A ← STR_TO_NUM(MID(CodeText, 1, 1))
B ← STR_TO_NUM(MID(CodeText, 2, 1))
C ← STR_TO_NUM(MID(CodeText, 3, 1))
D ← STR_TO_NUM(MID(CodeText, 4, 1))
Total ← A + 3 * B + 7 * C + 9 * D
CheckDigit ← (10 - Total MOD 10) MOD 10
OUTPUT CodeText & NUM_TO_STR(CheckDigit)
]]`,[c('1234','12346'),c('0000','00000'),c('0061','00619'),c('9999','99990')])
];
