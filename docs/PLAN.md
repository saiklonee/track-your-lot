# TrackYourLot: build plan

Build this in stages, in order. Stop after each one and wait for an OK.

**The app is ready to show after stage 6.** Stages 7 and 8 are extras and must not delay it.

| Stage | What you get at the end |
|---|---|
| 1. Setup | An empty web page that talks to an empty API |
| 2. Database | Two sample factories with 20 lots |
| 3. API | Every request works and is tested |
| 4. Floor board | The dashboard with real data, and the factory switcher |
| 5. Moving lots | The lot panel, the move button and the phone screen |
| 6. Online | A public link, a README and a video |
| 7. 3D view | The 3D factory, showing the real lots |
| 8. Message to draft | A pasted message becomes a move that a person approves (optional) |

## What it does

1. The owner opens the site and sees every lot in its stage.
2. A supervisor moves a lot on and enters how many pieces are leaving.
3. If fewer pieces leave than came in, the lot is marked short straight away.
4. Every move is kept, so the owner can see in which stage the pieces went missing.
5. The owner can add lots, people and stages. Factories do not all work in the same steps.

**Not in this project:** login, invoices, real WhatsApp messages, a mobile app. The README
says so. Without a login, the factory switcher separates the data but does not protect it.

## Reference files

| File | Use it for |
|---|---|
| `docs/DESIGN.md` | The design guide: colours, sizes, parts and words |
| `docs/reference/design/1-board-dark.png` to `6-phone.png` | How the five desktop screens and the phone screen look |
| `docs/reference/design/board.html` | Exact colours, spacing, buttons, icons and fabric patterns of the board |
| `docs/reference/design/phone.html` | The same for the supervisor's phone screen |
| `docs/reference/seed.json` | The sample data. Use it exactly as it is |
| `docs/reference/3d/` | The working 3D factory, for stage 7 |

`board.html` and `phone.html` are mock-ups in a special format, not code to copy into the app. Take the colours
(the `--canvas`, `--panel`, `--ink` list), the sizes and the behaviour from them, and rebuild the screens as
proper React components.

## Tools

| Part | Choice |
|---|---|
| Language | TypeScript everywhere, in strict mode |
| Web | Next.js (App Router), Tailwind CSS, TanStack Query |
| API | Express, Zod to check what comes in |
| Database | Postgres, with the `pg` library and plain SQL files |
| Tests | Vitest, Supertest for the API, Playwright for one browser test |
| Hosting | Neon for Postgres, Vercel for the web app and the API |

Plain SQL instead of an ORM is a choice: the queries are few, and they should be easy to explain.
A separate Express API instead of Next.js routes is a choice too: it keeps the API usable by a phone app
later.

## Folders

```
apps/web          Next.js: what people see
apps/api          Express: checks requests, reads and saves data
  db/migrations   numbered SQL files
packages/shared   the stages, the types and the Zod schemas, used by both
docs              this plan and the reference files
```

Use npm workspaces. `npm run dev` starts both apps, and `npm run check` runs lint, types, tests and build.

## Database

A factory starts with these stages, in order: `cutting`, `stitching`, `washing`, `quality_check`, `packing`,
`dispatch`. It can add more, up to 10, and remove any of them except `dispatch`, which always stays the last.

**factories**: `id`, `name`, `city`

**people**: `id`, `factory_id`, `name`, `role`, `face`. The role is `owner`, `manager`, `supervisor` or `worker`,
and a factory has one owner. `face` is the name of a picture. A role says what someone does. There are no logins,
so it does not limit what anyone can click.

**stages**

| Column | Meaning |
|---|---|
| `factory_id`, `key` | Primary key. The key never changes, so a stage can get a new name and keep its history |
| `name`, `icon` | What the screen shows |
| `position` | 1 for the first stage. Empty for a stage that was removed: old moves still need its name |
| `supervisor_id` | Who looks after it. Always someone of the same factory |

**lots**

| Column | Meaning |
|---|---|
| `id` | Primary key |
| `factory_id` | Which factory it belongs to |
| `lot_number` | Text, such as `099`. Unique inside one factory |
| `garment`, `buyer`, `fabric` | Text. `fabric` is one of the pattern names in `seed.json` |
| `start_pieces` | Pieces at the beginning, more than 0 |
| `current_stage` | Where it is now |
| `current_pieces` | From 0 to `start_pieces` |
| `created_at`, `updated_at` | Times |

