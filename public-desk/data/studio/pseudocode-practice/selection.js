'use strict';
const { q, c } = require('./exercise');
module.exports = [
  q('free-postage','E','Check free postage','Inclusive boundary in IF/ELSE',
    'Read a non-negative order value in cents. Output FREE if the value is at least 3000 cents and PAID otherwise.',
    '3000 itself qualifies. Use `>=` and test the values on both sides.',
    `DECLARE OrderValue : INTEGER
INPUT OrderValue
[[
IF OrderValue >= 3000 THEN
   OUTPUT "FREE"
ELSE
   OUTPUT "PAID"
ENDIF
]]`,[c(2999,'PAID'),c(3000,'FREE'),c(3001,'FREE')]),
  q('temperature-band','E','Label a temperature','Three mutually exclusive branches',
    'Read an integer temperature. Output COLD below 0, MILD from 0 through 24, and HOT from 25 upwards.',
    'After ruling out temperatures below 0, you only need to test the upper boundary of the middle band.',
    `DECLARE Temperature : INTEGER
INPUT Temperature
[[
IF Temperature < 0 THEN
   OUTPUT "COLD"
ELSE
   IF Temperature < 25 THEN
      OUTPUT "MILD"
   ELSE
      OUTPUT "HOT"
   ENDIF
ENDIF
]]`,[c(-1,'COLD'),c(0,'MILD'),c(24,'MILD'),c(25,'HOT')]),
  q('room-range','E','Check a room number','AND joins two required bounds',
    'Read a room number as an integer. Rooms 101 to 128 inclusive are on this floor. Output TRUE for one of those rooms, otherwise FALSE.',
    'A number is in the range only if it passes both the lower and upper bound.',
    `DECLARE Room : INTEGER
INPUT Room
[[
OUTPUT (Room >= 101) AND (Room <= 128)
]]`,[c(100,'FALSE'),c(101,'TRUE'),c(128,'TRUE'),c(129,'FALSE')]),
  q('menu-shortcut','E','Choose a menu action','CASE with OTHERWISE',
    'Read an integer menu option. Use CASE to output LIST for 1, SEARCH for 2, QUIT for 0 and INVALID for any other value.',
    '`OTHERWISE` handles every value not listed in the earlier branches.',
    `DECLARE Option : INTEGER
INPUT Option
[[
CASE OF Option
   0: OUTPUT "QUIT"
   1: OUTPUT "LIST"
   2: OUTPUT "SEARCH"
   OTHERWISE: OUTPUT "INVALID"
ENDCASE
]]`,[c(0,'QUIT'),c(1,'LIST'),c(2,'SEARCH'),c(3,'INVALID')]),
  q('switch-one','E','Exactly one switch','Boolean combination and XOR reasoning',
    'Read two Boolean values, written TRUE or FALSE. Output TRUE only when exactly one is TRUE. Otherwise output FALSE.',
    'A simple test is whether the two Boolean values are different (`<>`).',
    `DECLARE LeftOn, RightOn : BOOLEAN
INPUT LeftOn
INPUT RightOn
[[
OUTPUT LeftOn <> RightOn
]]`,[c(['TRUE','TRUE'],'FALSE'),c(['TRUE','FALSE'],'TRUE'),c(['FALSE','TRUE'],'TRUE'),c(['FALSE','FALSE'],'FALSE')]),
  q('weekend-desk','M','Museum opening hours','Grouping AND and OR',
    'Read Day (1 = Monday to 7 = Sunday) and a whole Hour (0 to 23). The museum opens Monday–Friday at 9 and closes at 17; on Saturday it opens at 10 and closes at 14. It is always closed Sunday. Output OPEN or CLOSED; closing time itself is CLOSED.',
    'Build one whole Boolean expression for weekdays and another for Saturday. Join those expressions with `OR`.',
    `DECLARE Day, Hour : INTEGER
INPUT Day
INPUT Hour
[[
IF (Day <= 5 AND Hour >= 9 AND Hour < 17) OR (Day = 6 AND Hour >= 10 AND Hour < 14) THEN
   OUTPUT "OPEN"
ELSE
   OUTPUT "CLOSED"
ENDIF
]]`,[c([1,9],'OPEN'),c([5,17],'CLOSED'),c([6,9],'CLOSED'),c([6,10],'OPEN'),c([6,14],'CLOSED'),c([7,11],'CLOSED')]),
  q('parcel-tier','M','Parcel price bands','Ordered bands with invalid values',
    'Read integer grams. Output INVALID below 1 or above 2000. Otherwise output the price in cents: 150 up to and including 250 g, 280 from 251 to 1000 g, and 450 from 1001 to 2000 g.',
    'Reject invalid input first. Test the valid thresholds in ascending order.',
    `DECLARE Grams : INTEGER
INPUT Grams
[[
IF Grams < 1 OR Grams > 2000 THEN
   OUTPUT "INVALID"
ELSE
   CASE OF Grams
      1 TO 250: OUTPUT 150
      251 TO 1000: OUTPUT 280
      OTHERWISE: OUTPUT 450
   ENDCASE
ENDIF
]]`,[c(0,'INVALID'),c(250,150),c(251,280),c(1000,280),c(1001,450),c(2000,450),c(2001,'INVALID')]),
  q('entry-check','M','Conditions for entry','Priority rules and NOT',
    'Read Age (integer), HasPass and WithAdult (both Boolean). If there is no pass, output NO PASS. With a pass, permit ages 16 and up, or ages 12–15 with an adult. Output ENTER for permission and TOO YOUNG otherwise.',
    'Test the pass first because NO PASS takes priority even for very young visitors.',
    `DECLARE Age : INTEGER
DECLARE HasPass, WithAdult : BOOLEAN
INPUT Age
INPUT HasPass
INPUT WithAdult
[[
IF NOT HasPass THEN
   OUTPUT "NO PASS"
ELSE
   IF Age >= 16 OR (Age >= 12 AND WithAdult) THEN
      OUTPUT "ENTER"
   ELSE
      OUTPUT "TOO YOUNG"
   ENDIF
ENDIF
]]`,[c([8,'FALSE','TRUE'],'NO PASS'),c([11,'TRUE','TRUE'],'TOO YOUNG'),c([12,'TRUE','TRUE'],'ENTER'),c([15,'TRUE','FALSE'],'TOO YOUNG'),c([16,'TRUE','FALSE'],'ENTER')]),
  q('triangle-kind','M','Classify a triangle','Repeated comparisons and impossible inputs',
    'Read three integer side lengths. Output INVALID for non-positive lengths or if any pair sums to no more than the third. For valid triangles, output EQUILATERAL if all three sides are equal, ISOSCELES if exactly two match or SCALENE otherwise.',
    'Reject invalid triples before testing equality. Check all three pair sums so order does not affect the result.',
    `DECLARE A, B, C : INTEGER
INPUT A
INPUT B
INPUT C
[[
IF A <= 0 OR B <= 0 OR C <= 0 OR A + B <= C OR A + C <= B OR B + C <= A THEN
   OUTPUT "INVALID"
ELSE
   IF A = B AND B = C THEN
      OUTPUT "EQUILATERAL"
   ELSE
      IF A = B OR B = C OR A = C THEN
         OUTPUT "ISOSCELES"
      ELSE
         OUTPUT "SCALENE"
      ENDIF
   ENDIF
ENDIF
]]`,[c([4,5,4],'ISOSCELES'),c([3,4,5],'SCALENE'),c([2,2,2],'EQUILATERAL'),c([5,1,4],'INVALID'),c([0,3,3],'INVALID')]),
  q('leap-year','M','Identify a leap year','Divisibility, exceptions and precedence',
    'Read a positive Gregorian year. Output LEAP for multiples of 4 except multiples of 100 that are not multiples of 400. Output COMMON for other years.',
    'Check divisibility with `MOD`. A multiple of 400 qualifies even though it is also a multiple of 100.',
    `DECLARE Year : INTEGER
INPUT Year
[[
IF Year MOD 400 = 0 OR (Year MOD 4 = 0 AND Year MOD 100 <> 0) THEN
   OUTPUT "LEAP"
ELSE
   OUTPUT "COMMON"
ENDIF
]]`,[c(1900,'COMMON'),c(2000,'LEAP'),c(2023,'COMMON'),c(2024,'LEAP')]),
  q('sensor-priority','M','Choose a controller action','Overlapping conditions and priority',
    'Read indoor temperature (integer), whether a window is open and whether the system is enabled (Boolean). If disabled, output OFF. Otherwise output ALARM at 40 or above, then VENT at 28 or above only when the window is closed, then HEAT below 16 only when the window is closed. Output HOLD otherwise.',
    'Express the stated priority in the order of your branches. An open window prevents VENT and HEAT but not ALARM.',
    `DECLARE Temperature : INTEGER
DECLARE WindowOpen, Enabled : BOOLEAN
INPUT Temperature
INPUT WindowOpen
INPUT Enabled
[[
IF NOT Enabled THEN
   OUTPUT "OFF"
ELSE
   IF Temperature >= 40 THEN
      OUTPUT "ALARM"
   ELSE
      IF Temperature >= 28 AND NOT WindowOpen THEN
         OUTPUT "VENT"
      ELSE
         IF Temperature < 16 AND NOT WindowOpen THEN
            OUTPUT "HEAT"
         ELSE
            OUTPUT "HOLD"
         ENDIF
      ENDIF
   ENDIF
ENDIF
]]`,[c([45,'FALSE','FALSE'],'OFF'),c([40,'TRUE','TRUE'],'ALARM'),c([28,'FALSE','TRUE'],'VENT'),c([15,'TRUE','TRUE'],'HOLD'),c([15,'FALSE','TRUE'],'HEAT'),c([16,'FALSE','TRUE'],'HOLD')]),
  q('middle-value','H','Find the median without sorting','Ordering three values with ties',
    'Read three integers. Output their median. Duplicate values and negatives are allowed. Use selection, without sorting an array.',
    'A candidate is the median if it is between the other two values in either order. Use inclusive comparisons for ties.',
    `DECLARE A, B, C : INTEGER
INPUT A
INPUT B
INPUT C
[[
IF (B <= A AND A <= C) OR (C <= A AND A <= B) THEN
   OUTPUT A
ELSE
   IF (A <= B AND B <= C) OR (C <= B AND B <= A) THEN
      OUTPUT B
   ELSE
      OUTPUT C
   ENDIF
ENDIF
]]`,[c([9,1,4],4),c([-3,-1,-8],-3),c([4,4,9],4),c([1,2,3],2),c([5,5,5],5)]),
  q('interval-overlap','H','Classify two bookings','Strict overlap versus touching',
    'Read start A, end A, start B and end B (whole minutes of the same day). Starts must be strictly before their own ends; otherwise output INVALID. Output OVERLAP if the valid bookings share positive time, TOUCH if only an endpoint is shared, or SEPARATE otherwise.',
    'Compare each end with the other start. Handle invalid windows before thinking about a shared time.',
    `DECLARE StartA, EndA, StartB, EndB : INTEGER
INPUT StartA
INPUT EndA
INPUT StartB
INPUT EndB
[[
IF StartA >= EndA OR StartB >= EndB THEN
   OUTPUT "INVALID"
ELSE
   IF EndA < StartB OR EndB < StartA THEN
      OUTPUT "SEPARATE"
   ELSE
      IF EndA = StartB OR EndB = StartA THEN
         OUTPUT "TOUCH"
      ELSE
         OUTPUT "OVERLAP"
      ENDIF
   ENDIF
ENDIF
]]`,[c([10,20,20,30],'TOUCH'),c([20,30,10,20],'TOUCH'),c([30,40,10,20],'SEPARATE'),c([10,50,20,30],'OVERLAP'),c([20,30,20,30],'OVERLAP'),c([10,10,5,15],'INVALID')]),
  q('shipping-quote','H','Quote the lowest eligible courier rate','Progressive cost and conditional minimum',
    'Read positive parcel weight in kg (integer) and Remote (Boolean). Courier A always accepts and charges 600 cents plus 80 cents per kg above 3. Courier B accepts at most 10 kg and charges 350 plus 65 per kg, with 160 extra for remote delivery. Output the name A or B on line 1, then its lowest price on line 2. Choose A on ties.',
    'Start with A as the default. Compute B only if it accepts this parcel. Replace the default only for a strictly lower quote.',
    `DECLARE Kg, PriceA, PriceB, Best : INTEGER
DECLARE Remote : BOOLEAN
DECLARE Courier : STRING
INPUT Kg
INPUT Remote
[[
PriceA ← 600
IF Kg > 3 THEN
   PriceA ← PriceA + 80 * (Kg - 3)
ENDIF
Courier ← "A"
Best ← PriceA
IF Kg <= 10 THEN
   PriceB ← 350 + 65 * Kg
   IF Remote THEN
      PriceB ← PriceB + 160
   ENDIF
   IF PriceB < Best THEN
      Courier ← "B"
      Best ← PriceB
   ENDIF
ENDIF
OUTPUT Courier
OUTPUT Best
]]`,[c([2,'FALSE'],['B',480]),c([3,'TRUE'],['A',600]),c([4,'FALSE'],['B',610]),c([10,'FALSE'],['B',1000]),c([10,'TRUE'],['A',1160]),c([11,'FALSE'],['A',1240])])
];
