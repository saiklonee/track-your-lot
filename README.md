# TrackYourLot

A production dashboard for garment factories: it shows where every lot of garments is, and in which stage pieces went missing.

![The factory floor, with one lot open](docs/pictures/board.png)

This is a portfolio project. The factories, people and lots are made up.

## What it does

A lot is one batch of garments. It moves through the stages of its factory: usually cutting, stitching, washing, quality check, packing and dispatch.

- **The board** shows every lot in its stage: the garment, the buyer, the number of pieces, and an orange "20 short" when pieces are missing.
- **Moving a lot** asks how many pieces are leaving, and says what will happen before it happens: "This marks 8 pieces short in washing."
- **Dragging a card** to the next column does the same.
- **The 3D view** shows the same lots as carts in a small factory. When a lot moves, its cart rolls to the next room.
- **A short tour** explains the board on the first visit.
- **The history** of a lot shows who had it, what came in, what went out and where pieces were lost.
- **Factory settings** add, change and remove stages, because factories do not all work in the same steps. The board and the 3D view follow.
- **People** have a role, a face and a page with the lots in their stage.
- **New lots** start in the first stage, with a drawing of the garment in its own fabric.
- **A phone screen** lets a supervisor move a lot with four large keys.
- Two factories, search, filters by buyer, a dark and a light theme, and full use by keyboard.

![The same lots in the 3D view](docs/pictures/3d.png)

<img src="docs/pictures/phone.png" alt="The phone screen for a supervisor" width="260">

## How it is built

```mermaid
flowchart LR
  Browser -->|/api| Web["Website<br/>Next.js, React"]
  Web -->|passes /api on| API["API<br/>Express"]
  API -->|SQL| DB[("Postgres<br/>on Neon")]
  Shared["Shared types and rules<br/>Zod"] -.-> Web
  Shared -.-> API
```

| Folder            | What is in it                                                                   |
| ----------------- | ------------------------------------------------------------------------------- |
| `apps/web`        | The website: Next.js, React, Tailwind CSS, TanStack Query, GSAP, Three.js       |
| `apps/api`        | The API: Express and plain SQL. Routes call services, and services call queries |
| `packages/shared` | The stages, the types and the checks that both sides use                        |
| `docs`            | The build plan and the design guide                                             |

Everything is TypeScript. Node.js 26 runs the API's TypeScript directly, so the API has no build step.

## Three decisions

**1. Missing pieces are calculated, never typed in.** Every move saves how many pieces came in and how many went out. The missing pieces are the difference, so the number and the history can never disagree. The cost: a mistake can't be corrected by typing over it. The app has no way to correct a wrong move yet.

**2. A move locks its lot.** The API reads the lot with `SELECT ... FOR UPDATE`, saves the move and updates the lot in one transaction. If two supervisors press the button at the same moment, the second waits, and then hears that the lot has already moved. The cost: the second person waits for a moment, and every move needs a few trips to the database. The database also refuses broken rules by itself, for example more pieces out than in.

**3. Plain SQL instead of an ORM.** The queries are short, and the locking is easy to see. The cost: the types of the query results are written by hand, so tests have to prove that they match. The website also checks every answer of the API with the shared Zod schemas.

## Run it

You need Node.js 26 and a Postgres database. A free one from [Neon](https://neon.com) works.

```sh
npm install
cp .env.example .env     # then put your database address in .env
npm run db:migrate       # makes the tables
npm run db:seed          # adds the sample data
npm run dev
```

Open <http://localhost:3000>. `npm run db:reset` puts the sample data back.

## Test it

```sh
npx playwright install chromium   # only the first time
npm run check
```

This checks the style and the types, runs the tests, builds the website and then uses it in a real browser. GitHub runs the same on every push. The tests use separate tables, or undo what they did, so the data in your database stays the same.

The tests cover two people moving one lot at the same time, a move that fails halfway, a lot asked for through the wrong factory, a double click, and the API being down. The two tests that click inside the 3D view need a graphics card, so they run on a normal computer but not on GitHub.

## What is left out, and why

- **Logins.** Anyone can open the demo and try it. A role says what someone does, but does not limit what you can click. Each visitor can send only a limited number of changes per minute, and anyone can put the sample data back. A real factory would need accounts.
- **Undo.** Lots only move forward. A real product would add a correction that stays in the history.
- **Moving stages around.** To change the order, remove a stage and add it in the right place. A lot that is already past a new stage does not go back.
- **Live updates.** The board updates after your own moves and when you come back to the tab, but not at the moment someone else moves a lot.

## Credits

- The 3D models were made with sand3d ([Apache-2.0](apps/web/public/models/sand3d-license.txt)) and are drawn with [Three.js](https://threejs.org) and [React Three Fiber](https://r3f.docs.pmnd.rs) (both MIT).
- The icons are from [Lucide](https://lucide.dev) ([ISC](apps/web/components/lucide-license.txt)). The font is Mona Sans.

## How AI was used

I planned the project and chose the design, the tools and the rules. Claude Code, an AI coding assistant, wrote the code and the tests from that plan. The plan and the design guide are in [`docs`](docs).