**moves**

| Column | Meaning |
|---|---|
| `id` | Primary key |
| `lot_id` | Which lot |
| `from_stage`, `to_stage` | The stage it left and the one it entered |
| `pieces_in`, `pieces_out` | `pieces_out` is from 0 to `pieces_in` |
| `moved_by` | The name of the supervisor of the stage it left. Saved as text, so old history stays right when a supervisor changes |
| `created_at` | Time |

Let the database guard the rules as well: `CHECK` for the piece counts, a trigger that lets a lot go only to the very next stage of its factory
(a `CHECK` can not look in another table), `UNIQUE (factory_id, lot_number)`,
`UNIQUE (lot_id, from_stage)` so that a lot can leave a stage only once, foreign keys, and an index on
`lots (factory_id, current_stage)`.

`current_stage` and `current_pieces` repeat what the moves already say. That is on purpose, so that the
board reads one table. It is safe because both are saved in the same transaction. A test compares them.

**Short** is calculated: for a lot it is `start_pieces - current_pieces`, and for a stage it is
`pieces_in - pieces_out` of that move.

## API

All answers are JSON. Errors look like `{ "error": { "code": "PIECES_TOO_HIGH", "message": "..." } }`,
with a message that a supervisor understands.

| Request | What it does |
|---|---|
| `GET /api/health` | Says that the API and the database answer |
| `GET /api/factories` | All factories, with their number of lots |
| `GET /api/factories/:factoryId/board` | The factory, its people, its stages, its lots and the totals |
| `GET /api/factories/:factoryId/lots/:lotId` | One lot with its history |
| `POST /api/factories/:factoryId/lots/:lotId/moves` | Moves a lot to the next stage |
| `POST /api/factories/:factoryId/lots` | Adds a lot, in the first stage |
| `PUT /api/factories/:factoryId` | Changes the name and the city |
| `POST /api/factories/:factoryId/people`, `PUT` and `DELETE .../people/:personId` | Adds, changes or removes a person |
| `POST /api/factories/:factoryId/stages`, `PUT` and `DELETE .../stages/:key` | Adds, changes or removes a stage |
| `POST /api/demo/reset` | Puts the sample data back |

A move sends `{ "fromStage": "washing", "piecesOut": 472 }`. The server works out the next stage. `fromStage`
is there so that a double click or an old page cannot move a lot twice.

The five changes to a factory answer with the whole new board, so the page never shows half of a change. A stage that
still has lots can not be removed, and a person who looks after a stage can not be removed.

| Problem | Status | Code |
|---|---|---|
| Not a whole number, or below 0 | 400 | `INVALID_INPUT` |
| Lot not found, or it belongs to another factory | 404 | `LOT_NOT_FOUND` |
| The lot is no longer in `fromStage` | 409 | `LOT_ALREADY_MOVED` |
| The lot is in dispatch | 409 | `LOT_DISPATCHED` |
| More pieces out than in | 422 | `PIECES_TOO_HIGH` |

How a move works, all in one transaction:
1. Read the lot with `SELECT ... FOR UPDATE`, so that two people cannot move it at the same moment.
2. Check the rules.
3. Add the row to `moves`.
4. Update `current_stage` and `current_pieces` of the lot.
5. Commit. If anything fails, roll back.

Anyone can open the demo and change it, so limit all changes per visitor, allow at most 60 lots,
40 people and 10 stages in a factory, and allow a reset at most once a
minute.

---

## Stage 1: Setup

**Build**
- `.gitignore` in the very first commit, before any password exists.
- The folders, npm workspaces, strict TypeScript, ESLint and Prettier.
- An Express API with `GET /api/health`, and a Next.js page that shows its answer.
- Postgres for development on a free Neon database, on its own `dev` branch. No Docker. The connection string is
  only in `.env`, as `DATABASE_URL`.
- `.env.example`, and a GitHub Actions workflow that runs `npm run check`.

**Done when**
- [ ] `npm install`, then `npm run dev`, shows a page that says the API is running.
- [ ] `npm run check` passes on my computer and on GitHub.

**Explain it back:** What does each folder do? Why is the API separate from the website? What is in `.env`,
and why is it not in Git?

## Stage 2: Database

