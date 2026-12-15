# The full guide

Everything about Hack University Compiler past getting it running, which the
[README](../README.md) covers. Jump to a part:

- [What you can install](#what-you-can-install), and changing, updating, and
  uninstalling it
- [Scripts](#scripts): every `npm run` command
- [Languages](#languages) and [what you can import](#what-you-can-import)
- [SQL](#sql)
- [Learn mode](#learn-mode), its [read courses](#read-courses), and
  [Math](#math)
- [Your files and the terminal](#your-files-and-the-terminal)
- [The playground](#the-playground)
- [Cheatsheets and challenges](#cheatsheets-and-challenges)
- [Runnable examples](#runnable-examples)
- [Editor](#editor): its keys and settings
- [Themes](#themes)
- [How it works](#how-it-works)
- [Project layout](#project-layout)
- [Adding a language](#adding-a-language)

## What you can install

| Compiler | Size |
| --- | --- |
| Python | 1.1 GB |
| JavaScript | 215 MB |
| C++ | 2.8 GB |
| Java | 510 MB |
| Go | 525 MB |
| TypeScript | 615 MB |
| Bash | 545 MB |

The app itself (lessons and cheatsheets for every language, SQL, search, and
the playground) is 1.2 GB and always comes. Python, JavaScript, C++, Java,
and Go share a 1.4 GB sandbox, which downloads once, so the total is often
less than the sum, and the checklist shows the real total as you pick. The
project courses are lessons you read, so they need nothing installed. Math's
lessons are Python programs, so Math needs Python: `npm run status` shows it
under the compilers, `npm run add -- math` adds Python, and
`npm run remove -- math` leaves Python be (remove `python` itself for that).

`npm run up` asks the first time, with that checklist, and remembers the
choice in `~/.hack-university/components.json`. After that:

```bash
npm run choose              # the checklist again: tick to add, untick to remove
npm run status              # what's installed, and how much space each takes
npm run add -- cpp bash     # install these, without the checklist
npm run remove -- cpp       # remove these and get the space back
npm run clean               # clear Docker's leftovers, and the project courses' old parts
npm run update              # the newest version, then start it (stop the app first)
npm run uninstall           # everything it installed (asks about your own work)
```

`add`, `remove`, and `uninstall` show what changes and ask before they do it
(`--dry-run` only shows it, `--yes` answers yes). The ones that need Docker
start Docker Desktop when it's installed but not running (`HU_START_DOCKER=0`
turns that off). If you run something that isn't installed, the app tells
you the command to add it. To skip the checklist, use `npm run up -- --all`
for everything or `npm run up -- --minimal` for just the app.

**Updating** (`npm run update`) pulls the newest version with git, then runs
`npm run up`, which installs what changed: new dependencies, new versions of
the compilers you have, and the build. Your code, progress, folders, and
choice of what's installed are kept, since they live in the browser and in
`~/.hack-university`, not in the folder. It stops before changing anything
while the app runs, or when the app's own files were edited in the folder,
and it says what's new to install. The app never checks for updates on its
own: this is the only time it goes online for itself, and only when you run
it.

**Cleaning** (`npm run clean`) frees Docker's build cache, the TypeScript and
Bash images' older builds, and untagged images. It also finds what the
project courses installed back when they opened in an IDE, which nothing uses
now: their images (`hu/web`, `hu/python`, `hu/java`, `hu/go`, and the
PostgreSQL and MongoDB images), their workspace and database containers,
and their package caches. Two things from then are your own work, so it asks
about each on its own and keeps it unless you say yes: the course databases'
data, and the folders of the workspaces that are gone (a course's
playground, a lesson's, or a challenge's) in `~/.hack-university/workspaces`.
`npm run up` says when their Docker parts are still there, and `--dry-run`
only shows it all.

**Uninstalling** (`npm run uninstall`) removes every compiler, the compiler
sandbox, every container, volume, and network the workspace runner made
(labeled `hu.managed`), and what the project courses installed before, and
ends the terminals' shells. Your own work (`~/.hack-university`, and the
course databases' data from before) stays unless you say to delete it too
(`--delete-my-work`). Then you delete the
folder: `cd .. && rm -rf hack-university-compiler` on a Mac, or
`cd .. && rmdir /s /q hack-university-compiler` in Command Prompt. Docker
Desktop, Node.js, and Git stay.

With [Task](https://taskfile.dev) installed, `task`, `task add -- cpp`, and the
rest do the same.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run up` | Everything: start Docker Desktop if it isn't running, set up whatever's missing, build, and serve on `127.0.0.1:3000`. The first run asks what to install (`-- --choose` asks again, `--all`, `--minimal`, or `--only=python,bash` skip the question, `--dev` serves the dev server) |
| `npm run update` | The newest version (`git pull`), then `npm run up`, which installs what changed. Stop the app first. Flags go on to `up` |
| `npm run status` | What's installed, what isn't, and how much disk each takes |
| `npm run add -- <names>` | Install compilers (`python`, `cpp`, `bash`, `compilers`, `all`...), after showing the size |
| `npm run remove -- <names>` | Remove them and free the disk, after showing what goes (`--dry-run` only shows it, `--with-sandbox` takes the compiler sandbox when the last compiler goes) |
| `npm run choose` | The checklist from the first run, to add and remove in one go |
| `npm run clean` | Free Docker's build cache, the TypeScript and Bash images' older builds, untagged images, and what the project courses used to install, asking before deleting your own work (`--dry-run` only shows it) |
| `npm run uninstall` | Remove everything it installed in Docker, asking before deleting your own work (`--dry-run` only shows it, `--delete-my-work` deletes it too) |
| `npm run dev` | Dev server on `127.0.0.1:3000`, with the workspace runner on `127.0.0.1:3100` (restarted when its code changes) |
| `npm run build` then `npm start` | Production build and server on `127.0.0.1:3000` |
| `npm run setup` | `piston:up`, `piston:install` (every language), and `search:setup` |
| `npm run piston:up` | Start the sandbox container on `127.0.0.1:2000` |
| `npm run piston:down` | Stop the sandbox (installed languages are kept) |
| `npm run piston:install` | Install every language, or `-- <ids>` for just some |
| `npm run piston:status` | Show which languages are installed |
| `npm run search:setup` | Download the cheatsheet search's model (30 MB, part of `setup`) |
| `npm run lessons:verify` | Check every Learn lesson in the sandbox (`-- <course> [ids]` for some, the read courses with no sandbox) |
| `npm run challenges:verify` | Check every challenge in every language (`-- <ids>`, `--lang=<language>`) |
| `npm run reference:verify` | Lint the cheatsheets (`-- <language> [categories]`) |
| `npm run snippets:verify` | Run every code example in the lessons and cheatsheets the way the app does (`-- <languages>`, `--source=learn` or `reference`, `--pages=<ids>`) |
| `npm run sql:try -- <file.sql>` | Run SQL on a fresh PostgreSQL and print what psql would (`--setup <file.sql>`, `--sample` for the playground's tables) |
| `npm run cpp:try -- <file.cpp>` | Run one C++ file in the sandbox the way the app does and print what came back (`--stdin <file>`, `--json`) |
| `npm run runner` | The workspace runner alone, on `127.0.0.1:3100` ([runner/README.md](../runner/README.md)) |
| `npm run images` | Build the TypeScript and Bash images when they're missing or changed (`npm run add` does this for you: `-- bash` for one, `--force` to rebuild) |
| `npm run images:status` | Show the TypeScript and Bash images and whether they're built |
| `npm run security:verify` | Prove the sandbox's isolation and limits against real containers (`-- S1 S9` for some) |
| `npm run runner:test` | The runner's tests (the ones that run real jobs skip when Docker is off) |
| `npm run highlight:test` | Check the syntax highlighter against its snapshots in `tests/highlight/` (`UPDATE_SNAPSHOTS=1` rewrites them after a change you meant) |

## Languages

| Route | Language | Runtime |
| --- | --- | --- |
| `/python` | Python 3 | Python 3.12.0 |
| `/javascript` | JavaScript | Node 20.11.1 |
| `/cpp` | C++ | GCC 15.2.0, C++23 |
| `/java` | Java | Java 15.0.2 |
| `/go` | Go | Go 1.16.2 |
| `/sql` | SQL | PostgreSQL 18.6 ([PGlite](https://pglite.dev), in the browser) |
| `/typescript` | TypeScript | TypeScript 7.0.2 checks, then Node 26.12.0 runs it (the local runner) |
| `/bash` | Bash | Bash 5.3 (the local runner) |

Python, JavaScript, Java, and Go are the newest versions in Piston's
package index (Go's is 1.16, from before generics). Its newest gcc is 10.2,
which has no C++23, so C++ builds with GCC 15.2 instead: the installer adds
it to the gcc package's folder (xPack's build, pinned by checksum in
`scripts/setup-piston.mjs`), and C still builds with 10.2. It also
precompiles `<bits/stdc++.h>` for the default flags (158 MB), which a code
example that isn't a whole program is built under, so pressing Run on one
takes about 2 seconds instead of 3.5. Java runs the class with
`main` wherever it is in the file, so a helper class, an interface, an enum,
or a record can come first, and JavaScript that awaits at its top level runs
as a module, with `require()` still there (TypeScript has `require()` too).
Piston has packages for many more languages, see
[Adding a language](#adding-a-language). TypeScript and Bash run on the local
runner, which needs Docker: with Docker off, their Run says "Start Docker to
run this". A type error stops a TypeScript run the way a compile error stops
C++. `/bash` has an **args** field beside stdin, split the way a shell would
(quotes keep spaces), that arrives as `$1`, `$2`, and so on. Stdin sits under
the editor while the output is beside it, and at the top of the output, over
what comes back, once it's under the editor (with the cheatsheet or
challenges open, stacked, or on a phone). Stacked, the border between them
drags all the way down to fold the output away, and Run or Check opens it
again at its smallest.

Every course is listed once, in `content/courses.json`, the course registry:
its route, label, icon, the row of the Learn icons it sits in, and what runs it
(`piston:<id>`, `pglite`, or `runner:<recipe>`). The rail, the Learn icon rows,
the routes, `/api/execute`, and the homepage redirect all read it. Courses that
ship in a later release are already in it, without a `page`, and stay out of
sight until they get one. A course without a `page` can still run its lessons
in another course's compiler: `"runsIn": "python"` makes Math's lessons Python
programs, and `"math": true` typesets the TeX in its prose (see
[Math](#math)).

The homepage opens the compiler you used last (Python the first time), and
every language is its own route: `/python`, `/javascript`, `/typescript`,
`/cpp`, `/java`, `/go`, `/sql`, and `/bash`. The last one you opened is an
HttpOnly cookie (`hu-lang`) that the compiler page asks the server to set when
you open it, and the redirect reads it on the server, so it costs nothing
extra. Hovering a link never changes it.

### What you can import

Every language has its whole standard library, plus the extras data structures
and algorithms practice reaches for:

| Language | Beyond the standard library |
| --- | --- |
| Python | `sortedcontainers` (SortedList, SortedDict, SortedSet), and `numpy`, `pandas`, `scipy`, `sympy` |
| JavaScript | `@datastructures-js/priority-queue` (with Min/MaxPriorityQueue), `/queue`, and `/deque`, the ones LeetCode ships |
| C++ | C++23 (`std::print`, `std::expected`, ranges, `std::flat_map`, `std::generator`), `bits/stdc++.h`, GNU's policy-based `tree` (an order-statistics `ordered_set`), and threads (`std::thread`, mutexes, atomics: it links with `-pthread`) |
| Java | `java.util` collections, streams, `BigInteger` and `BigDecimal`, and Java 15's preview features (records, sealed classes, `instanceof` patterns) |
| Go | `container/heap`, `container/list`, `sort`, `math/big` (Go 1.16, so no generics) |

C++ builds as C++23 at `-O0`, so a crash or a print shows exactly what you wrote.
Make the first line `// -O2` (or `// -O1`, `// -O3`, `// -Os`) to build optimized
instead, the way `g++ -O2` would in a terminal, or name a standard to build as
that one: `// -std=c++17` (or `c++98`, `c++03`, `c++11`, `c++14`, `c++20`,
`c++23`, `c++26`), which is how you see what an older standard refuses. The
flags combine: `// -O2 -std=c++17`.

JavaScript runs as CommonJS (`require`) unless the program uses `import` or
`export`, then as an ES module, so both styles work, extras included. Programs
run with no network, so nothing is installed at run time: `npm run up` (or
`npm run add`) installs the extras once, with the language.
Compile errors and tracebacks name the file the editor shows, like
`main.py:3` or `Main.java:7`.

The badge in the top right of the compiler shows the runtime serving the
current language, or what to run if the sandbox is offline or the language
isn't installed yet.

## SQL

`/sql` is a PostgreSQL playground. Every visit starts from a small sample
database (departments, employees, customers, products, orders, and
order_items), and the database keeps every change you make until you reload
(it carries over while you switch languages), so you can create tables,
insert, update, join, and drop, and watch the results.

- **Results** shows each statement's output in order: a table for queries and
  the command tag (`CREATE TABLE`, `INSERT 0 3`, `UPDATE 2`) for everything
  else. The first error stops the script, like `psql` with `ON_ERROR_STOP`.
- **Database** lists every table and view with its columns, types, primary
  keys, and row count. Open one to preview its rows. It updates after every run.
- The reset button next to the tabs puts the sample database back.

SQL has its own Learn course, cheatsheet, and challenges (below). There, every
lesson and challenge starts from its own small tables, which show in the
**setup (runs first)** box under the editor. A check runs your query on a fresh
database for each test, and the tests change that data, so a query has to work
for any rows, not just the ones you can see.

## Learn mode

Press **Learn** above the output panel to learn the current language step by
step, from print statements through OOP, error handling, and recursion, BFS,
linked lists, trees, and graphs. Each language has its own course at
`/<language>/learn`, written for that language's idioms (memory for C++ and
Go, kwargs and decorators for Python, and so on). SQL's course goes from your
first SELECT through filtering, functions, joins, window functions, table
design, transactions, and recursive queries over linked rows, trees, and
graphs. Each programming language's course has 52 to 54 lessons, with about
190 worked examples and as many practice problems, and SQL's has 44 lessons
with 114.

- Every lesson is split into parts, small sub-lessons that each explain one
  idea, walk through one to three worked examples, and give you a practice
  problem with the same shape.
- The part is on the left and the editor on the right, with a tab for each
  example (Example 1 to 3 when a part has several) and **Your code**. Every
  example runs and can be edited and reset. **Check** runs your practice code
  against its tests in the sandbox. The tests are a row of tabs under the
  editor (✓ Test 1, ✗ Test 2), each mark saying how it did (no summary
  line, and a pass only adds the link on), and a click opens one to what it
  ran and what came back, one at a time, all closed again with every Check.
  The challenges show theirs the same way.
- TypeScript and Bash parts add a little to the editor. A TypeScript run shows
  a **Type check** strip above its output: "No type errors", or each error with
  a link that puts the cursor on its line, which the editor underlines. Bash
  has an **args** field beside stdin, shows a script's exit status under its
  output when it isn't 0, and lists the data files every run starts
  in under **files**, read only. Their checks also hold a program to its exit
  status, what it writes to stderr, and the files it leaves behind, and a
  TypeScript practice can add type tests and honesty rules (no `any`, `as`,
  non-null `!`, or `@ts-` comments).
- Stuck? The eye next to the editor's `{}` shows the answer in place of your
  code (your code is kept, and the eye closes back onto it). The first time on
  a page it asks first, in a small popup: **Show answer** shows it, and Cancel
  or the eye again closes the popup.
- A part gets a green check once its practice passes, and a lesson once all its
  parts do. When it passes, the floating **Next** glows for a few seconds to
  point the way on.
- The panel button at the top left shows and hides the lesson list: docked on
  the left on wide screens, sliding in as a drawer on narrower ones. Each
  lesson's parts fold out under it (the lesson you're on opens by itself). The
  list also switches courses, with an icon for every course that has lessons,
  in rows of 8 (the languages first, then the web and server stacks), and
  leads back to the compiler. The web and server courses (HTML, CSS & JS,
  React, Next.js, Express, FastAPI, Spring Boot, Go APIs) are lessons you
  read, with no compiler page, reached from this course list, and their code
  is for the [playground](#the-playground). [Math](#math), the sum sign at
  the end of the second row, runs in the Python compiler. The icons are one
  stop for Tab: the arrow keys move between them, and Home and End jump to
  the ends of a row.
- Drag the borders to resize the lesson list, the lesson, and the editor.
  Drag the lesson list's border all the way left to fold it away, and bring it
  back with the panel button or the border. The gap between the editor and
  the output is a border too: drag it down for a bigger editor, or up for
  more output, and all the way down to fold the output away (Run or Check
  opens it again at its smallest). Stdin, with Bash's args and files, sits
  at the top of the output, over what comes back, so opening it never
  shrinks the editor. It's open at first and stays as you leave it, here and
  on the compiler page (folded there at first, its first line showing
  beside it), each page on its own. The output has no header here, for the
  room. Every
  border stays where you leave it, folded list and output included, even
  after a reload.
- Every code block in a part runs too (see [Runnable examples](#runnable-examples)).
- Progress, your code in every tab, and the part you were on are saved in the
  browser's local storage. The address keeps the rest of your place: the tab
  you're on (`?tab=code` for Your code, `?tab=ex2` or `ex3` for the second or
  third example), the practice hints you've opened (`&hints=2`), and where you
  are in the part (`#example`, `#example-2`, `#example-3`, `#practice`,
  `#recap`), so a reload comes back to exactly that, without the page
  jumping.

Lessons live in `content/learn/<language>/` as JSON, one file per lesson.
[`content/learn/AUTHORING.md`](../content/learn/AUTHORING.md) is the guide for
writing them, and `npm run lessons:verify` checks every lesson (Piston must be
running, except for SQL): it runs each example and reference solution and makes
sure every practice starter runs but doesn't already pass. The verifiers
remember what each program printed in this exact sandbox
(`.generated/verify-cache`, keyed by the program, its stdin, Piston's
runtimes, and the files that set the sandbox up), so checking again after an
edit only runs what changed. `--no-cache` runs everything for real: use it
for the last check before a release. C++ runs at most five at a time across
every verifier, since a GCC 15 build takes 200 to 300 MB of the sandbox's
2 GB. A read course
needs no sandbox: `npm run lessons:verify -- web` checks its shape, prose,
code, and diagrams (`content/learn/<course>/diagrams/*.svg`), and
`npm run build` stops on a diagram the parser refuses. Math is checked the
way Python's course is, its programs run as Python, and its TeX must parse
in KaTeX. A Bash lesson's data
files live in `content/fixtures/<language>/<set>/`. To read a draft course from
outside the repo, start the app with `LEARN_CONTENT_DIR` set to its folder of
courses (the one `lessons:verify` checks) and `FIXTURES_CONTENT_DIR` to its
fixtures: a course there takes the place of the one in `content/learn/`.

### Read courses

The project courses (HTML, CSS & JS, React, Next.js, Express, FastAPI, Spring
Boot, and Go APIs) are read courses: each lesson is a few long parts that
explain how something works, from what you can see down one layer, with code
to read and diagrams to look at, and no practice.

- A part is one centered column with no editor. Its code is shown, never run:
  highlighted, with a copy button, and with the output it really printed when
  it has one. A command's output is what the author's terminal showed.
- Diagrams are drawn in the page's theme and contrast level, see-through
  with the stars on. On a narrow screen a wide one scrolls sideways (with the
  keyboard too), fading at the side with more to see.
- Opening a part is reading it: it gets its check at once, and a lesson once
  all its parts are open. The address keeps your place (`#example`,
  `#example-2`, `#example-3`, `#recap`).
- The top bar's **Playground** button (and the lesson list's) asks first, then
  opens the playground. There's no sandbox badge, since nothing runs.
- A course with no lessons yet has no Learn pages and no icon in the
  switcher.

### Math

Math goes from arithmetic to Calculus 2 and linear algebra, taught in Python.
It lives only in Learn: it's on the course list (the sum sign), not on the
rail, and has no compiler page, cheatsheet, or challenges.

- Its parts are like Python's: worked examples, a practice, the editor, Run,
  and Check. Every program is Python 3.12 on Piston, which has numpy, sympy,
  scipy, and pandas. Progress and your code are Math's own, kept apart from
  the Python course's even where the two have a lesson of the same name.
- The top bar shows Python's sandbox badge (with Python's size and the
  command to add it, when it's missing), and its **Python 3 compiler**
  button (and the lesson list's) asks first, then opens `/python`.
- Math is written in TeX and typeset with KaTeX, from the app's own build:
  `$x^2$` inline and `$$` blocks for display math, which center and scroll
  sideways when they're wide. Its color is the text's in every theme, and
  selecting it shows the selection color like any text. Other courses never
  typeset a `$`.
- Parts can show diagrams, like a function's graph, drawn the way the read
  courses' are.

## Your files and the terminal

Each compiler page has its own folder on your computer, one per language,
holding its main file (`main.py`, `Main.java`, and so on). **Explorer** and
**Terminal**, before **Cheatsheet** in the same row, open it in the panel
beside your code.

- **Explorer**: the folder's files. Make, rename, move, and delete files and
  folders, and click one to open it in the editor. The editor shows the main
  file until you open another, and remembers which one you were on.
- **Run** always runs the main file, with the folder's other files beside it,
  so it can read them (`open("data.txt")`, `Files.readString(...)`) or use
  them as more of its code (Python modules, JavaScript `require`, more Go
  files in `package main`, more Java classes). C++ and TypeScript send only
  the main file, and SQL runs `query.sql`.
- **Terminal**: a real shell on your computer, in that folder, so your own
  tools work there with your own logins. Run `claude` (Claude Code), or any
  other assistant, there and ask what's wrong with your code: the folder
  holds a short note for AI tools (`AGENTS.md`, and `CLAUDE.md` pointing to
  it) on what the folder is and how Run runs it, `.hu/editor.md` says what
  you have open in the editor (the file, or a challenge's code and what it
  asks, your cursor, and what you've selected), and `.hu/last-run.md` holds
  your last run's input and output (or a challenge's last Check, with the
  tests that failed), so "what's my error?" is enough. When the assistant (or
  a command) changes your files, the editor shows each change for you to
  review: removed lines in red, added ones in green, each with Accept and
  Reject. A bar over the editor says which file, of how many, steps to the
  next, and has Accept all and Reject all. It works with any assistant, since
  it follows the files themselves. It's your computer's shell, outside the
  sandbox, so it has no time or memory limits. With tmux installed
  (`brew install tmux` on a Mac), it keeps running when you leave: switch
  pages, close the browser, or restart the app, and opening the Terminal
  again finds the same shell, with whatever was running in it (Claude Code
  included) and its screen as you left it. Typing `exit` ends it. It's the
  app's own tmux, out of sight, so it never touches yours: `tmux -L
  hack-university ls` lists its sessions, and `tmux -L hack-university
  kill-server` ends them all.

Challenges keep their own code: the Terminal keeps a challenge open (it's the
same shell, and an assistant there sees the challenge), while Explorer, or a
file link in the Terminal, goes back to your files. The folders live in `~/.hack-university/workspaces/`, and
`npm run up` must be running for them (without the runner, the editor still
has the main file).

## The playground

`/playground` (the code icon, `</>`, under Bash on the compiler's rail) is
one folder on your computer for trying anything, a few files or a whole
project, in any language. It shows the way VS Code would: the **Explorer** on
the left, the editor with a tab for each file you open, and a **Terminal**
under them.

- **Explorer**: the folder's files, the same as a compiler's (make, rename,
  move, and delete files and folders, with M and U marks for what changed
  since it started). `Mod-B` folds it away and back, and so does the button
  at the start of the tabs.
- **Tabs**: click a file to open it in a tab, middle-click or the tab's X to
  close it, and `Mod-P` opens a file by its name. Each tab keeps its own undo
  history and scroll. What you type is saved a second after you stop (Auto
  save, in the settings gear, with the terminal's Option as Meta and screen
  reader mode, and Show hidden files).
- **Terminal**: the same kind of shell as a compiler's, in this folder: your
  own tools and logins, `.hu/editor.md` saying what you have open, hidden
  `AGENTS.md` and `CLAUDE.md` notes for AI tools, and kept in tmux, so it
  outlives the page. It's open from the start. Drag its border, drag it all
  the way down (or press the button on its bar) to fold it to its bar, and
  ``Ctrl-` `` moves between it and the editor.
- There's no Run: run things in the terminal (`node app.js`,
  `python3 main.py`, `npm run dev`). A server you start there opens in a new
  tab from the link it prints.
- When the assistant (or a command) changes a file that was already there,
  its tab shows the change for you to review, as the compiler's editor does,
  each tab with its own. Files it makes just appear in the Explorer, so a
  command that scaffolds a whole project doesn't make you review every file.

The Explorer's width, the terminal's height, and whether either is folded
stay where you leave them, and your tabs, unsaved text, opened folders, and
the terminal come back after a reload. The folder lives beside the
compilers' in `~/.hack-university/workspaces/` (`pwd` in the terminal says
where). The old addresses of each course's playground
(`/typescript/playground` and the like) open this one.

## Cheatsheets and challenges

**Cheatsheet** and **Challenges**, next to **Learn** above the output panel,
open a panel beside your code (the output moves under the editor). While it's
open the three buttons sit at the top of the panel: press the other one to
switch, and **Challenges** again to go from a challenge back to the list, or
from the list back to the challenge you were on last (kept per language, even
after a reload). The × closes the panel. Each keeps your place, even after
you close the panel: the cheatsheet's search and scroll, the challenge list's
filters and scroll, and the challenge you're on with its hints. The address
keeps your place too (`/python?panel=cheatsheet&at=arrays`,
`?panel=challenges&challenge=greeting&hints=1`), so a reload, or a link you
copy, opens the same panel, challenge, search, and section, with the hints you
opened, the challenge list's filters (`&difficulty=easy&status=todo`), and on
SQL the database view (`&view=database`), with nothing popping in.

- **Cheatsheet**: a direct reference for the language, one section per topic
  from printing to OOP: the syntax, what to import, the methods people use, a
  loop example, and the gotchas. Search it or jump to a topic. The search goes
  by what you mean, not just the words: "list methods" finds adding,
  removing, and sorting, and "remove from a dictionary" finds a Map's delete in
  JavaScript. Each part of the cheatsheet is ranked by a small embedding model
  on this machine (word vectors distilled from a sentence transformer,
  downloaded once by `npm run up`), together with the words themselves,
  synonyms across languages, and the topic they're under. Without the model it
  still ranks by words.
- **Challenges**: 181 problems grouped by topic, the same set in every
  language: 81 short ones on the basics (very easy to medium), and 100 for
  interview-style practice, where solving each one takes the structure or
  technique its topic teaches (sorting with comparators, binary search, two
  pointers and sliding windows, stacks, queues and heaps, linked lists, trees,
  tries, graphs and grids, recursion and backtracking, dynamic programming,
  greedy, strings, bits, and class design, a few of them hard). Starters do
  the plumbing (reading the input, building the list or tree, printing), so
  you write the algorithm. Open one and the editor fills with its starter
  (your own code comes back when you leave it). **Check** runs it against the
  tests, and **Previous** and **Next** move through the list. Opened challenges get an eye, solved ones a
  green check. The eye next to `{}` reveals the answer, the same way as in
  Learn mode.

Content lives in `content/reference/<language>/<topic>.md` and
`content/challenges/<id>.json`, each with an `AUTHORING.md` guide, and
`npm run challenges:verify` runs every challenge's solution and starter in the
sandbox.

## Runnable examples

Every code example in the lessons and cheatsheets runs, in all six languages,
so you can tinker with it right where you read it.

- The play button at its top right (after the copy button, both always shown)
  runs it, and the output opens below (the × closes it). Every example prints
  the values its comments state, so the output shows them, and examples that
  show an error run into that error.
- Click the code (or focus it and press `Enter`) to edit it in place, and
  `Mod-Enter` runs your version. Click anywhere off the code (its buttons
  count), tab away, or press `Escape`, and it's plain code again, so nothing
  you type elsewhere lands in it.
- Once you change an example, a reset button appears before the copy button.
  Your version is saved in the browser and stays until you reset it, across
  reloads.
- SQL examples run on the lesson's tables, or on the playground's sample
  database in the cheatsheet.
- Examples show as plain highlighted code until you use them. Hovering one
  loads the editor in the background (and PostgreSQL for SQL), and clicking it
  swaps the editor in.

A fragment that can't run alone gets its context from a hidden block in the
Markdown, and C++, Java, and Go fragments are wrapped into whole programs (see
`lib/snippet-harness.mjs` and the Runnable snippets section of each
`AUTHORING.md`). `npm run snippets:verify` runs all of them, about 2,600, the
way the app does, and fails any that errors by surprise or prints nothing.

## Editor

The editor (CodeMirror) colors code with the same highlighter as the code
blocks in lessons and cheatsheets (`lib/highlight.tsx`, with its tokenizer in
`lib/tokenize.mjs`), so code reads the same everywhere and an example you click
into keeps its colors. Escape sequences in strings (`\n`, `\"`, SQL's `''`) get
a color of their own, except in raw strings, which have none. TypeScript and
TSX are read by Lezer's parser, and Bash by a scanner that reads it the way
Bash does: `a#b`, `$#`, and `${#name}` aren't comments, and a heredoc's body is
data. Python's decorators and Java's annotations are colored like calls, and
directives, the comments a tool reads (a shebang, `//go:embed`,
`// @ts-expect-error`, sqlc's `-- name:`), take the keyword color. So does
each language's standard vocabulary wherever it isn't called: Java's
`Integer`, `List`, and `Scanner`, C++'s `cout`, `map`, and `#include`,
Python's `int` and `ValueError`, JavaScript's and TypeScript's `console`,
`Math`, and `Record`, Go's `uint8` and `copy`, SQL's `GENERATED ALWAYS`, and
Bash's `[[ ]]` (a call, `new Scanner(...)` included, is a call). It also
helps with nesting: brackets and quotes close themselves, Enter between a pair
opens an indented line with the closer on its own line, Enter after a finished
line keeps its level (with its `;` or without it yet) and after a YAML key
ending its line nests the next one, the line Enter leaves keeps its
indentation (so going back up to an empty line in a block finds you at its
level), each bracket pair gets a color by depth
(with a stray closer marked), indent guides (through the blank lines inside a
block too) and fold arrows show the blocks, and the pair at the cursor is
outlined (only outlined, so the brackets keep their colors). Go indents with
tabs, everything else with spaces (2 or 4, in the settings gear). Suggestions
as you type (intellisense), the outline on the pair at the cursor (Matching
brackets), and **Line wrapping** (off at first: long lines scroll sideways
until you turn it on, and then a wrapped line's rows line up under its code,
past its indentation) have switches there too.

**Full screen**, the corner button in the editor's toolbar (in the compiler,
in Learn, and in the playground), fills the window with the workspace. It's
one setting for all three, so it stays on as you go between them. The top bar is covered
meanwhile, so its controls float: back and forward sit beside the theme button
at the bottom right, and in Learn the lesson list button sits at the bottom
left (the list opens over the workspace) and a Compiler button joins the
editor's tabs. `Escape` leaves it (unless a menu, the lesson list, the editor's
completions, or an example you're editing take the `Escape` first), and the
address keeps it (`?full=1`), so a reload opens straight into it.

`Mod` is `Cmd` on a Mac and `Ctrl` elsewhere.

| Keys | Does |
| --- | --- |
| `Mod-F` | Find and replace (`Enter` and `Shift-Enter` move between matches) |
| `Mod-D` | Add the next match of the selection as another cursor |
| `Alt`-click, `Alt`-drag | More cursors, or a column selection |
| `Mod-/` | Comment or uncomment the line |
| `Tab`, `Shift-Tab` | Indent or outdent (`Escape` then `Tab` leaves the editor) |
| `Alt-↑`, `Alt-↓` | Move the line up or down |
| `Ctrl-Space` (or ``Alt-` `` on a Mac) | Show completions |

Completions know each language's keywords and your own names, and on an
import line they offer modules: `import col` suggests `collections`,
`from heapq import ` its functions, `#include <` the headers, `require("`
the packages, and SQL knows the sample database's tables and columns.

## Themes

Pick Light, Dark (until you pick, it's Dark), Dracula, Monokai, Nord, or
Solarized from the header. The
**Contrast** picker at the bottom of that menu (also in the editor's settings
gear, the two stay in sync) deepens whichever theme is active, both the page
and the editor:

- **Normal**: the original palettes.
- **High**: darker backgrounds, brighter text, firmer borders, and more intense
  code colors. Every theme keeps its hues but gets more saturated, and any color
  that was under 7:1 contrast gains contrast.
- **Super**: near-black (or pure white) backgrounds, the brightest text,
  borders you can't miss, near-neon code colors with more contrast than High,
  and a thicker focus ring.

Every code color stays at 4.5:1 contrast or better at every level.

Until you pick, it's Super.

**Code background**, below Contrast in the same menu (and in the editor's
settings gear), gives every code surface one background: the editor, the code
blocks in lessons, and the output terminal. Pick the theme's own, a dark preset
(Graphite `#2e2f34`, Navy `#1c2030`, Ink `#0d1117`, Charcoal `#1e1e1e`, Slate
`#282c34`, Black), or any custom color. The text and syntax colors stay the
editor theme's, and the picker warns you if they'd be hard to read on your
color.

**Selection color**, under it (and in the editor's settings gear), sets the
color selected text is highlighted with everywhere in the app, the same in
the editors, code blocks, and output as in lessons, menus, and fields: Blue
until you pick another, the theme's own, Purple, Green, Amber, Pink, Gray, or
any custom color. There's one selection at a time: an editor's shows while
you're in it, and clicking or selecting anywhere else clears it.
It's drawn at 40% over the background, so selected code keeps its syntax
colors and stays readable on dark and light editor themes, and the picker
warns you when a color would make selections hard to see. In both pickers
the custom swatch keeps the last color you picked, even after you switch to a
preset or reload: click it to bring that color back, and click it again to
change it.

**Layout lines**, at the top of the theme menu's right column, is a slider
for the lines that divide the page: the panel's outline, the language rail,
the lesson list and its dividers (and, in full screen, the lesson list's
edge), the compiler's editor and output boxes, the cheatsheet and challenges
panel, and Previous/Next. It starts at 0, a borderless page, and sliding it
up brings the lines back. **Content
lines**, under it, does the same for the lines inside the content,
separately: tables, code blocks and `inline code`, search boxes and
dropdowns, the dividers in lessons, cheatsheets, challenges, and results, the
Cheatsheet, Challenges, Learn, and Compiler buttons, and the Example and Your
code editor in Learn. A focused field always shows its border.

**Hide scrollbars**, the switch under the line sliders, hides every scrollbar
in the app: the page's, the compiler's and Learn's panes, the lesson list,
the editors, code blocks, and output, the cheatsheet and challenges panel,
the playground and its terminal, and the menus. Everything still scrolls with the
mouse wheel, the trackpad, touch, and the keyboard. It's on until you turn
it off.

**Code comments**, a switch in the theme menu's left column, shows or hides
the comments in the code examples of lessons and cheatsheets, for reading the
code on its own (an example still prints its results when you run it). A
comment on its own line goes with its line, and copying or editing an example
leaves them out too. Directives and `TODO` lines (a starter's instructions)
always stay. Code you changed yourself always shows as you wrote it.

**Bottom shade**, the switch under it, shows or hides the shade along the
bottom of a Learn part, behind the floating Previous and Next. It spans the
whole part, the lesson, the editor, and the output, in full screen too.

**Hide tooltips**, under it, stops every hint that pops up when you rest the
pointer on something: on buttons and links, on the draggable borders, and on
the type error underlines in the editor (the Type check strip still lists
them). **Hide border highlight**, under that, keeps the draggable borders
(the lesson list's edge, the compiler's and Learn's splits, and the
playground's Explorer and terminal) from lighting up under the pointer and
while you drag them, so only the cursor changes. A border you reach with the
keyboard still lights up. Both are on until you turn them off.

**Stars**, the switch under Hide scrollbars (on until you turn it off), puts
a starry sky behind the whole app: twinkling stars that drift slowly, and soft clouds, in the theme's
colors (yellow on Light). While it's on, the page's large backgrounds go
see-through so the sky shows behind the panels, the editors and code blocks,
the output, and the terminal. Menus, dialogs, and small controls keep their
fills. **Brightness** and **Amount** (70% and 50% to begin with) set how
bright the stars are and how many there are. **Clouds** picks one of five versions: Wisps, Swirl, Band (a river
of light across the screen), Bloom (a cluster of soft glows), or Aurora
(curtains). **Cover** sets how much cloud there is, and **Where** picks the
spot it gathers around, from the top left to the bottom right. The sky runs
at up to 30 frames a second, pauses in a hidden tab, and holds still when the
system asks for reduced motion.

Under the two columns, a scroll down inside the menu, are **App font**
(Inter to begin with, or System, Helvetica, Georgia, or Comic Sans) and
**Code font** (JetBrains Mono, or Menlo, Courier New, or Comic Sans, for the
editors, code blocks, and the terminal), **Terminal
colors** (VS Code's terminal colors to begin with, its light ones under the
Light theme as in VS Code, or the editor's, or any editor theme's text,
background, and 16 colors, for every terminal), **Terminal vividness** (how strong those
colors are) and **Terminal contrast** (how far they're brightened, or
darkened on a light background, to stand out from it, keeping their hue:
5.5:1 to begin with, and vividness 120%), **Terminal line spacing**
(the height of a row, as a multiple of its text size: 1.10, with 12px text,
to begin with, as in VS Code), the **Terminal
background** and **Explorer background** (the theme's own, see-through with
the stars, or a color) with their text sizes, **Explorer highlight** (the
open file's row: none to begin with, the gray, or a color, shown as a tint
so the names stay readable), and **Editor on the right**,
which puts the compiler's editor on the right and the output and the panel
on the left, their bars a mirror image (the panel's X on the left, then
Learn back to Explorer, and the Explorer's buttons on the left too). The
menu closes from its button or a click outside it. Drag it by its top bar
or any empty part of it to move it out of the way while you watch a setting
take effect, and double-click the bar to put it back. It opens again
scrolled where you left it, after a reload too.

## How it works

```
browser ──▶ Next.js on 127.0.0.1:3000 ──▶ /api/execute ──┬─▶ Piston on 127.0.0.1:2000 ──▶ isolate sandbox
                                                        └─▶ hu-runner on 127.0.0.1:3100 ──▶ a fresh container per run
```

- The browser never talks to Piston or the runner for a run. The Next.js
  server forwards each run to whatever the course registry says runs it, and
  the runner's answers have Piston's shape, so the output reads the same.
- They all listen on `127.0.0.1` only, so nothing else on your network can
  reach them. The API also rejects requests whose `Host` isn't localhost,
  whose `Origin` is another site, or that a page on another localhost port
  sent (a dev server you started in the playground, say), and every write
  needs the app's `X-HU` header, so a web page you have open can't use your
  sandbox. The runner wants
  the token `npm run up` writes to `~/.hack-university/runner-token`.
- Every run is limited by `docker-compose.yml`: no network, 10s to run, 60s to
  compile, 512 MB of memory to run (1 GB to compile), 128 processes, and 1 MB of
  output. When a run is stopped, the reason shows above its output, and very
  long output shows its first 1,000 lines.
- SQL never reaches the server. PostgreSQL runs as WebAssembly in a Web
  Worker beside the page, loaded the first time you run SQL (about 16 MB, 5 MB
  gzipped). The playground keeps one in-memory database, and lessons and
  challenges get a fresh one for every run. A query that never ends (a
  recursive query with no stop, a runaway join) can't freeze the page: after
  15 seconds the worker is stopped, the run says it timed out, and the next one
  starts fresh (the playground back to the sample data). A huge result shows
  its first 1,000 rows and the full count.
- Exit codes the sandbox picks are explained under the output: 137 means the
  program went past its 512 MB of memory, 139 a segmentation fault (usually
  recursion too deep, or an index past the end).
- Next.js reports each build and dev session to telemetry.nextjs.org unless
  told not to, and `npm run up` tells it not to. When you run `npm run dev`,
  `npm run build`, or `npm start` yourself, `npx next telemetry disable` turns
  it off for every Next.js project you run (`npx next telemetry status` shows
  whether it's on).
- Animations run on [GSAP](https://gsap.com): the lesson list sliding, the
  drawer, menus and popups, the cheatsheet and challenges panel, check results,
  and moving between parts. They only answer what you do, never a page load,
  and the system's "reduce motion" setting turns them off.
- Hovering or focusing a link to another page loads that page in the
  background, so it opens at once when you click. (In `npm run dev` it warms
  the page's compile instead, since Next.js only prefetches in production.)
- Saved in the browser's local storage: your code (per language), your edits
  to examples, editor zoom, tab size, intellisense, line wrapping, theme,
  editor theme, contrast level, code background, selection color (and the
  last custom color of each), layout lines, content lines, code comments,
  the bottom shade, stdin open or folded (in Learn and in the compiler), and
  the stars
  (their brightness and amount, and the clouds'
  version, cover, and place). Everything
  visual is applied before the page paints, so nothing shifts on reload, and
  the menus read what's applied, so opening one never flashes the default
  first. Every border you drag (the editor's width, the same beside the
  output and beside the panel, so opening or closing the panel never moves
  it, the editor over the output, kept on its own, Learn's lesson
  list, splits, and editor/output border, and the playground's Explorer and
  terminal, folded or not) stays where you leave it, reloads included,
  and it's applied before the page paints too. Double-click a border to put
  it back. The panel and the challenge you're on live in the address
  instead.

## Project layout

```
app/[lang]/page.tsx          one prerendered page per language
app/[lang]/learn/            Learn mode: the course shell and one page per lesson part
app/playground/page.tsx      the playground, prerendered
app/api/workspaces/          opens a folder (a compiler's or the playground's) and proxies its routes to the runner
app/api/execute/route.ts     runs code in the sandbox
app/api/runtimes/route.ts    Piston's and the runner's health, for the status badge
app/api/lang/route.ts        sets the hu-lang cookie the homepage redirect reads
components/compiler/         the compiler: toolbar, editor, output, its folder's panel
components/playground/       the playground: its frame, tabs, and terminal under the editor
components/ide/              the folders' pieces: the Explorer, tabs, terminal, quick open
components/learn/            Learn mode: lesson list, lesson view, practice checks
components/chrome/           header, panel shell, the course rail, status badge
components/code/             CodeMirror editor and its settings
content/learn/               the Learn courses (JSON) and the authoring guide
content/reference/           the cheatsheets (one Markdown file per topic)
content/challenges/          the challenges (one JSON file each, all languages)
content/workspaces/          the folders' templates: each compiler's, and the playground's
content/courses.json         the course registry: every course, its row, icon, and runtime
lib/courses.ts               the registry's types and helpers
lib/compiler.ts              each compiler page's starter program
lib/sql/                     SQL: the PGlite playground, the sample database, and
                             the psql-style runner shared with the verifiers
lib/learn.ts                 reads courses and lessons at build time
lib/lesson-math.mjs          where a math course's prose has TeX, for the page and the verifier
lib/typeset.ts               typesets that TeX with KaTeX, for Learn's parts
lib/snippet-harness.mjs      turns a lesson or cheatsheet code block into a program
lib/workspace-store.ts       one folder in the browser: its tree, open files, and terminals
lib/folder-workspace.ts      what the compiler and the playground share of their folders
lib/outside-changes.ts       the review of changes made outside the editor
lib/tokenize.mjs             the syntax highlighter's tokenizer, for code blocks, editors, and verifiers
lib/search/                  the cheatsheet search (served by app/api/search)
lib/runtimes.json            language id to Piston runtime and package
lib/piston.ts                server-side Piston client
lib/runner.ts                server-side client for the local runner (TypeScript, Bash)
lib/single-checks.mjs        how a run passes a test, type test verdicts, and honesty
                             rules, shared with the verifiers
docker-compose.yml           the sandbox and its limits
docker/                      the TypeScript and Bash images (hu/node, hu/bash)
runner/                      the workspace runner, the only process that talks to Docker
lib/docker-memory.mjs        the one Docker memory threshold, shared by npm run up and the runner
scripts/setup-piston.mjs     runtime installer
scripts/setup-search.mjs     downloads the search model into .models/
scripts/verify-lessons.mjs   runs every lesson's programs in the sandbox
scripts/verify-challenges.mjs runs every challenge in every language
scripts/verify-reference.mjs lints the cheatsheets
scripts/verify-snippets.mjs  runs every code example in the lessons and cheatsheets
scripts/try-sql.mjs          runs SQL on a fresh PostgreSQL, printed like psql
scripts/try-cpp.mjs          runs one C++ file in the sandbox, as the app would
scripts/up.mjs, dev.mjs      npm run up and npm run dev
scripts/components.mjs       npm run status, add, remove, choose, clean, and uninstall
scripts/lib/components.mjs   what's installed, and installing and removing it
scripts/lib/picker.mjs       the checklist npm run up and npm run choose show
scripts/lib/retired.mjs      what the project courses used to install, for clean to find
lib/components.json          everything npm run up can install, with each part's size
scripts/verify-security.mjs  the sandbox's security suite
tests/highlight/             the tokenizer's samples and snapshots, one per language
```

## Adding a language

1. `lib/runtimes.json`: the Piston runtime and package (list them with
   `curl http://127.0.0.1:2000/api/v2/packages`).
2. `lib/components.json`: an entry with its size on disk, so `npm run up` and
   `npm run add` offer it.
3. `content/courses.json`: the course, with its label, file name, icon, row,
   `"page": "single"`, `"runtime": "piston:<id>"`, and the code fences its
   snippets run in.
4. `lib/compiler.ts`: the starter program.
5. `components/compiler/lang-icon.tsx`: the icon, when it's a new one.
6. `lib/tokenize.mjs`: its keywords and comment style (or a Lezer parser, like
   TypeScript's in `lib/lezer-tokens.mjs`), which color its code blocks and
   editors, plus a sample in `tests/highlight/samples/` for
   `npm run highlight:test`.
7. `components/code/cm-editor.tsx` and `lib/code-editor-completions.ts`: the
   grammar for indenting, folding, and bracket matching (install the matching
   `@codemirror/lang-*` package, or use a `@codemirror/legacy-modes` mode) and
   completions.
8. `npm run piston:install -- <id>`, then run a hello world.
