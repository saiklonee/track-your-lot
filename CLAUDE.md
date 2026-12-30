# TrackYourLot

A production tracking dashboard for garment factories. Each lot (one batch of garments) moves through
cutting, stitching, washing, quality check, packing and dispatch. The app shows where every lot is and
where pieces went missing.

It is a portfolio project with sample data. The person building it has to be able to explain
every part of it, so clear code matters more than clever code.

## Read first
- `docs/PLAN.md`: the stages, the database, the API and the rules. Follow it.
- `docs/DESIGN.md`: how every screen looks and what it says. Read it before any work on a screen.
- `docs/reference/`: the approved design, the sample data and the working 3D demo. Use these files as a
  reference. Do not import from this folder, and do not change it.

## How to work
- Do one stage of `docs/PLAN.md` at a time. Then stop and wait for my OK.
- Before a stage, tell me in simple words what you will build and why. Keep it short.
- Parts marked **I write this** are mine. Set up the file, the types and the failing tests, explain the
  idea, and stop. Do not write the solution unless I ask for it. Then review what I wrote.
- After a stage, tell me what works, what does not, and how I can check it myself. Then ask me the
  "Explain it back" questions, one at a time, and correct me where I am wrong.
- Say that a test passed only if you ran it.
- Check the current docs of a library before you use it. Do not rely on memory.
- Use free plans only. Ask before adding a paid service or a library that is not in the plan.
- If the plan is wrong or unclear, say so and ask. Do not quietly do something else.

## Rules that must never break
- A lot moves one stage at a time, forward only.
- The number of pieces can never go up.
- A move and the update of its lot are saved in one transaction, or not at all.
- Every query for lots or moves is limited to one factory.
- Missing pieces are calculated from the moves. They are never typed in.
- SQL values always go in as parameters, never by joining strings.

## Words
- **Lot**: one batch of garments with a number, such as Lot 101.
- **Short**: pieces that went missing. 500 went in and 480 came out, so 20 short.
- **In production**: not yet in dispatch. **Dispatched**: in the dispatch stage.

## Design
The full guide is `docs/DESIGN.md`. The rules people forget most:
- Orange means one thing only: pieces are missing. Do not use it for anything else in the dashboard.
- Blue (`#0e61db`, from the logo) is the main colour. Dark is the default theme, and light works too.
- Text must be readable (contrast 4.5:1), everything works with the keyboard, and touch targets are at
  least 44px on touch screens.
- Compare each finished screen with its picture in `docs/reference/design/`, and tell me what differs.

## Git
- This repo is public. Never commit `.env`, passwords or keys. Keep `.env.example` up to date.
- Make small commits with clear messages, one idea each. Ask before you push.
