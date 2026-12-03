window.COURSE_UNITS ||= [];

window.COURSE_UNITS.push({
  "id": "first-program",
  "phase": "foundations",
  "title": "Your first Python program",
  "summary": "Get comfortable with the terminal, run a script, and save a working version with Git.",
  "minutes": 65,
  "objectives": [
    "Find your project folder from a terminal.",
    "Run Python 3.11 or newer and interpret a simple traceback.",
    "Use a variable, a conditional, and a loop.",
    "Review and save a local Git commit."
  ],
  "sections": [
    {
      "title": "The editor, terminal, and interpreter have different jobs",
      "body": "<p>Use a computer for the coding labs. A text editor saves your instructions as a file. The terminal starts programs and shows their output. Python is the interpreter that reads the instructions in a <code>.py</code> file and runs them. Open a terminal from your editor or use PowerShell on Windows and Terminal on macOS or Linux.</p><p>A terminal has a current working folder. When you type <code>python3 status.py</code>, it looks for <code>status.py</code> in that folder unless you give a different path. On macOS/Linux check your folder with <code>pwd</code> and list its contents with <code>ls</code>. In PowerShell use <code>Get-Location</code> and <code>Get-ChildItem</code>. Change folders with <code>cd folder-name</code>.</p>"
    },
    {
      "title": "Set up a folder you own",
      "body": "<p>Install Python from the official downloads page or your platform's package manager. Use Python 3.11 or newer. Install Git from its official site or your package manager. Close and reopen the terminal if it cannot find a program you just installed.</p><pre><code># macOS or Linux\npython3 --version\ngit --version\nmkdir ai-engineering-lab\ncd ai-engineering-lab</code></pre><pre><code># Windows PowerShell\npy -3 --version\ngit --version\nmkdir ai-engineering-lab\ncd ai-engineering-lab</code></pre><p>If <code>py</code> is unavailable but <code>python --version</code> shows Python 3.11 or newer, use <code>python</code> instead. In later instructions, <code>python3</code> refers to the executable you verified. Use your editor to create plain-text files in this folder. Save a Python file with its <code>.py</code> extension and check your editor has not appended <code>.txt</code>.</p>"
    },
    {
      "title": "Read a program as a sequence of decisions",
      "body": "<p>A variable is a name you give a value. A string is text in quotes. A list holds several values in order. A <code>for</code> loop runs its indented block once per item. An <code>if</code> statement tests a condition and picks which code to run. Python uses indentation to decide which lines belong inside the block. Use four spaces for this course.</p><pre><code>jobs = [\"queued\", \"done\"]\nfor job in jobs:\n    if job == \"done\":\n        print(\"Ready\")\n    else:\n        print(\"Waiting\")</code></pre><p>The first pass assigns <code>\"queued\"</code> to <code>job</code>, so Python prints <code>Waiting</code>. The second pass prints <code>Ready</code>. One equals sign assigns a value. Two equals signs compare values. <code>print()</code> shows a result on your screen. Later, you will return results to other parts of a program instead of printing every value.</p>"
    },
    {
      "title": "Read mistakes from the bottom up",
      "body": "<p>If a Python run fails, start with the final line. A <code>NameError</code> usually means Python could not find a name you used. An <code>IndentationError</code> points to a block that cannot be parsed. A <code>SyntaxError</code> can be caused by a missing colon, quote, or parenthesis, sometimes on the line above the location Python marks. Fix one issue and rerun the command. The terminal reporting a file cannot be opened usually means the path is wrong, so list the current folder before changing any code.</p>"
    },
    {
      "title": "Git records a local checkpoint",
      "body": "<p>In your own new project folder, <code>git init</code> creates a repository. Your saved files are the working tree. <code>git add status.py</code> selects the current version of that file for the next commit. <code>git diff --staged</code> shows what will be saved. <code>git commit</code> records that snapshot and its message. A commit stays on your computer until you explicitly send it to a remote repository.</p><pre><code>git init\ngit status\ngit add status.py\ngit diff --staged\ngit commit -m \"Report task status\"\ngit log --oneline -1</code></pre><p>If Git requests an identity, set the name and email you want on commits using <code>git config --local user.name \"Your Name\"</code> and <code>git config --local user.email \"you@example.com\"</code> in this repository. Replace the examples with your intended identity. Never commit passwords, API keys, or virtual environments. Publish only when you intend to share your work.</p>"
    }
  ],
  "lab": {
    "title": "Build a task-status reporter",
    "steps": [
      "In your project folder, create <code>status.py</code> and copy the starter.",
      "Inside the loop, use <code>if</code>, <code>elif</code>, and <code>else</code> to print <code>Waiting</code> for <code>queued</code>, <code>Ready</code> for <code>done</code>, and <code>Unknown</code> for any other status.",
      "Run <code>python3 status.py</code> on macOS/Linux or <code>py -3 status.py</code> on Windows. Compare all three output lines.",
      "Save the working file in a Git commit using the commands in the notes."
    ],
    "starter": "statuses = [\"queued\", \"done\", \"paused\"]\n\nfor status in statuses:\n    # TODO: replace this line with the three-way decision.\n    print(status)\n",
    "solution": "statuses = [\"queued\", \"done\", \"paused\"]\n\nfor status in statuses:\n    if status == \"queued\":\n        print(\"Waiting\")\n    elif status == \"done\":\n        print(\"Ready\")\n    else:\n        print(\"Unknown\")\n",
    "verify": "The script prints Waiting, Ready, and Unknown on separate lines in that order. A run with an empty list prints nothing and exits successfully. git log --oneline -1 shows your checkpoint."
  },
  "exercises": [
    {
      "prompt": "Add a fourth status of done. Predict what changes, then run the script.",
      "hint": "Each list item gets one loop pass.",
      "answer": "The fourth line is Ready. The previous three lines stay in their original order."
    },
    {
      "prompt": "Replace the list with an empty list. Predict what prints.",
      "hint": "The loop takes values from the list.",
      "answer": "Nothing prints. A for loop over an empty list executes zero times."
    },
    {
      "prompt": "Edit the first label to In queue and review the change before committing.",
      "hint": "Use git diff before staging, then git diff --staged after staging.",
      "answer": "git diff shows the working-tree edit first. After git add status.py, git diff --staged shows what the next commit will record."
    }
  ],
  "quiz": [
    {
      "prompt": "A file named status.py exists, but your command says it cannot find the file. What should you check first?",
      "options": [
        "Whether you are in the folder that contains the file",
        "Whether you used print()",
        "Whether the computer has a GitHub account"
      ],
      "correct": 0,
      "explanation": "A relative filename is resolved against your terminal’s current working folder. Inspect the folder and either move there or provide a path."
    },
    {
      "prompt": "Which expression compares two values?",
      "options": [
        "status = 'done'",
        "status == 'done'",
        "print(status)"
      ],
      "correct": 1,
      "explanation": "The double equals evaluates to a Boolean. A single equals assigns a value."
    },
    {
      "prompt": "What does a for loop over three list items do?",
      "options": [
        "Runs its body three times in list order",
        "Runs only when all items match",
        "Copies the file three times"
      ],
      "correct": 0,
      "explanation": "The body processes one item at a time. An empty list produces zero loop iterations."
    },
    {
      "prompt": "What is saved by git commit after git add?",
      "options": [
        "All files on the computer",
        "Only the staged snapshot in the local repo",
        "A public copy on GitHub automatically"
      ],
      "correct": 1,
      "explanation": "A commit records what is staged. Publishing a local commit is a separate operation."
    }
  ],
  "resources": [
    {
      "label": "Get Python",
      "url": "https://www.python.org/downloads/"
    },
    {
      "label": "Python tutorial",
      "url": "https://docs.python.org/3/tutorial/"
    },
    {
      "label": "Git tutorial",
      "url": "https://git-scm.com/docs/gittutorial"
    }
  ],
  "deliverable": "A runnable status.py program plus one local Git commit. Explain, out loud, how the loop picks each of its three outputs."
});

