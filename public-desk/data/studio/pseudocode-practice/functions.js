'use strict';
const { q, c } = require('./exercise');
module.exports = [
  q('return-perimeter','E','Return a perimeter','A return value is not the same as OUTPUT',
    'Complete the function Perimeter(SideA, SideB) so it returns the perimeter of a rectangle. The supplied main program reads two positive integers and outputs the return value.',
    'The function should use `RETURN`, not `OUTPUT`. Remember that each side length occurs twice.',
    `FUNCTION Perimeter(BYVAL SideA : INTEGER, BYVAL SideB : INTEGER) RETURNS INTEGER
   [[
   RETURN 2 * (SideA + SideB)
   ]]
ENDFUNCTION
DECLARE L, W : INTEGER
INPUT L
INPUT W
OUTPUT Perimeter(L, W)`,[c([8,3],22),c([1,1],4),c([4,10],28)]),
  q('return-even','E','Use a Boolean return value','A predicate as a function',
    'Implement IsEven(N), returning TRUE for even integers and FALSE otherwise. The test harness (the code below the function) reads an integer and outputs what your function returns. Include zero and negatives.',
    'An integer is even exactly when its remainder on division by 2 equals 0.',
    `FUNCTION IsEven(N : INTEGER) RETURNS BOOLEAN
   [[
   RETURN N MOD 2 = 0
   ]]
ENDFUNCTION
DECLARE Number : INTEGER
INPUT Number
OUTPUT IsEven(Number)`,[c(0,'TRUE'),c(-4,'TRUE'),c(-3,'FALSE'),c(9,'FALSE')]),
  q('call-banner','E','Print a banner with a procedure','CALL rather than assigning a result',
    'Complete Announce(Label) to print `READY: ` followed by Label on the same line. The main program reads two labels and calls it once for each in input order.',
    'Use `OUTPUT` inside the procedure. Its parameter is a local value and no return is needed.',
    `PROCEDURE Announce(Label : STRING)
   [[
   OUTPUT "READY: ", Label
   ]]
ENDPROCEDURE
DECLARE FirstLabel, SecondLabel : STRING
INPUT FirstLabel
INPUT SecondLabel
CALL Announce(FirstLabel)
CALL Announce(SecondLabel)`,[c(['Room 1','Hall'],['READY: Room 1','READY: Hall']),c(['x','x'],['READY: x','READY: x']),c(['B','a'],['READY: B','READY: a'])]),
  q('call-byvalue','E','Do not overwrite the caller','A BYVAL formal parameter is a copy',
    'Complete SquareAndShow so it changes its local parameter to its square and outputs that square. The main code then outputs the original input on the next line; it must be unchanged.',
    'Assignment to a `BYVAL` parameter changes only the local copy.',
    `PROCEDURE SquareAndShow(BYVAL Value : INTEGER)
   [[
   Value ← Value * Value
   OUTPUT Value
   ]]
ENDPROCEDURE
DECLARE Reading : INTEGER
INPUT Reading
CALL SquareAndShow(Reading)
OUTPUT Reading`,[c(3,[9,3]),c(-6,[36,-6]),c(0,[0,0])]),
  q('call-byref','E','Update the caller’s counter','A BYREF parameter refers to the original variable',
    'Complete AddOne so that it increments the caller’s counter by 1 using BYREF and produces no output itself. The main program calls it twice and outputs the updated counter.',
    'The parameter is already a reference to the caller’s variable. Assign directly to it.',
    `PROCEDURE AddOne(BYREF Counter : INTEGER)
   [[
   Counter ← Counter + 1
   ]]
ENDPROCEDURE
DECLARE Count : INTEGER
INPUT Count
CALL AddOne(Count)
CALL AddOne(Count)
OUTPUT Count`,[c(7,9),c(-2,0),c(0,2)]),
  q('clamp-value','M','Clamp a reading to a range','Return from every branch',
    'Implement Clamp(Value, Lower, Upper), where Lower ≤ Upper. Return the nearest bound when the value is outside the range, otherwise return Value. The main program reads the three integers in that order and outputs the result.',
    'Return early for each out-of-range case and return the original value if neither applies.',
    `FUNCTION Clamp(Value : INTEGER, Lower : INTEGER, Upper : INTEGER) RETURNS INTEGER
   [[
   IF Value < Lower THEN
      RETURN Lower
   ENDIF
   IF Value > Upper THEN
      RETURN Upper
   ENDIF
   RETURN Value
   ]]
ENDFUNCTION
DECLARE Reading, Lo, Hi : INTEGER
INPUT Reading
INPUT Lo
INPUT Hi
OUTPUT Clamp(Reading, Lo, Hi)`,[c([-9,-3,4],-3),c([4,-3,4],4),c([99,-3,4],4),c([3,2,7],3),c([9,5,5],5)]),
  q('split-change','M','Return two results through parameters','Mix BYVAL with two BYREF outputs',
    'Complete SplitChange. Its input Cents is a non-negative integer. Set Coins to the number of whole 25-cent coins, and Leftover to the remaining cents. The harness prints Coins and Leftover on separate lines.',
    'The single input is passed by value; the two outputs are passed by reference. Use `DIV` and `MOD` with 25.',
    `PROCEDURE SplitChange(BYVAL Cents : INTEGER, BYREF Coins : INTEGER, BYREF Leftover : INTEGER)
   [[
   Coins ← Cents DIV 25
   Leftover ← Cents MOD 25
   ]]
ENDPROCEDURE
DECLARE Cents, Coins, Leftover : INTEGER
INPUT Cents
CALL SplitChange(Cents, Coins, Leftover)
OUTPUT Coins
OUTPUT Leftover`,[c(101,[4,1]),c(75,[3,0]),c(24,[0,24]),c(0,[0,0])]),
  q('title-code','M','Make a short title code','Function with safe string slicing',
    'Implement TitleCode: return the first three characters of Name in uppercase, or all of Name in uppercase if shorter. The main program reads two non-empty titles and outputs their codes on separate lines.',
    'Check the length before calling `LEFT`. Each call has its own parameter value.',
    `FUNCTION TitleCode(Name : STRING) RETURNS STRING
   [[
   IF LENGTH(Name) < 3 THEN
      RETURN TO_UPPER(Name)
   ENDIF
   RETURN TO_UPPER(LEFT(Name, 3))
   ]]
ENDFUNCTION
DECLARE A, B : STRING
INPUT A
INPUT B
OUTPUT TitleCode(A)
OUTPUT TitleCode(B)`,[c(['ox','Camel'],['OX','CAM']),c(['abc','x'],['ABC','X']),c(['Deer','OWL'],['DEE','OWL'])]),
  q('apply-discount','M','Compose a discount calculation','Call one function from another',
    'Complete Payable(Cents, Member). The provided Discount(Cents) returns 10% rounded down to whole cents. Apply it only for members whose bill is at least 2000 cents. The harness reads a non-negative integer bill and Boolean membership, then outputs the amount due in cents.',
    'Call `Discount` in an expression. Subtract its returned value from Cents only for an eligible member.',
    `FUNCTION Discount(Cents : INTEGER) RETURNS INTEGER
   RETURN Cents DIV 10
ENDFUNCTION
FUNCTION Payable(Cents : INTEGER, Member : BOOLEAN) RETURNS INTEGER
   [[
   IF Member AND Cents >= 2000 THEN
      RETURN Cents - Discount(Cents)
   ENDIF
   RETURN Cents
   ]]
ENDFUNCTION
DECLARE Bill : INTEGER
DECLARE Member : BOOLEAN
INPUT Bill
INPUT Member
OUTPUT Payable(Bill, Member)`,[c([1999,'TRUE'],1999),c([2000,'TRUE'],1800),c([2349,'TRUE'],2115),c([2349,'FALSE'],2349)]),
  q('increment-slot','M','Pass a single array cell by reference','BYREF can update an element, not an expression',
    'Read four integer readings, then two valid indices (1–4). Complete AddFive to increase its BYREF parameter by 5. The harness calls it with each selected array element, then prints all readings in order. If the indices match, that selected reading increases by 10.',
    'Use the parameter in the procedure rather than naming the main program’s array. A real element like `Readings[A]` can be passed by reference.',
    `PROCEDURE AddFive(BYREF Reading : INTEGER)
   [[
   Reading ← Reading + 5
   ]]
ENDPROCEDURE
DECLARE Readings : ARRAY[1:4] OF INTEGER
DECLARE A, B, I : INTEGER
FOR I ← 1 TO 4
   INPUT Readings[I]
NEXT I
INPUT A
INPUT B
CALL AddFive(Readings[A])
CALL AddFive(Readings[B])
FOR I ← 1 TO 4
   OUTPUT Readings[I]
NEXT I`,[c([1,2,3,4,1,4],[6,2,3,9]),c([-9,0,3,4,1,1],[1,0,3,4]),c([0,0,0,0,2,3],[0,5,5,0])]),
  q('range-of-three','M','Return the range using helpers','Use multiple nested function calls',
    'Complete RangeOfThree(A, B, C) using both supplied functions Larger(X, Y) and Smaller(X, Y). Return the largest value minus the smallest. The harness supplies three signed integers.',
    'Combine two calls to Larger to get the largest of three, then do the same with Smaller for the minimum.',
    `FUNCTION Larger(X : INTEGER, Y : INTEGER) RETURNS INTEGER
   IF X > Y THEN
      RETURN X
   ENDIF
   RETURN Y
ENDFUNCTION
FUNCTION Smaller(X : INTEGER, Y : INTEGER) RETURNS INTEGER
   IF X < Y THEN
      RETURN X
   ENDIF
   RETURN Y
ENDFUNCTION
FUNCTION RangeOfThree(A : INTEGER, B : INTEGER, C : INTEGER) RETURNS INTEGER
   [[
   RETURN Larger(Larger(A, B), C) - Smaller(Smaller(A, B), C)
   ]]
ENDFUNCTION
DECLARE A, B, C : INTEGER
INPUT A
INPUT B
INPUT C
OUTPUT RangeOfThree(A, B, C)`,[c([-11,-4,-1],10),c([4,4,4],0),c([8,-4,2],12),c([2,8,-4],12)]),
  q('monthly-days','H','Validate a calendar date','Separate range check from month-length calculation',
    'Implement DaysInMonth(Month, Year) and ValidDate(Day, Month, Year). Assume Year is positive. Return FALSE for invalid months and for days outside the month’s 1-based range. Use the Gregorian leap rule: divisible by 4 except century years unless divisible by 400. The harness reads day, month and year and outputs a Boolean.',
    'Check the month range before calling DaysInMonth. Keep the leap-year logic and month-length rules together in that function.',
    `FUNCTION DaysInMonth(Month : INTEGER, Year : INTEGER) RETURNS INTEGER
   [[
   CASE OF Month
      2:
         IF Year MOD 400 = 0 OR (Year MOD 4 = 0 AND Year MOD 100 <> 0) THEN
            RETURN 29
         ENDIF
         RETURN 28
      4: RETURN 30
      6: RETURN 30
      9: RETURN 30
      11: RETURN 30
      OTHERWISE: RETURN 31
   ENDCASE
   ]]
ENDFUNCTION
FUNCTION ValidDate(Day : INTEGER, Month : INTEGER, Year : INTEGER) RETURNS BOOLEAN
   [[
   IF Month < 1 OR Month > 12 THEN
      RETURN FALSE
   ENDIF
   RETURN Day >= 1 AND Day <= DaysInMonth(Month, Year)
   ]]
ENDFUNCTION
DECLARE Day, Month, Year : INTEGER
INPUT Day
INPUT Month
INPUT Year
OUTPUT ValidDate(Day, Month, Year)`,[c([29,2,2000],'TRUE'),c([29,2,1900],'FALSE'),c([30,4,2025],'TRUE'),c([31,4,2025],'FALSE'),c([0,5,2025],'FALSE'),c([1,13,2025],'FALSE')]),
  q('two-account-transfer','H','Move credit between two balances','Conditional update of two BYREF variables',
    'Complete Transfer. Move Amount from Source to Destination only if Amount is positive, Source has enough and Destination would not exceed 500. Both balances start at 0–500. Set the BYREF flag Accepted to TRUE on success and FALSE otherwise. On failure change neither balance. The harness outputs Accepted, Source and Destination on separate lines.',
    'Test all conditions before either assignment so a rejected transfer cannot partially change the balances.',
    `PROCEDURE Transfer(BYVAL Amount : INTEGER, BYREF Source : INTEGER, BYREF Destination : INTEGER, BYREF Accepted : BOOLEAN)
   [[
   Accepted ← Amount > 0 AND Amount <= Source AND Destination + Amount <= 500
   IF Accepted THEN
      Source ← Source - Amount
      Destination ← Destination + Amount
   ENDIF
   ]]
ENDPROCEDURE
DECLARE Amount, A, B : INTEGER
DECLARE Accepted : BOOLEAN
INPUT A
INPUT B
INPUT Amount
CALL Transfer(Amount, A, B, Accepted)
OUTPUT Accepted
OUTPUT A
OUTPUT B`,[c([50,450,50],['TRUE',0,500]),c([40,450,50],['FALSE',40,450]),c([50,490,20],['FALSE',50,490]),c([50,50,0],['FALSE',50,50]),c([50,50,-5],['FALSE',50,50])]),
  q('route-best-leg','H','Choose the best adjacent pair','Decompose a scoring rule and a sliding search',
    'Read a target integer and six signed readings. Implement PairError(A, B, Target) to return the absolute difference between the pair total and Target. Implement Locate(Target) to use PairError to find the earliest adjacent pair with the lowest error in the global array. Output the 1-based start index and then the error, each on its own line.',
    'Compute the absolute error with a sign check. The last pair starts at index 5, not 6. Keep the first pair when errors tie.',
    `DECLARE Readings : ARRAY[1:6] OF INTEGER
FUNCTION PairError(A : INTEGER, B : INTEGER, Target : INTEGER) RETURNS INTEGER
   DECLARE Difference : INTEGER
   [[
   Difference ← A + B - Target
   IF Difference < 0 THEN
      RETURN -Difference
   ENDIF
   RETURN Difference
   ]]
ENDFUNCTION
FUNCTION Locate(Target : INTEGER) RETURNS INTEGER
   DECLARE Best, BestError, ErrorHere, I : INTEGER
   [[
   Best ← 1
   BestError ← PairError(Readings[1], Readings[2], Target)
   FOR I ← 2 TO 5
      ErrorHere ← PairError(Readings[I], Readings[I + 1], Target)
      IF ErrorHere < BestError THEN
         Best ← I
         BestError ← ErrorHere
      ENDIF
   NEXT I
   RETURN Best
   ]]
ENDFUNCTION
DECLARE I, Target, Best : INTEGER
INPUT Target
FOR I ← 1 TO 6
   INPUT Readings[I]
NEXT I
Best ← Locate(Target)
OUTPUT Best
OUTPUT PairError(Readings[Best], Readings[Best + 1], Target)`,[c([8,0,1,2,1,3,6],[5,1]),c([7,3,4,3,0,0,9],[1,0]),c([-3,-9,-5,1,0,7,8],[2,1])])
];
