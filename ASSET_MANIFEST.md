# Asset manifest

Nothing here was copied from another game or from the reference screenshots. No image generator and no paid service was used.

| Asset | Where | Made by | Licence |
|---|---|---|---|
| Body, 24 hairstyles, 48 outfits, walk, run and idle in 8 directions | `assets/avatar/*_move.png` | **Supplied by you** (Avatar Atelier packs). Repacked as grey role maps; colours are put back at run time from the packs' own palettes | As supplied: `tools/avatar/rig/`, its vendor licence is included |
| 37 more poses of 8 frames in 4 directions: seated, working, reactions | `assets/avatar/*_{seat,work,react}.png` | Added in this project by moving the supplied rig; body, hair and clothes come from the supplied generators | Same as the packs |
| Hand-held things (book, broom, tray, guitar and so on) | `assets/avatar/held_*.png` | Original code | Project |
| Portrait bases and 48 outfits, 128 x 128 | `assets/avatar/portrait_face.png`, `portrait_fit_*.png` | **Supplied by you**, repacked | As supplied |
| Portrait hair, 24 styles | `assets/avatar/portrait_hair.png` | 23 redrawn in this project after the supplied walking sprites; M01 is the supplied one with its light smoothed. Same size, roles, IDs and dyes | Project |
| Ten expressions, glasses, five more eye colours | `portrait_face.png`, `glass_*.png` | Added in this project | Project |
| 78 pictures of 62 places and 32 pieces of room furniture, with depth masks | `assets/scenes/`; source in `tools/art/` | Painted by original code, lit in the Pixelcore engine | Project; engine per its own licence |
| Activity cards | drawn at run time from the place, the station and your character | Original code | Project |
| Icons 20 x 20 | `src/art/icons.ts` | Original code | Project |
| Panel frames, paper texture, O and X marks | `src/art/frames.ts`, `src/components/ui.tsx` | Original SVG and CSS | Project |
| Music (16 pieces) and 29 sound effects | `src/utils/audio.ts` | Synthesised in the browser, no audio files | Project |
| Gowun Batang Bold, Gowun Dodum | `assets/fonts/`, reduced to the characters used | Yanghee Ryu | SIL Open Font License 1.1, copy in the folder |
| Questions, story, dialogue, endings | `content/`, `src/data/` | Written for this project by Claude | Project, provisional |

## How the pieces fit

- **One appearance record** (`Look` in `src/types`): sex, skin, hair, hair colour, eye colour, outfit, scheme, dyes, glasses.
  The walking figure, every pose, the portrait, activity cards, save slots and the wardrobe all read it.
- **Frames**: body cell 64 x 64, foot pivot (32, 58). Hair cell 80 x 80, pivot (40, 66). Eight frames. Idle 6, walk 9, run 12 frames a second.
  Direction order S SE E NE N NW W SW, exactly as supplied. Sheets are loaded when first needed and old ones are dropped.
- **Scale**: people and places share one pixel grid, shown at 3x (4x in dialogue). Portraits are shown only at whole-number scales.
- **Occlusion**: each place has a mask that says how far forward each pixel of furniture stands. It hides people behind it, except for
  arms and hand-held things, which rest on top of desks.

## Rebuilding

- `npm run art` repaints places (about three minutes).
- `python3 tools/avatar/render_poses.py --pack <studio>` then `python3 tools/avatar/pack_portraits.py <studio>` rebuild the characters.
  `<studio>` is the unpacked `Avatar_Atelier_Modular_Portrait_System/avatar-studio`. `verify.py <studio>` compares the result with the originals, except portrait hair. `portrait_sheets.py` makes the comparison sheets in `production/qa/portraits/`.

## Added in 2.0

| Asset | Made with | Used for |
|---|---|---|
| 29 drawings of 64 x 48 px: 4 meal trays, 13 dishes and snacks, 8 contests, 3 game lengths, 1 notice | Drawn in code for this game, `src/art/pics.ts` | Meal plans, restaurant, notice board, length choice, new-activity notice |
| 7 icons of 20 x 20 px: four seasons, basket, warning, help | `src/art/icons.ts` | Shops, wardrobe, warnings |

The two design sheets sent for 2.0 were used for layout only; no pixels were copied from them. No outside assets, paid services or paid calls were used.

## Changed in 2.1

| Asset | Made with | Change |
|---|---|---|
| `classroom.png`, `socialroom.png` and their depth maps | `tools/art/render.mjs`, Pixelcore light | Same room, walls, board and teacher's desk. Student desks and chairs drawn facing the board |
| Encounter badges, friend notice, save notice | CSS and the existing portrait renderer | New, no image files |

No outside assets, paid services or paid calls were used.