window.COURSE_UNITS.push({
  "id": "python-data",
  "phase": "foundations",
  "title": "Python, JSON, and tests",
  "summary": "Turn raw records into a reliable result and protect your logic with tests.",
  "minutes": 75,
  "objectives": [
    "Read lists, dictionaries, and nested data.",
    "Split a program into a function and a file-reading layer.",
    "Parse JSON and handle malformed files.",
    "Test empty, normal, and imperfect input."
  ],
  "sections": [
    {
      "title": "A record has names as well as values",
      "body": "<p>List order is useful for a queue of tasks. Inside each task, a dictionary is more useful. Its keys name facts like a title or status. <code>task[\"status\"]</code> gets a required key and raises <code>KeyError</code> if it is missing. <code>task.get(\"status\")</code> gives <code>None</code> when the key is absent. Choose based on your data policy. A missing field could be an error, a default, or a record you count and skip.</p><pre><code>task = {\"title\": \"Read lesson\", \"status\": \"queued\"}\nprint(task[\"title\"])        # Read lesson\nprint(task.get(\"priority\")) # None</code></pre><p>In our lab a record lacking a valid status does not match any status. A top-level value that is not a list is a file error. Making that distinction means a few bad rows need not erase the entire result.</p>"
    },
    {
      "title": "A string of JSON is not yet a list",
      "body": "<p>JSON is a text format for exchanging structured data. Read text from a file, then give it to <code>json.loads</code>. JSON arrays become Python lists and objects become dictionaries. The JSON literals <code>true</code>, <code>false</code>, and <code>null</code> become Python's <code>True</code>, <code>False</code>, and <code>None</code>. Syntax that parses can still have the wrong shape. Always check the shape your program needs.</p><pre><code>import json\n\nraw = '[{\"status\": \"queued\"}]'\nrecords = json.loads(raw)\nprint(records[0][\"status\"])</code></pre><p><code>json.dumps</code> performs the reverse operation and returns text. <code>Path(__file__).with_name(\"tasks.json\")</code> finds the data file beside your script. This choice lets you run the script from a different terminal folder and still locate the same data.</p>"
    },
    {
      "title": "Give data in and return a value out",
      "body": "<p>A function groups related logic. Parameters are names for the values it receives. Calling <code>count_status(tasks, \"queued\")</code> supplies a collection and a status. <code>return</code> sends the resulting count back to the caller, which can choose to print it, store it, or include it in an API response. A function that reads no files and writes no output is easier to reuse and test.</p><p>In the starter, a caller runs below <code>if __name__ == \"__main__\":</code>. That block runs when you execute the script directly. It does not run when another file imports the functions, which helps tests import your code without opening a file automatically.</p>"
    },
    {
      "title": "Tests express examples you care about",
      "body": "<p>A test arranges input, calls your function, and checks the result. <code>assertEqual(actual, expected)</code> tells you what differed if an example fails. Test an ordinary case first. Add an empty case and another case that would have broken a weaker implementation. A passing test suite gives evidence about the behavior it covers. Make the expected value specific so a constant result cannot accidentally pass every test.</p><p>Handle errors close to where they can occur. File access can raise <code>OSError</code>, invalid encoding can raise <code>UnicodeError</code>, and invalid JSON raises <code>JSONDecodeError</code>, a kind of <code>ValueError</code>. The lab shows a concise message when it cannot load a valid file. This gives you and future API callers a clearer failure than a mysterious count of zero.</p>"
    },
    {
      "title": "A small regression routine",
      "body": "<p>Run the starter tests before implementation and expect failures. Implement the function, run the same tests again, and inspect the output. Change a fixture to represent a new case only when you can explain the expected behavior. Save the tests and implementation together. This short feedback loop comes back in model evaluation, where your examples are often more important than the code that computes the score.</p>"
    }
  ],
  "lab": {
    "title": "Count the queue from a JSON file",
    "steps": [
      "Create <code>task_counts.py</code> and copy the starter.",
      "Create <code>tasks.json</code> next to it and save <code>[{\"status\":\"queued\"},{\"status\":\"done\"},{\"status\":\"queued\"}]</code>.",
      "Implement <code>count_status</code> with a loop. Check that a row is a dictionary before calling <code>.get()</code>. Do not modify the incoming list.",
      "Run <code>python3 task_counts.py test</code>, then run <code>python3 task_counts.py</code> using your platform’s Python command. Add one more test before comparing with the reference solution."
    ],
    "starter": "import json\nfrom pathlib import Path\nimport unittest\n\n\ndef count_status(tasks, wanted):\n    # TODO: count valid rows with this status.\n    raise NotImplementedError\n\n\nclass CountStatusTests(unittest.TestCase):\n    def test_matches(self):\n        tasks = [{\"status\": \"done\"}, {\"status\": \"queued\"}, {\"status\": \"done\"}]\n        self.assertEqual(count_status(tasks, \"done\"), 2)\n\n    def test_empty_list(self):\n        self.assertEqual(count_status([], \"queued\"), 0)\n\n    def test_bad_rows(self):\n        tasks = [None, {\"title\": \"No status\"}, {\"status\": \"queued\"}]\n        self.assertEqual(count_status(tasks, \"queued\"), 1)\n\n\nif __name__ == \"__main__\":\n    import sys\n\n    if len(sys.argv) > 1 and sys.argv[1] == \"test\":\n        unittest.main(argv=[sys.argv[0]])\n    else:\n        path = Path(__file__).with_name(\"tasks.json\")\n        try:\n            tasks = json.loads(path.read_text(encoding=\"utf-8\"))\n            if not isinstance(tasks, list):\n                raise ValueError(\"tasks.json must contain a list\")\n        except (OSError, UnicodeError, ValueError) as error:\n            raise SystemExit(f\"Could not load tasks: {error}\") from None\n        print(f\"Queued: {count_status(tasks, 'queued')}\")\n",
    "solution": "import json\nfrom pathlib import Path\nimport unittest\n\n\ndef count_status(tasks, wanted):\n    matches = 0\n    for row in tasks:\n        if isinstance(row, dict) and row.get(\"status\") == wanted:\n            matches += 1\n    return matches\n\n\nclass CountStatusTests(unittest.TestCase):\n    def test_matches(self):\n        tasks = [{\"status\": \"done\"}, {\"status\": \"queued\"}, {\"status\": \"done\"}]\n        self.assertEqual(count_status(tasks, \"done\"), 2)\n\n    def test_empty_list(self):\n        self.assertEqual(count_status([], \"queued\"), 0)\n\n    def test_bad_rows(self):\n        tasks = [None, {\"title\": \"No status\"}, {\"status\": \"queued\"}]\n        self.assertEqual(count_status(tasks, \"queued\"), 1)\n\n\nif __name__ == \"__main__\":\n    import sys\n\n    if len(sys.argv) > 1 and sys.argv[1] == \"test\":\n        unittest.main(argv=[sys.argv[0]])\n    else:\n        path = Path(__file__).with_name(\"tasks.json\")\n        try:\n            tasks = json.loads(path.read_text(encoding=\"utf-8\"))\n            if not isinstance(tasks, list):\n                raise ValueError(\"tasks.json must contain a list\")\n        except (OSError, UnicodeError, ValueError) as error:\n            raise SystemExit(f\"Could not load tasks: {error}\") from None\n        print(f\"Queued: {count_status(tasks, 'queued')}\")\n",
    "verify": "Three tests pass and the script reports Queued: 2. Temporarily change tasks.json to an invalid top-level {} and confirm the program exits with a clear error, then restore the original list."
  },
  "exercises": [
    {
      "prompt": "Test that counting a missing status returns zero.",
      "hint": "Use a valid list with a status different from the one you ask for.",
      "answer": "self.assertEqual(count_status([{'status': 'done'}], 'queued'), 0)"
    },
    {
      "prompt": "Change a valid JSON row to a number and predict the count.",
      "hint": "The loop asks isinstance(row, dict) before reading a key.",
      "answer": "The number is skipped. A normal dictionary with the wanted status still counts."
    },
    {
      "prompt": "Explain why changing print format should not require changing count_status.",
      "hint": "Which part consumes the count?",
      "answer": "The function returns an integer and does not format it. The caller decides how to print or present that integer."
    }
  ],
  "quiz": [
    {
      "prompt": "What does json.loads('[1, 2]') return?",
      "options": [
        "A JSON string",
        "A Python list",
        "A Python tuple"
      ],
      "correct": 1,
      "explanation": "json.loads parses a string of JSON into Python data. A JSON array maps to a list."
    },
    {
      "prompt": "Why check whether a parsed file contains a list?",
      "options": [
        "Valid JSON can still have a different shape",
        "Python cannot parse dictionaries",
        "A list changes the file encoding"
      ],
      "correct": 0,
      "explanation": "A valid JSON object or number can parse successfully, but the program’s loop expects the top level to be a list."
    },
    {
      "prompt": "Which check protects against a non-dictionary row?",
      "options": [
        "row.get('status') before any other check",
        "print(row)",
        "isinstance(row, dict) before row.get(...)"
      ],
      "correct": 2,
      "explanation": "Only call dict methods after you know the object supports them. Short-circuiting and evaluates the right-hand side only when the left-hand side is truthy."
    },
    {
      "prompt": "Which test best protects a behavior you care about?",
      "options": [
        "A test that prints an unexamined value",
        "A test that checks the count for a mixed list of valid and invalid rows",
        "A test that mutates the fixture until the program passes"
      ],
      "correct": 1,
      "explanation": "A concrete input and asserted output let you detect a regression quickly and reproduce the failure."
    }
  ],
  "resources": [
    {
      "label": "Python JSON documentation",
      "url": "https://docs.python.org/3/library/json.html"
    },
    {
      "label": "Python pathlib documentation",
      "url": "https://docs.python.org/3/library/pathlib.html"
    },
    {
      "label": "Python unittest documentation",
      "url": "https://docs.python.org/3/library/unittest.html"
    }
  ],
  "deliverable": "A script that reads tasks.json, returns the queued count, and passes the supplied tests plus one new test."
});

