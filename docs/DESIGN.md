# TrackYourLot: design guide

Read this before building any screen. The pictures and mock-ups are in `docs/reference/design/`.

If the guide and a mock-up differ, ask. If something is not covered, reuse a part that is already here instead of
inventing a new style.

| File | Shows |
|---|---|
| `1-board-dark.png` | The floor board, the main screen |
| `2-lot-panel.png` | A lot open in the panel |
| `3-lot-panel-typing.png` | The warning while typing a lower number |
| `4-board-light.png` | The light theme |
| `5-factory-menu.png` | The factory switcher open |
| `6-phone.png` | The supervisor's phone screen |
| `board.html`, `phone.html` | The same screens, working. Open them in a browser to click around and measure |

## The feeling

A calm, solid tool that someone looks at all day. Dark and quiet, so that the fabrics and the problems stand out.
Buttons and cards look slightly raised, like real keys: a soft gradient, a thin light line on the top edge and a
small shadow. That raised look is what makes it feel well made, so keep it exact.

**The one special idea:** every lot shows a small tile of its own fabric. People recognise a lot by its cloth before
they read its number.

## Colours

Define these once as CSS variables and use only the names. Dark is the default. The main colour is the blue of the
logo, `#0e61db`. The pictures in `docs/reference/design/` are older and still show green.

| Name | Dark | Light | Use |
|---|---|---|---|
| `--canvas` | `#0f1111` | `#e9ebea` | Page background, sidebar |
| `--panel` | `#171919` | `#fafbfa` | The large rounded area with the board |
| `--float` | `#1d2020` | `#ffffff` | Lot panel, menus |
| `--well` | `#111313` | `#ffffff` | Text fields, the footer of a column |
| `--col` | white at 4.5% | `rgb(16 28 25)` at 4.5% | Columns, the back of a tab group |
| `--line` | white at 8.5% | `rgb(16 28 25)` at 11% | Thin borders |
| `--ink` | `#f1f4f3` | `#151a19` | Main text |
| `--muted` | `#a0aaa7` | `#56615e` | Second text |
| `--accent` | `#8bb8ff` | `#0b55c4` | Selected, progress, focus |
| `--short` | `#f7ab4a` | `#8f4700` | Missing pieces, and nothing else |
| `--short-bg` | `#f7ab4a` at 13% | `#ffeccf` | Behind the text about missing pieces |

The orange must stay special. When someone sees it on the board, pieces are missing.
A wrong entry in the form also uses it, because it is about the number of pieces.

## Raised surfaces

Used for lot cards, the factory switcher, the search field, the chosen buyer, and the chosen tab.

```css
/* dark */
background: linear-gradient(#303535, #262a2a);
box-shadow: 0 0 0 1px rgb(0 0 0 / .6), inset 0 1px 0 rgb(255 255 255 / .12), 0 1px 2px rgb(0 0 0 / .5);

/* light */
background: linear-gradient(#ffffff, #f3f5f4);
box-shadow: 0 0 0 1px rgb(16 28 25 / .12), inset 0 1px 0 #ffffff, 0 1px 2px rgb(16 28 25 / .12);
```

The main button, the same in both themes. Use it once per screen, for the most important action:

```css
background: linear-gradient(#1f6fe5, #0e61db);   /* hover: #0e61db to #0b4fb8 */
color: #ffffff;
box-shadow: 0 0 0 1px #0a47a3, inset 0 1px 0 rgb(255 255 255 / .28), 0 1px 3px rgb(6 24 47 / .45);
```

## Text

Font: **Mona Sans** (Google Fonts, with the width axis). Fallback: `system-ui, sans-serif`.

| Text | Size | Weight |
|---|---|---|
| Page title | 28px | 640, a little wide (`font-stretch: 112%`), letter spacing -0.02em |
| Title of the lot panel | 22px | the same |
| Number of pieces in the panel | 48px | the same |
| Number of pieces on the phone | 92px | the same, letter spacing -0.04em |
| Normal text, buttons | 14px, 16px on the phone | 400, and 550 to 600 for names and numbers |
| Small text | 13px | 400. Nothing is smaller than this |

- Use `font-variant-numeric: tabular-nums`, so that numbers do not jump.
- Write numbers in the Indian style: `1,020` and `1,00,000`.
- Capital letter only at the start: "Quality check", not "Quality Check" and never "QUALITY CHECK".

## Shape and space

- Rounded corners: panel 18px, columns and lot panel 16px, cards 13px, buttons 11 to 12px, small tags 7px.
- The space around the page is 8px. The panel has 24px inside. Columns are 10px apart and cards 8px.
- The sidebar is about 232px wide, or 70px when it is small, and the lot panel is 372px.
- On touch screens, everything that can be tapped is at least 44px high.

