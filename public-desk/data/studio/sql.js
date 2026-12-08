/* Original examples for the Study Desk's in-memory SQLite workshop. */
'use strict';
const seed = `PRAGMA foreign_keys = ON;
CREATE TABLE Track (ID INTEGER PRIMARY KEY, Name TEXT NOT NULL UNIQUE);
CREATE TABLE Project (
    ID INTEGER PRIMARY KEY,
    Title TEXT NOT NULL,
    TrackID INTEGER NOT NULL REFERENCES Track(ID),
    Hours INTEGER CHECK (Hours >= 0)
);
INSERT INTO Track VALUES (1, 'Web'), (2, 'Data'), (3, 'Robotics'), (4, 'Design');
INSERT INTO Project VALUES (10, 'Map', 1, 4), (11, 'Garden', 2, 7),
    (12, 'Lamp', 3, 5), (13, 'Archive', 2, 2), (14, 'Clock', 3, NULL);`;
const lesson=(id,title,concept,steps,example,prompt,starter,hint,solution,rows)=>({id,title,concept,steps,example,prompt,starter,hint,solution,cases:[{expected:{rows}}]});
module.exports={id:'sql',name:'SQL',label:'Databases',symbol:'▤',engine:'SQLite · browser sandbox',
  intro:'Design a table, ask a precise question, and verify what changed. Concepts transfer to MySQL and other relational databases; the editor runs SQLite.',
  note:'The database is reset to the Workshop fixture for each run. SQLite uses TEXT and ISO date strings; MySQL has its own types, date functions and constraint rules. Inspect the actual dialect on real projects.',
  references:[['9618-11-mj-2026',4,'Borrowing database', 'Use the table definitions to identify the keys before you try the query.'],['9618-13-mj-2025',6,'Pen shop: INSERT and GROUP BY','Write down what one output row represents before grouping.']],
  reading:['MySQL tutorial (W3Schools)','https://www.w3schools.com/mysql/default.asp'],
  inputs:{label:'Database setup (SQL)',value:seed},
  lessons:[
    lesson('select','Rows, columns and SELECT','A row is one project. A column is one property of every project. Project.ID identifies a row; its title need not.',
      ['Find the table after `FROM`.','Use `SELECT` to list the columns you want to see.','Add `ORDER BY` when the order is part of the question. Without it, don’t promise an order.'],
      'SELECT ID, Title FROM Project ORDER BY ID;',
      'Return only the project titles in alphabetical order.',
      'SELECT Title\nFROM Project\n-- Add the ordering clause below\n;',
      'Sort on Title. ASC is the default direction. The output only needs one column.',
      'SELECT Title FROM Project ORDER BY Title;', [['Archive'],['Clock'],['Garden'],['Lamp'],['Map']]),
    lesson('where','Filter with WHERE','The `WHERE` clause tests each row. `>=` includes the boundary; `>` excludes it. A row with NULL hours does not pass numeric comparisons.',
      ['Predict which titles have at least 4 hours.','Filter first, then order the surviving rows.','Check an exact-boundary example such as Map (4 hours).'],
      'SELECT Title, Hours FROM Project WHERE Hours >= 4 ORDER BY Hours DESC;',
      'Return Title and Hours for projects with more than 4 hours. Put the longest first.',
      'SELECT Title, Hours FROM Project\nWHERE Hours >= 4\nORDER BY Hours DESC;',
      'More than is strict; use > instead of >=.',
      'SELECT Title, Hours FROM Project WHERE Hours > 4 ORDER BY Hours DESC;', [['Garden',7],['Lamp',5]]),
    lesson('missing','Unknown values and NULL','NULL means no value was recorded. It is not zero, an empty string, or the text “NULL”.',
      ['Check the blank cell for Clock.','Use `IS NULL` to find missing values.','Use `COALESCE` only for presentation if a replacement is appropriate.'],
      'SELECT Title, COALESCE(Hours, 0) AS DisplayHours FROM Project ORDER BY ID;',
      'Return the title of each project whose hours have not been recorded.',
      'SELECT Title FROM Project\nWHERE Hours = NULL\nORDER BY Title;',
      'Comparing with = NULL returns unknown. Use IS NULL.',
      'SELECT Title FROM Project WHERE Hours IS NULL ORDER BY Title;', [['Clock']]),
    lesson('group','Aggregate and group','An aggregate reduces many rows to one measure. `GROUP BY` runs that reduction separately for each group.',
      ['Choose a key for each result row: here, a track ID.','Count rows with `COUNT(*)`; `COUNT(Hours)` only counts recorded hours.','Check how many rows remain after grouping.'],
      'SELECT TrackID, COUNT(*) AS Projects FROM Project GROUP BY TrackID ORDER BY TrackID;',
      'For each track represented in Project, return TrackID and the count of projects with recorded hours. Sort by TrackID.',
      'SELECT TrackID, COUNT(*) FROM Project\nGROUP BY TrackID ORDER BY TrackID;',
      'Clock still belongs to Robotics, but its Hours value should not be counted.',
      'SELECT TrackID, COUNT(Hours) FROM Project GROUP BY TrackID ORDER BY TrackID;', [[1,1],[2,2],[3,1]]),
    lesson('join','Join two tables with keys','TrackID is a foreign key. A join follows it back to Track.ID, so you can show the track name without duplicating it in Project.',
      ['Name the tables with short aliases.','Match the foreign key to the key it references.','Select and qualify the columns you need, then filter.'],
      `SELECT P.Title, T.Name
FROM Project AS P INNER JOIN Track AS T ON P.TrackID = T.ID
ORDER BY P.Title;`,
      'Return Title and track name for Data projects, in alphabetical order by project title.',
      `SELECT P.Title, T.Name
FROM Project AS P INNER JOIN Track AS T ON P.TrackID = T.ID
ORDER BY P.Title;`,
      'Filter on T.Name. Use single quotes for a text value such as Data.',
      `SELECT P.Title, T.Name FROM Project AS P
JOIN Track AS T ON P.TrackID = T.ID
WHERE T.Name = 'Data' ORDER BY P.Title;`, [['Archive','Data'],['Garden','Data']]),
    lesson('write','Change only the intended rows','INSERT adds a row. UPDATE changes rows that match its condition. A transaction makes related changes succeed or fail together.',
      ['Preview the exact row with a `SELECT` using its key.','Use `UPDATE … SET` with that same `WHERE`.','Inspect the changed row after the transaction. Try an invalid TrackID to see the foreign-key rule.'],
      `BEGIN;
UPDATE Project SET Hours = 3 WHERE ID = 14;
COMMIT;
SELECT Title, Hours FROM Project WHERE ID = 14;`,
      'Record 6 hours for Clock and return the title and hours of Clock and Lamp in ID order. Leave Lamp unchanged.',
      `BEGIN;
-- Update only ID 14
COMMIT;
SELECT Title, Hours FROM Project WHERE ID IN (12, 14) ORDER BY ID;`,
      'Only one row needs a change. Use its ID, not TrackID, in the UPDATE condition.',
      `BEGIN;
UPDATE Project SET Hours = 6 WHERE ID = 14;
COMMIT;
SELECT Title, Hours FROM Project WHERE ID IN (12, 14) ORDER BY ID;`, [['Lamp',5],['Clock',6]]),
    lesson('dashboard','Challenge: a track report','Build a report that includes even the track with no projects. Design the output first, then choose a join and decide what zero means.',
      ['Write down the expected row for an empty track.','Keep each Track row with a left join; the absent Project fields will be NULL.','Count `P.ID`, not the result rows. Replace a missing sum with zero for presentation.'],
      `SELECT T.Name, P.Title FROM Track T LEFT JOIN Project P
ON T.ID = P.TrackID ORDER BY T.ID, P.ID;`,
      'Return Name, project count, and total recorded hours for every track, including Design. Use Track ID order. Total hours is zero when none are recorded.',
      `SELECT T.Name, COUNT(*) FROM Track T
LEFT JOIN Project P ON T.ID = P.TrackID
GROUP BY T.ID, T.Name ORDER BY T.ID;`,
      'COUNT(P.ID) ignores the synthetic empty row from LEFT JOIN. Wrap SUM(P.Hours) in COALESCE(…, 0).',
      `SELECT T.Name, COUNT(P.ID), COALESCE(SUM(P.Hours), 0)
FROM Track T LEFT JOIN Project P ON T.ID = P.TrackID
GROUP BY T.ID, T.Name ORDER BY T.ID;`, [['Web',1,4],['Data',2,9],['Robotics',2,5],['Design',0,0]])
  ]};
// This second dataset has no projects at all. Checking it separates a real query from memorized rows.
module.exports.lessons.at(-1).cases.push({setup:seed+'\nDELETE FROM Project;',expected:{rows:[['Web',0,0],['Data',0,0],['Robotics',0,0],['Design',0,0]]}});
module.exports.extension={title:'Build a small lending database',steps:[
  'Create Item, Member and Loan tables with keys and a return date that can be NULL.',
  'Seed examples for a member with no loans, a returned loan and a current loan. Describe one row in each table before inserting.',
  'Use a LEFT JOIN to show each member and their count of current loans. Verify the empty case and try an invalid member ID.'
]};