**Build**
- The SQL migrations for the four tables, and a small script that runs the new ones in order.
- A seed script that reads a copy of `docs/reference/seed.json`. `piecesOutPerStage` lists the pieces that
  left each finished stage, in order. Create the moves from it, then the current stage and pieces.
  Give the moves believable times in the days before today.
- `npm run db:migrate`, `npm run db:seed` and `npm run db:reset`. A reset always gives the lots the same ids, so that
  links such as `/factories/1/lots/6/move` keep working.
- Tests use the same `dev` database. Each test works inside a transaction that is never saved, so the data in it does
  not change. GitHub Actions uses a temporary Postgres.

**I write this:** the SQL query that lists the lots of one factory which are short, with the stage where the
pieces went missing.

**Done when**
- [ ] After a reset there are 2 factories, 12 supervisors, 20 lots and 46 moves.
- [ ] Marigold Garments has 13 lots, 2 of them dispatched, and 32 pieces short.
- [ ] Kite Apparel has 7 lots, 1 of them dispatched, and 18 pieces short.
- [ ] The database itself refuses a move with more pieces out than in, and a move that skips a stage or goes back.
- [ ] Lot 101 has id 6 after every reset.
- [ ] A test shows that every lot's current stage and pieces match its moves.

**Explain it back:** Why are there two tables, `lots` and `moves`, and not one? What does a foreign key do?
Why is "short" calculated and not saved?

## Stage 3: API

**Build**
- All requests in the table above, with Zod schemas in `packages/shared`.
- Split each part into route (reads the request), service (the rules) and queries (the SQL).
- One place that turns errors into answers. It never shows SQL or a stack trace.

**I write this:** `moveLot`, the service that moves a lot in one transaction. Claude Code first writes the
tests for it and explains transactions and `FOR UPDATE`.

**Done when**
- [ ] A normal move works, and a move with fewer pieces marks the lot short.
- [ ] Every problem in the error table has a test.
- [ ] Two moves of the same lot at the same time: one works, the other gets 409, and there is one new row.
- [ ] If saving the lot fails, the move is not saved either.
- [ ] Asking for a Kite lot through Marigold gives 404.

**Explain it back:** What happens, step by step, when I move Lot 101? What goes wrong without a transaction?
Why 404 and not 403 for a lot of another factory?

## Stage 4: Floor board

**Build**
- The colours and the font (Mona Sans) from the design, for dark and light.
- The sidebar: logo, factory switcher, search, buyers with their counts, theme.
- The board: six columns with the stage icon, number of lots, supervisor and total pieces. A card shows the
  fabric, lot number, garment, pieces, and an orange "20 short" when pieces are missing.
- The line of totals, "13 lots: 11 in production, 2 dispatched", and the tabs All lots, Short and Nothing short.
- An icon for every stage and a logo for every buyer, the same ones as in `docs/reference/3d/icons.js`.
- The chosen factory is in the address (`/factories/1`), so a link opens the right one.
- Loading, empty and error states. An error offers "Try again".

**I write this:** the function that filters lots by buyer, tab and search text, with its tests.

**Done when**
- [ ] The board looks like `1-board-dark.png` and `4-board-light.png` at 1440px wide.
- [ ] The totals match the cards, with every filter and in both factories.
- [ ] Switching the factory changes the lots, buyers, supervisors and totals.
- [ ] Everything works with the keyboard alone.
- [ ] Stopping the API shows a clear message, not a blank page.

**Explain it back:** How does a lot get from the database to the card on the screen? What does TanStack Query
do for us?

## Stage 5: Moving lots

**Build**
- The lot panel: it slides in from the right with the pieces, the progress line, the warning, the form to move
  the lot, and the history. Escape and the X close it.
- While typing, say what will happen: "This marks 8 pieces short in washing." Moving 0 pieces is allowed, with a clear
  warning.
- After a move, the board, the totals and the history update without reloading the page.
- If someone else moved the lot first, say so and show the new state.
- The phone screen at `/factories/1/lots/6/move`: the large number, the buttons -10, -1, +1 and +10, and one
  button to move.
- The board on a phone: the columns scroll sideways, and nothing is cut off at 360px.
- A "Reset demo data" button.
- Added later: dragging a card, a tour for a first visit, grey shapes while loading, and GSAP (free) for movement.

**I write this:** the function that takes a lot and a number of pieces and returns the message and whether the
move is allowed. The panel and the phone screen both use it.