## Fabric tiles

36px on a card (radius 9px), 56px in the panel (radius 14px). Draw them with CSS gradients, not image files. The exact
gradients are in the `CLOTH` list in `board.html`: denim, stripe, check, mustard, dots, navy, linen and pin.
Every tile has a thin dark edge and a light line on top:

```css
box-shadow: inset 0 0 0 1px rgb(0 0 0 / .22), inset 0 1px 0 rgb(255 255 255 / .35), 0 1px 3px rgb(0 0 0 / .3);
```

## Parts

**Column.** At the top: a ring, the stage and the number of lots. The ring fills up from cutting (empty) to dispatch
(full). At the bottom: the supervisor and the total pieces. An empty column says "No lots here."

**Lot card.** Fabric tile, "Lot 101", garment, then "480 pcs". Only if pieces are missing: a "20 short" tag on the
right. The chosen card has a 2px accent line around it. On hover it rises by 2px.

**Totals.** "13 lots: 11 in production, 2 dispatched", and next to it "32 pieces short" in orange. The numbers always
match the cards that are showing.

**Moving parts.** GSAP makes the chosen tab, buyer and theme glide, moves a card to its new column and draws the tour.
A mouse can drag a card to the next column; dropping it opens the lot with the number ready to type over. Grey shapes
stand in for the board, a lot and its history while they load.

**Tour.** Seven short steps for a first visit, with one part of the screen lit at a time. The Tour button starts it again.

**Lot panel.** It slides in from the right in 0.24 seconds and floats over the board with a deep shadow. From the top:
fabric and name, the large number "480 of 500 pieces", a progress line in six parts (orange where pieces went
missing), the warning, the form, the history with the newest first.

**Factory switcher.** At the top of the sidebar, with the first letter of the factory on its own colour. The menu opens
below it and marks the current one.

**Buyers.** A list with the logo of each buyer and the number of lots. The chosen one is raised.

**Small sidebar.** A button shrinks the sidebar to its icons and logos. The browser remembers it. Only then do the
icons have tooltips. The buttons for the tour and the sidebar always have one, because they have no words.

**3D view.** The same lots as carts, in the same filters. A room shows four carts, then "+2 more", which opens the
board. The route on the floor is orange, as in the approved picture. That is the one exception to the orange rule.
While it loads, the page says "Building the 3D factory".

**Phone screen.** One lot, one question and one large number. Four keys: -10, -1, +1, +10. The main button is at the
bottom, where the thumb is.

## Icons and logos

Use Lucide icons, 2px lines, in the text colour or the accent.

| Stage | Icon | Buyer | Icon and colour |
|---|---|---|---|
| Cutting | `scissors` | Harbor Basics | `anchor` on `#c27a1e` |
| Stitching | `spool` | Nila Kids | `moon-star` on `#c04c78` |
| Washing | `washing-machine` | Oak and Thread | `tree-deciduous` on `#2f6fc4` |
| Quality check | `clipboard-check` | Sutra Home | `house` on `#7560cf` |
| Packing | `package` | | |
| Dispatch | `truck` | | |

The mock-ups show a ring for the stages and folders for the buyers. Keep the ring on the board. Use the stage icons in
the lot panel and in the 3D view, and the buyer logos in the sidebar, the lot panel and on the carts. Kite Apparel's
three buyers: Northwind Wool `wind` on `#2f8481`, Pebble Junior `toy-brick` on `#94751a`, Tarn Outdoor `mountain` on
`#4a6db0`.

## Words

- Short and plain, as you would say it on the factory floor.
- Buttons say what happens: "Move to quality check", not "Submit".
- Warn before, not after: "This marks 8 pieces short in washing."
- Errors say what to do: "Someone already moved this lot. Here is where it is now."

## Everyone can use it

- Text contrast is at least 4.5:1 in both themes.
- Colour is never the only sign. Orange always comes with words such as "20 short".
- Everything works with the keyboard, with a visible 2px accent outline. Only the search box differs: its icon turns
  blue. Escape closes the panel and the menus.
- With "reduce motion" on, nothing slides or rises.

## Please avoid

- A second accent colour, or orange for buttons, links or decoration
- Gradients on backgrounds, glowing edges, glass effects
- Large number tiles across the top of the page. The totals are one line of text
- Emojis, capital letters for labels, or text below 13px
- Ready-made component themes that look like every other dashboard

## Check a screen

Before saying a screen is finished, take a screenshot at 1440 × 900 and put it next to the picture here. List what
differs. Then check 360px wide, the light theme, and the keyboard.