window.COURSE_UNITS.push({
  "id": "sql",
  "phase": "foundations",
  "title": "SQL and reliable data",
  "summary": "Model a task database and query it with filters, joins, and parameterized inputs.",
  "minutes": 75,
  "objectives": [
    "Design a two-table schema with primary and foreign keys.",
    "Filter and order records with SELECT.",
    "Count matches per project with a left join.",
    "Explain parameter binding, transactions, and what changes in PostgreSQL."
  ],
  "sections": [
    {
      "title": "A database protects shared facts",
      "body": "<p>A relational table describes one kind of thing. Each row represents one item and each column a field. In a task tracker, a <code>projects</code> table stores project names and a <code>tasks</code> table stores individual tasks. A primary key identifies a row uniquely. A foreign key says that a value refers to an existing row in another table. It prevents a task from referencing a project that does not exist when foreign-key enforcement is enabled.</p><p><code>NOT NULL</code> requires a value. <code>UNIQUE</code> prohibits duplicate values in the constrained column or combination. <code>CHECK</code> requires a declared condition to hold. Database constraints preserve rules even when there are several application code paths. In this SQLite lab we enable foreign keys on the connection before starting the transaction.</p>"
    },
    {
      "title": "Describe which result you want",
      "body": "<p><code>SELECT</code> chooses the columns in a result. <code>FROM</code> names the table. <code>WHERE</code> keeps matching rows. <code>ORDER BY</code> gives you an explicit order. Without an ordering clause, do not build an application that assumes which record appears first.</p><pre><code>SELECT id, title\nFROM tasks\nWHERE status = 'queued'\nORDER BY id;</code></pre><p>Here the string is a known example inside the query. When a user supplies the value, bind it to a placeholder through your driver. In Python’s SQLite module use <code>connection.execute(\"SELECT id FROM tasks WHERE status = ?\", (\"queued\",))</code>. The trailing comma makes a tuple with one item. Letting the driver handle arguments separates values from SQL syntax and keeps quoting correct.</p>"
    },
    {
      "title": "Use a left join when zero is meaningful",
      "body": "<p>An inner join returns rows where both sides match. A left join preserves every row on the left and fills the right-side fields with <code>NULL</code> when no match exists. For a queue report, a project with no queued tasks should still appear. Set the task-status condition in the join’s <code>ON</code> clause so unmatched projects remain. Putting <code>t.status = ?</code> in <code>WHERE</code> would remove the NULL-filled rows.</p><p><code>GROUP BY</code> combines rows into groups. <code>COUNT(t.id)</code> counts only non-NULL task IDs. In a left join, <code>COUNT(*)</code> would count the placeholder row too and give a project with no matching tasks an incorrect count of one.</p>"
    },
    {
      "title": "Changes belong in transactions",
      "body": "<p>A transaction groups changes so you can commit them together or roll them back if something fails. Imagine creating a project and its first task. If the task insert violates a constraint, you might need both inserts undone. In this lab <code>with connection:</code> commits an open transaction when the block succeeds and rolls it back when it fails. <code>closing(...)</code> closes the connection at the end. <code>:memory:</code> means the database disappears at close, so reruns start cleanly.</p><p>On disk you could connect to <code>tasks.db</code> instead. A persistent database needs deliberate schema changes called migrations and a repeatable setup for test data. Do not assume re-running a training script with unguarded <code>CREATE TABLE</code> on that same file will recreate it cleanly.</p>"
    },
    {
      "title": "Carry the concepts into PostgreSQL",
      "body": "<p>The tables, constraints, joins, and transactions carry over to PostgreSQL. SQLite runs inside your process and is useful in self-contained labs. PostgreSQL is a database server, used through a connection and an authenticated database role. You will use a PostgreSQL driver in place of <code>sqlite3</code> and follow its parameter convention. For example, Psycopg uses <code>%s</code> placeholders for values. Do not manually interpolate data into the query.</p><p>The SQL types and automatic ID behavior differ. SQLite’s <code>INTEGER PRIMARY KEY</code> can supply a row ID. In a PostgreSQL schema that needs generated IDs, use an identity column like <code>id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY</code>. Verify schema and queries in PostgreSQL before swapping a prototype into production.</p>"
    }
  ],
  "lab": {
    "title": "Report queued work without hiding empty projects",
    "steps": [
      "Create <code>queue_report.py</code> and copy the starter. The standard library provides SQLite, so this lab needs no database service.",
      "Run the script once with <code>python3 queue_report.py</code>. The final assertion fails because the starter always reports zero.",
      "Replace the SQL string. Left join projects to tasks on project ID and the bound task status, group by project ID and name, and sort by project name.",
      "Run the script again. Check that both an empty project and a project with only finished work show zero."
    ],
    "starter": "import sqlite3\nfrom contextlib import closing\n\nCREATE_TABLES = \"\"\"\nCREATE TABLE projects (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tasks (\n    id INTEGER PRIMARY KEY,\n    project_id INTEGER NOT NULL REFERENCES projects(id),\n    title TEXT NOT NULL,\n    status TEXT NOT NULL CHECK (status IN ('queued', 'done'))\n);\n\"\"\"\n\nPROJECTS = [(1, \"Portfolio\"), (2, \"Learning\"), (3, \"Backlog\")]\nTASKS = [\n    (1, 1, \"Update homepage\", \"queued\"),\n    (2, 1, \"Review copy\", \"queued\"),\n    (3, 1, \"Check links\", \"done\"),\n    (4, 2, \"Build API\", \"done\"),\n]\n\nCOUNT_QUERY = \"\"\"\n-- TODO: LEFT JOIN tasks to projects, counting only the bound status.\nSELECT name, 0 FROM projects WHERE ? IS NOT NULL ORDER BY name\n\"\"\"\n\n\ndef main():\n    with closing(sqlite3.connect(\":memory:\")) as connection:\n        connection.execute(\"PRAGMA foreign_keys = ON\")\n        connection.executescript(CREATE_TABLES)\n        with connection:\n            connection.executemany(\"INSERT INTO projects VALUES (?, ?)\", PROJECTS)\n            connection.executemany(\"INSERT INTO tasks VALUES (?, ?, ?, ?)\", TASKS)\n\n        rows = connection.execute(COUNT_QUERY, (\"queued\",)).fetchall()\n        for project, count in rows:\n            print(f\"{project}: {count}\")\n        assert rows == [(\"Backlog\", 0), (\"Learning\", 0), (\"Portfolio\", 2)]\n\n\nif __name__ == \"__main__\":\n    main()\n",
    "solution": "import sqlite3\nfrom contextlib import closing\n\nCREATE_TABLES = \"\"\"\nCREATE TABLE projects (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tasks (\n    id INTEGER PRIMARY KEY,\n    project_id INTEGER NOT NULL REFERENCES projects(id),\n    title TEXT NOT NULL,\n    status TEXT NOT NULL CHECK (status IN ('queued', 'done'))\n);\n\"\"\"\n\nPROJECTS = [(1, \"Portfolio\"), (2, \"Learning\"), (3, \"Backlog\")]\nTASKS = [\n    (1, 1, \"Update homepage\", \"queued\"),\n    (2, 1, \"Review copy\", \"queued\"),\n    (3, 1, \"Check links\", \"done\"),\n    (4, 2, \"Build API\", \"done\"),\n]\n\nCOUNT_QUERY = \"\"\"\nSELECT p.name, COUNT(t.id)\nFROM projects AS p\nLEFT JOIN tasks AS t ON t.project_id = p.id AND t.status = ?\nGROUP BY p.id, p.name\nORDER BY p.name\n\"\"\"\n\n\ndef main():\n    with closing(sqlite3.connect(\":memory:\")) as connection:\n        connection.execute(\"PRAGMA foreign_keys = ON\")\n        connection.executescript(CREATE_TABLES)\n        with connection:\n            connection.executemany(\"INSERT INTO projects VALUES (?, ?)\", PROJECTS)\n            connection.executemany(\"INSERT INTO tasks VALUES (?, ?, ?, ?)\", TASKS)\n\n        rows = connection.execute(COUNT_QUERY, (\"queued\",)).fetchall()\n        for project, count in rows:\n            print(f\"{project}: {count}\")\n        assert rows == [(\"Backlog\", 0), (\"Learning\", 0), (\"Portfolio\", 2)]\n\n\nif __name__ == \"__main__\":\n    main()\n",
    "verify": "The program prints Backlog: 0, Learning: 0, Portfolio: 2 in order and exits successfully. The final assertion checks the complete result."
  },
  "exercises": [
    {
      "prompt": "Predict the count for each project if you bind done.",
      "hint": "There is a completed task in Portfolio and another in Learning.",
      "answer": "Backlog: 0, Learning: 1, Portfolio: 1. Update the assertion to match only if you explicitly change the report behavior."
    },
    {
      "prompt": "Try COUNT(*) in place of COUNT(t.id). Which results change and why?",
      "hint": "Unmatched left-hand rows still have one placeholder row.",
      "answer": "Backlog and Learning incorrectly show 1. Portfolio still shows 2. COUNT(*) counts rows whether or not their task IDs are NULL."
    },
    {
      "prompt": "Write a query to return all titles for Portfolio, in task ID order.",
      "hint": "Join on project_id and bind the project name.",
      "answer": "SELECT t.title FROM tasks AS t JOIN projects AS p ON p.id = t.project_id WHERE p.name = ? ORDER BY t.id; Bind ('Portfolio',) through the SQLite driver."
    }
  ],
  "quiz": [
    {
      "prompt": "Which constraint ties a task to an existing project?",
      "options": [
        "A nullable field",
        "A foreign key",
        "An ORDER BY clause"
      ],
      "correct": 1,
      "explanation": "A foreign key expresses a cross-table relationship and rejects unknown referenced values when enforcement is enabled."
    },
    {
      "prompt": "How do you include projects with zero matching tasks?",
      "options": [
        "Use a LEFT JOIN with the task filter in ON",
        "Add the task filter only in WHERE after the LEFT JOIN",
        "Use an INNER JOIN and count all rows"
      ],
      "correct": 0,
      "explanation": "The left join preserves projects without compound join matches. A right-table filter in WHERE can remove their NULL-filled result rows."
    },
    {
      "prompt": "What should your code do with a person’s filter text?",
      "options": [
        "Insert it into an SQL string with an f-string",
        "Use the value as a table name",
        "Bind it as a query parameter"
      ],
      "correct": 2,
      "explanation": "Binding supplies a value separately from the statement. The driver inserts it with the correct handling for the database."
    },
    {
      "prompt": "Why put two related writes in a transaction?",
      "options": [
        "So both can commit together or roll back on a failure",
        "So the query returns rows sorted",
        "So PostgreSQL runs inside Python without a server"
      ],
      "correct": 0,
      "explanation": "Grouping related operations keeps the database from recording a half-finished change."
    }
  ],
  "resources": [
    {
      "label": "Python sqlite3 documentation",
      "url": "https://docs.python.org/3/library/sqlite3.html"
    },
    {
      "label": "SQLite SELECT reference",
      "url": "https://sqlite.org/lang_select.html"
    },
    {
      "label": "PostgreSQL SQL tutorial",
      "url": "https://www.postgresql.org/docs/current/tutorial-sql.html"
    },
    {
      "label": "Psycopg query parameters",
      "url": "https://www.psycopg.org/psycopg3/docs/basic/params.html"
    }
  ],
  "deliverable": "An executable SQL queue report that includes zero-count projects. Explain why the status predicate goes in ON and why the query counts task IDs."
});