**Done when**
- [ ] Moving Lot 101 with 472 pieces puts it in quality check with 28 short, and the history shows both losses.
- [ ] A double click makes one move.
- [ ] A Playwright test opens the board, moves a lot and finds it in the next column.
- [ ] The phone screen works on my real phone.

**Explain it back:** The browser already checks the number. Why does the server check it again? What happens
if two supervisors press the button at the same moment?

## Stage 6: Online

**Build**
- The live database on Neon, on a different branch from `dev`, with migrations and sample data. The API and the web app on Vercel. Check the current
  Vercel docs for running Express, and use Neon's pooled connection.
- Mark the live database, so that `npm run db:reset` refuses to touch it:
  `alter database <name> set app.environment = 'live'`.
- Let only the website call the API from a browser. The website passes `/api` on to the API, so the browser sees
  one address and the API needs no CORS headers. Without them, browsers do not let other websites read it.
- The request limits, and a page title, description and preview picture for shared links.
- The README, in this order: one sentence and the live link, a picture, what it does, how it is built (a small
  diagram), three decisions with what they cost, how to run it, how to test it, what is left out and why, and
  how AI was used.

**I write this:** the "three decisions" part of the README, in my own words.

**Done when**
- [ ] The link opens in a private window without a login, on a laptop and a phone.
- [ ] The first load after a quiet hour works. If the free plan needs time to wake up, the page says so.
- [ ] No password or key is anywhere in the Git history.
- [ ] Someone else can run the project with the README alone.
- [ ] I recorded a video of about 60 seconds: open the board, move a lot, show the missing pieces.

**It is now ready to show to people.** Do not wait for the next stages.

## Stage 7: 3D view

**Build**
- A "Board" and "3D" switch on the factory page. The board stays the first view.
- Rebuild `docs/reference/3d/factory.js` with React Three Fiber, in small components: room, cart, worker,
  supervisor, truck. Use the models in `docs/reference/3d/models/`.
- The carts show the real lots. Clicking a cart opens the same lot panel as on the board. A real move makes the
  cart roll to the next room.
- The supervisor in each room shows the name from the database.
- Keep the outline when you point at something, the Start and End points, and the icons.
- Load the 3D code only when someone opens it. If 3D does not work on a device, say so and show the board.
  Respect "reduce motion".

The models were made with sand3d (`docs/reference/3d/factory_models.py`), which is open source under
Apache-2.0. The icons are from Lucide. Copy the licence files from `docs/reference/3d/lib/` and credit both in the
README. In the models, the colour `#ff00ff` stands for the fabric of a lot and `#00ff00` for a worker's shirt.
The app swaps them.

A room holds four carts. When a stage has more lots, its sign says "+2 more", and that opens the board.

**Done when**
- [ ] Moving a lot in either view shows in the other.
- [ ] Opening the board does not download the 3D code.
- [ ] It runs smoothly on my laptop and is usable on my phone.

**Explain it back:** How does a cart know where to go? Why is the 3D code loaded separately?

## Stage 8: Message to draft (optional)

**Build**
- A box where you paste a message such as "Lot 101 washing done, 472 pcs".
- The app reads the lot, the stage and the pieces, and shows a draft: "Move Lot 101 to quality check with 472
  pieces, 8 short?" Nothing changes until someone presses Approve.
- Approving uses the same `moveLot` as the button. There is no second way to move a lot.
- Read the message with simple rules first, not with AI. If something is unclear, ask, and never guess.

**I write this:** the function that reads the message, with tests for at least 10 messages, including wrong and
messy ones.

**Done when**
- [ ] A message that cannot be understood never creates a draft with made-up numbers.
- [ ] A draft that is out of date is refused in the same way as an old page.

---

## What to type for each stage

**First message**

> Read CLAUDE.md and docs/PLAN.md, and look at the files in docs/reference. Do not write any code yet. Tell me in
> simple words what we are building, and list anything in the plan that is unclear or that you would change. Then
> wait for my OK.

**To start a stage** (change the number)

> Start stage 1 of docs/PLAN.md. First tell me in simple words what you will build and why. Wait for my OK, then
> build it. Stop at the parts marked "I write this". At the end, go through the "Done when" list and show me how you
> checked each point.

**When I am stuck on my part**

> I am stuck on my part of this stage. Give me a hint, not the solution. This is what I tried and what happened:

**Before the next stage**

> Ask me the "Explain it back" questions for this stage, one at a time. Correct me where I am wrong.
