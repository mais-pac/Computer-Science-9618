'use strict';
const check=(signal, text)=>({signal,expected:{text}});
const l=(id,title,concept,steps,example, signal, prompt,starter,hint,solution,cases)=>({id,title,concept,steps,example,signal,prompt,starter,hint,solution,cases});
module.exports={id:'python',name:'Python',label:'Build real programs',symbol:'›_',engine:'MicroPython · browser sandbox',
 intro:'Read values, make decisions, model data, and build a small report. Learn to test what you write, not just what Python lets you type.',
 note:'This editor runs MicroPython, a small Python 3 implementation. Each run has a fresh virtual filesystem and pre-entered input lines; no pip packages, real files, or network. Use desktop CPython for full libraries and longer projects.',
 reading:['Python tutorial (W3Schools)','https://www.w3schools.com/python/default.asp'],
 references:[['9618-41-mj-2026',1,'Linear queue (A Level practical)','For after AS: trace enqueue/dequeue on paper before implementing a queue.'],['9618-43-mj-2026',1,'String arrays and bubble sort (A Level practical)','For after AS: run a small three-item sort before tackling the original file.']],
 inputs:{label:'Program input (one value per line)',value:''},
 lessons:[
 l('values','Read, convert, calculate','Python runs statements in order. `input()` always returns text; `int` converts numeric text so you can do arithmetic.',
 ['Predict the output with inputs 4 and 3.','Name values after what they mean, not where they are on screen.','Change the inputs, run again, and check your prediction.'],
 'width = int(input())\nheight = int(input())\narea = width * height\nprint(area)','4\n3',
 'Read width then height and print the rectangle’s perimeter (a number only).',
 'width = int(input())\nheight = int(input())\nprint(width * height)',
 'Walk round all four sides: width, height, width, height.',
 'width = int(input())\nheight = int(input())\nprint(2 * (width + height))',[check('4\n3','14'),check('1\n8','18')]),
 l('decisions','Make a decision','An if condition is true or false. Indentation tells Python which block to run. Pick boundary values that show what the comparison does.',
 ['Test 49, 50 and 51.','Keep the two possible outputs inside different blocks.','Use the comparison operator that includes the boundary required.'],
 `mark = int(input())
if mark >= 50:
    print("ready")
else:
    print("retry")`,'50',
 'Read a temperature. Print heater if below 18, window if above 24, and wait otherwise.',
 `temp = int(input())
if temp < 18:
    print("heater")
else:
    print("wait")`,
 'Insert an elif before else. 18 and 24 should both produce wait.',
 `temp = int(input())
if temp < 18:
    print("heater")
elif temp > 24:
    print("window")
else:
    print("wait")`,[check('17','heater'),check('18','wait'),check('24','wait'),check('25','window')]),
 l('loops','Repeat and accumulate','A running total starts once before the loop. On each iteration it combines the previous total and the next value.',
 ['Write the expected sequence of totals on paper.','Decide what happens if the loop runs zero times.','Print after the loop if you need a single answer.'],
 `total = 0
for index in range(3):
    total += int(input())
print(total)`,'2\n5\n3',
 'Read a count N followed by N integers. Print the sum of those that are positive.',
 `n = int(input())
total = 0
for index in range(n):
    value = int(input())
    total += value
print(total)`,
 'Add the value only inside an if statement. Test N = 0.',
 `n = int(input())
total = 0
for index in range(n):
    value = int(input())
    if value > 0:
        total += value
print(total)`,[check('4\n2\n-4\n5\n0','7'),check('0','0')]),
 l('functions','Work with functions','A function accepts arguments and returns a result. Printing a result and returning it to the caller are different jobs.',
 ['State what the inputs and return value mean.','Call the function with a small value you can verify.','Keep conversion and printing outside the calculation.'],
 `def square(side):
    return side * side

print(square(4))`,'3\n4',
 'Write minutes(hours, extra) to return a duration in minutes. Read hours and extra minutes, then print the result.',
 `def minutes(hours, extra):
    return extra

hours = int(input())
extra = int(input())
print(minutes(hours, extra))`,
 'There are 60 minutes in an hour. Return the sum, not the result of print.',
 `def minutes(hours, extra):
    return hours * 60 + extra

hours = int(input())
extra = int(input())
print(minutes(hours, extra))`,[check('3\n4','184'),check('0\n15','15')]),
 l('collections','Lists and dictionaries','A list stores ordered values; a dictionary maps a key to a value. To tally categories, store each category’s count under its name.',
 ['Split the input into words. Think about what an empty input produces.','Use `counts.get(key, 0)` to start an unseen key at zero.','Use sorted keys for predictable output.'],
 `words = ["red", "blue", "red"]
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1
print(counts["red"])`,'Tea juice tea',
 'Read one line of names separated by spaces. Ignore case and print each name and its count in sorted order, one pair per line.',
 `words = input().split()
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1
for word in sorted(counts):
    print(word, counts[word])`,
 'Convert the entire line to lower case before splitting.',
 `words = input().lower().split()
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1
for word in sorted(counts):
    print(word, counts[word])`,[check('Tea juice tea','juice 1\ntea 2'),check('','')]),
 l('files','Use text files safely','A text file is a stream of lines. `with` closes the file automatically. A blank line and the end of a file are not the same thing.',
 ['Create a tiny virtual file so you know every line.','Loop over lines, then strip whitespace.','Test the same function with an empty or all-blank file.'],
 `with open("log.txt", "w") as f:
    f.write("12\\n\\n4\\n")
with open("log.txt", "r") as f:
    for line in f:
        print(repr(line.rstrip()))`,'12 4 7',
 'Read a line of space-separated integers. Save one per line in readings.txt, then read the file and print their sum. An empty input should print 0.',
 `items = input().split()
with open("readings.txt", "w") as f:
    for item in items:
        f.write(item + "\\n")
# Read readings.txt and print the total`,
 'Open the file for reading after the first with block. Convert each line before adding.',
 `items = input().split()
with open("readings.txt", "w") as f:
    for item in items:
        f.write(item + "\\n")
total = 0
with open("readings.txt", "r") as f:
    for line in f:
        total += int(line.strip())
print(total)`,[check('12 4 7','23'),check('','0')]),
 l('objects','Model a thing with a class','A class defines how objects are created and what they do. Each object holds its own state, and a method updates or reads that state.',
 ['Pick what state each counter needs.','Initialize the state inside `__init__`.','Create two counters and change only one. Test that the other retains its value.'],
 `class Counter:
    def __init__(self):
        self.value = 0

    def add(self, amount):
        self.value += amount

first = Counter()
first.add(3)
print(first.value)`,'2\n7',
 'Read two integers. Add the first to one Counter and the second to a different Counter. Output their values on separate lines.',
 `class Counter:
    def __init__(self):
        self.value = 0

    def add(self, amount):
        self.value += amount

first = Counter()
first.add(int(input()))
print(first.value)`,
 'Instantiate Counter a second time. Do not assign second = first, which just creates another name for the same object.',
 `class Counter:
    def __init__(self):
        self.value = 0

    def add(self, amount):
        self.value += amount

first = Counter()
second = Counter()
first.add(int(input()))
second.add(int(input()))
print(first.value)
print(second.value)`,[check('2\n7','2\n7'),check('0\n-1','0\n-1')]),
 l('report','Challenge: a reading report','Combine input, lists, a function, and a clear rule for empty data. Separate the calculation from the interface so it is easier to test.',
 ['Describe an example and an empty case before writing code.','Create a list of non-negative integer readings.','Find the count, minimum and maximum; never call min or max on an empty list.'],
 `def summary(values):
    if not values:
        return "no readings"
    return f"{len(values)} {min(values)} {max(values)}"

print(summary([3, 5, 2]))`,'3 -4 5 2',
 'Given one line of integers, ignore negatives and output count, minimum and maximum, separated by spaces. If none remain, output no readings.',
 `def summary(values):
    return f"{len(values)} {min(values)} {max(values)}"

values = list(map(int, input().split()))
print(summary(values))`,
 'Filter values before passing them to summary. Test zero as a reading, not a missing value.',
 `def summary(values):
    if not values:
        return "no readings"
    return f"{len(values)} {min(values)} {max(values)}"

values = [int(item) for item in input().split()]
print(summary([value for value in values if value >= 0]))`,[check('3 -4 5 2','3 2 5'),check('-10 -4','no readings'),check('0','1 0 0')])
 ]};
module.exports.extension={title:'Turn a study log into a report',steps:[
  'Sketch a format for one subject and duration per line. Write a function that accepts the lines and returns totals per subject.',
  'Decide what to do with blank and invalid lines. Keep that rule explicit and test it with a tiny virtual file.',
  'Display the totals in a consistent order. Change the data twice and check expected results before you run it.'
]};