window.COURSE_UNITS.push({
  "id": "http-api",
  "phase": "foundations",
  "title": "HTTP APIs with FastAPI",
  "summary": "Build and test the request-response interface an AI tool could call.",
  "minutes": 90,
  "objectives": [
    "Explain methods, paths, bodies, and status codes.",
    "Write a local GET route and a POST route.",
    "Validate a request with a typed model before storing it.",
    "Test success, invalid input, and a missing resource."
  ],
  "sections": [
    {
      "title": "An API is an agreement between two programs",
      "body": "<p>A client, such as a browser or an agent tool, sends a request to a server. An HTTP request includes a method, a path, headers, and sometimes a body. <code>GET /tasks/2</code> asks for task 2. <code>POST /tasks</code> sends data for creating a task. The server answers with a status code, headers, and often a JSON body.</p><pre><code>POST /tasks\nContent-Type: application/json\n\n{\"title\": \"Learn HTTP\", \"status\": \"queued\"}\n\nHTTP 201 Created\n{\"id\": 1, \"title\": \"Learn HTTP\", \"status\": \"queued\"}</code></pre><p>The example is a sketch of the pieces, not a full raw HTTP message. In a real app, your client takes care of transport. Your job is to define a contract the caller can rely on. Split read and write operations so the consequences of a call are easy to understand.</p>"
    },
    {
      "title": "Paths and status codes carry meaning",
      "body": "<p>A route pairs a method and path with the function that should run. FastAPI’s <code>@application.get(\"/tasks/{task_id}\")</code> passes the changing part of the path into the function. The <code>int</code> type annotation makes the framework validate the supplied value. <code>200</code> is a successful read. <code>201</code> says creation succeeded. <code>404</code> means there is no task with the valid ID. In this FastAPI app, <code>422</code> signals request validation failed, such as input with a status outside the two allowed values.</p><p>A person can often diagnose a problem from a short status and message. An automated tool needs the same stable behavior. Avoid returning a success status for a write that did not happen.</p>"
    },
    {
      "title": "Keep validation at the boundary",
      "body": "<p><code>TaskInput</code> describes what callers may send. The title must be a string with 1 to 120 characters after trimming whitespace. <code>Literal</code> restricts the status. <code>ConfigDict(extra=\"forbid\")</code> rejects fields the model does not define. <code>Task</code> extends the input with an ID the server creates. Giving request and response different models makes it clear where authority lives. The client does not get to choose the record ID.</p><p>Validation answers “Is this request shaped correctly?” Authorization answers “Is this caller allowed to do it?” The lab uses a local single-user example with no credentials. Later units add explicit permissions before an agent can change state.</p>"
    },
    {
      "title": "Keep project packages together",
      "body": "<p>Create a virtual environment named <code>.venv</code> in the lab folder. It holds this project’s installed packages. Use its Python directly, which works even when your shell blocks activation scripts. Run the block for your operating system.</p><p>If Python reports that <code>ensurepip</code> is missing on a Debian or Ubuntu system using its system Python, install the distribution’s virtual environment package with <code>sudo apt install python3-venv</code> on a machine you administer. Then rerun the environment creation command. For a separately installed Python version, use the matching virtual environment package or installer from its provider.</p><pre><code># macOS or Linux\npython3 -m venv .venv\n.venv/bin/python -m pip install fastapi uvicorn httpx \"pydantic&gt;=2,&lt;3\"\n.venv/bin/python task_api.py\n.venv/bin/python -m uvicorn task_api:app --host 127.0.0.1 --port 8000</code></pre><pre><code># Windows PowerShell\npy -3 -m venv .venv\n.\\.venv\\Scripts\\python.exe -m pip install fastapi uvicorn httpx \"pydantic&gt;=2,&lt;3\"\n.\\.venv\\Scripts\\python.exe task_api.py\n.\\.venv\\Scripts\\python.exe -m uvicorn task_api:app --host 127.0.0.1 --port 8000</code></pre><p>Use <code>task_api.py</code> as the filename. <code>task_api:app</code> tells Uvicorn which Python module and variable to load. Once Uvicorn starts, open <code>http://127.0.0.1:8000/docs</code> in your browser. You can send requests without another tool. Stop the server with <kbd>Ctrl</kbd> + <kbd>C</kbd>. Add <code>.venv/</code> and <code>__pycache__/</code> to <code>.gitignore</code> before committing.</p>"
    },
    {
      "title": "Separate test evidence from manual checks",
      "body": "<p>The browser docs make the interaction visible. The supplied <code>TestClient</code> tests call the application in-process without starting a live port. Every test makes a fresh app, avoiding state left by the previous test. The example keeps tasks in a dictionary, so a server restart loses them. The next step toward a real service is persistent storage with database-generated IDs and transactions that remain consistent under concurrent requests.</p>"
    }
  ],
  "lab": {
    "title": "Create and read tasks through a local API",
    "steps": [
      "Copy the starter into <code>task_api.py</code>. Create the virtual environment and install the packages using the commands in the notes.",
      "Complete <code>create_task</code>. Use the next sequential ID in this lab, construct a <code>Task</code> from the validated input and ID, store it, and return it.",
      "Complete <code>read_task</code> so a valid ID returns the record and an unknown one raises <code>HTTPException</code> with status <code>404</code>.",
      "Run the tests with the virtual environment’s Python. Start Uvicorn locally if your environment permits it and try <code>POST /tasks</code> and <code>GET /tasks/{task_id}</code> in the browser docs."
    ],
    "starter": "from typing import Literal\nimport unittest\n\nfrom fastapi import FastAPI, HTTPException, status\nfrom fastapi.testclient import TestClient\nfrom pydantic import BaseModel, ConfigDict, Field\n\n\nclass TaskInput(BaseModel):\n    model_config = ConfigDict(str_strip_whitespace=True, extra=\"forbid\")\n\n    title: str = Field(min_length=1, max_length=120)\n    status: Literal[\"queued\", \"done\"]\n\n\nclass Task(TaskInput):\n    id: int\n\n\ndef create_app():\n    application = FastAPI(title=\"Learning Task API\")\n    tasks: dict[int, Task] = {}\n\n    @application.get(\"/health\")\n    def health():\n        return {\"ok\": True}\n\n    @application.post(\"/tasks\", status_code=status.HTTP_201_CREATED)\n    def create_task(data: TaskInput) -> Task:\n        # TODO: construct, store, and return a task.\n        raise HTTPException(status_code=501, detail=\"Not implemented\")\n\n    @application.get(\"/tasks/{task_id}\")\n    def read_task(task_id: int) -> Task:\n        # TODO: return a stored task or HTTP 404.\n        raise HTTPException(status_code=501, detail=\"Not implemented\")\n\n    return application\n\n\napp = create_app()\n\n\nclass TaskAPITests(unittest.TestCase):\n    def setUp(self):\n        self.client = TestClient(create_app())\n        self.addCleanup(self.client.close)\n\n    def test_create_and_read(self):\n        created = self.client.post(\"/tasks\", json={\"title\": \"Learn HTTP\", \"status\": \"queued\"})\n        self.assertEqual(created.status_code, 201)\n        task_id = created.json()[\"id\"]\n        saved = self.client.get(f\"/tasks/{task_id}\")\n        self.assertEqual(saved.status_code, 200)\n        self.assertEqual(saved.json(), {\"id\": task_id, \"title\": \"Learn HTTP\", \"status\": \"queued\"})\n\n    def test_wrong_status_is_rejected(self):\n        response = self.client.post(\"/tasks\", json={\"title\": \"Invalid row\", \"status\": \"maybe\"})\n        self.assertEqual(response.status_code, 422)\n\n    def test_missing_task_is_not_found(self):\n        self.assertEqual(self.client.get(\"/tasks/999\").status_code, 404)\n\n\nif __name__ == \"__main__\":\n    unittest.main()\n",
    "solution": "from typing import Literal\nimport unittest\n\nfrom fastapi import FastAPI, HTTPException, status\nfrom fastapi.testclient import TestClient\nfrom pydantic import BaseModel, ConfigDict, Field\n\n\nclass TaskInput(BaseModel):\n    model_config = ConfigDict(str_strip_whitespace=True, extra=\"forbid\")\n\n    title: str = Field(min_length=1, max_length=120)\n    status: Literal[\"queued\", \"done\"]\n\n\nclass Task(TaskInput):\n    id: int\n\n\ndef create_app():\n    application = FastAPI(title=\"Learning Task API\")\n    tasks: dict[int, Task] = {}\n\n    @application.get(\"/health\")\n    def health():\n        return {\"ok\": True}\n\n    @application.post(\"/tasks\", status_code=status.HTTP_201_CREATED)\n    def create_task(data: TaskInput) -> Task:\n        task_id = len(tasks) + 1\n        task = Task(id=task_id, **data.model_dump())\n        tasks[task_id] = task\n        return task\n\n    @application.get(\"/tasks/{task_id}\")\n    def read_task(task_id: int) -> Task:\n        task = tasks.get(task_id)\n        if task is None:\n            raise HTTPException(status_code=404, detail=\"Task not found\")\n        return task\n\n    return application\n\n\napp = create_app()\n\n\nclass TaskAPITests(unittest.TestCase):\n    def setUp(self):\n        self.client = TestClient(create_app())\n        self.addCleanup(self.client.close)\n\n    def test_create_and_read(self):\n        created = self.client.post(\"/tasks\", json={\"title\": \"Learn HTTP\", \"status\": \"queued\"})\n        self.assertEqual(created.status_code, 201)\n        task_id = created.json()[\"id\"]\n        saved = self.client.get(f\"/tasks/{task_id}\")\n        self.assertEqual(saved.status_code, 200)\n        self.assertEqual(saved.json(), {\"id\": task_id, \"title\": \"Learn HTTP\", \"status\": \"queued\"})\n\n    def test_wrong_status_is_rejected(self):\n        response = self.client.post(\"/tasks\", json={\"title\": \"Invalid row\", \"status\": \"maybe\"})\n        self.assertEqual(response.status_code, 422)\n\n    def test_missing_task_is_not_found(self):\n        self.assertEqual(self.client.get(\"/tasks/999\").status_code, 404)\n\n\nif __name__ == \"__main__\":\n    unittest.main()\n",
    "verify": "Three tests pass. With the local server running, posting a valid body returns 201 and an ID. Reading that ID returns 200 and the same data. An invalid status returns 422 and a missing numeric ID returns 404."
  },
  "exercises": [
    {
      "prompt": "Add a test for a title that contains only spaces.",
      "hint": "Input configuration trims leading and trailing whitespace before the length rule is applied.",
      "answer": "Post {'title':'   ','status':'queued'} and assert the response status code is 422."
    },
    {
      "prompt": "Test that an extra id field in a POST request does not let a caller pick its own ID.",
      "hint": "The request model forbids extra fields.",
      "answer": "Post {'title':'Learn API','status':'queued','id':99} and assert 422, because id belongs to the response model."
    },
    {
      "prompt": "Explain what must change before multiple workers can safely create tasks at once.",
      "hint": "Look at how create_task assigns IDs and stores data.",
      "answer": "Move from each worker’s private dictionary to shared durable storage. Assign IDs with the database, use transactions for related writes, and test concurrency."
    }
  ],
  "quiz": [
    {
      "prompt": "Which request creates a task?",
      "options": [
        "GET /health",
        "POST /tasks with a valid JSON body",
        "GET /tasks/1"
      ],
      "correct": 1,
      "explanation": "POST sends the data for the new task. In this API GET routes read existing state."
    },
    {
      "prompt": "Which response best describes a valid task ID that has no stored record?",
      "options": [
        "201 Created",
        "404 Not Found",
        "422 Unprocessable Content"
      ],
      "correct": 1,
      "explanation": "A valid ID passed request validation but does not identify an existing task. That is a missing resource."
    },
    {
      "prompt": "Which layer decides whether an authenticated agent can update a task?",
      "options": [
        "The data-model type hints alone",
        "The browser docs",
        "The server’s authorization policy"
      ],
      "correct": 2,
      "explanation": "Types describe the data shape. The authorization policy checks what a particular caller is allowed to do."
    },
    {
      "prompt": "Why construct a new app in every API test?",
      "options": [
        "To make tests independent of one another’s task state",
        "To install packages again before every request",
        "To remove the need for expected status codes"
      ],
      "correct": 0,
      "explanation": "Fresh state makes results predictable. A test should not need another test to execute first."
    }
  ],
  "resources": [
    {
      "label": "FastAPI first steps",
      "url": "https://fastapi.tiangolo.com/tutorial/first-steps/"
    },
    {
      "label": "FastAPI request bodies",
      "url": "https://fastapi.tiangolo.com/tutorial/body/"
    },
    {
      "label": "FastAPI testing",
      "url": "https://fastapi.tiangolo.com/tutorial/testing/"
    },
    {
      "label": "Python virtual environments",
      "url": "https://docs.python.org/3/library/venv.html"
    }
  ],
  "deliverable": "A local task API and passing tests for successful creation, invalid input, and an unknown ID. Save one sample request and response in your notes."
});
