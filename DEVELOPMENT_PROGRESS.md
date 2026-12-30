# Development progress

Version 2.4 alpha, 30 December 2026: school years 3 to 6. Before it, 2.3: curriculum, work and careers; 2.2: final checks and the GitHub Pages package; 2.1: automatic saving, a hands-on first lesson, encounter badges and the story of script v3.

## What 2.4 changed

- **School year.** `GradePick` in `Title.tsx` comes before the story and the character. `Game.grade` keeps it; nothing in the calendar touches it.
- **Questions.** 2,693 in `src/data/questions/g3` to `g6`. `bank(year)` in `data.ts` is the only place they are taken from; a year never borrows from another.
- **Subjects.** `YearSystem.ts` answers which subjects a year has and what stands in for 실과 in years 3 and 4 (activities, contests, scenes, career conditions).
- **Saves.** Version 8. Older games become year 5 and lose nothing; a queued question of another year is replaced.
- **Teacher page.** Units are switched per year; imported questions may name a year (`g`), otherwise year 5.

## What 2.3 changed

- **Subjects.** 음악 and 미술 are lessons with their own questions; 그림 연습 and 악기 연습 stay under 자기계발. 과학 탐구 is new. The bank has 781 questions in textbook order.
- **Work and exercise.** No questions. Five numbers are drawn on Monday and saved; each is compared with the day's chance (`dayChance` in `ActivitySystem.ts`). Exercise shows a short optional mission while the days pass.
- **Careers.** Four stages, an activity matrix for all 40 careers (`content/careers.txt`), an uncapped score in five weighted parts (`CareerSystem.ts`), and a choice at graduation. Six endings for those still looking.
- **Friends.** Invitation, appointment and chance meeting are separate states (`MeetingSystem.ts`, `content/dates.txt`). Each friend has four possible futures, drawn once on the last day and saved.
- **Small things.** NEW marks that clear when seen, and a question after buying clothes.
- **Saves.** Version 7. Older games gain the two subjects, finish a week already begun by its old rules, and are asked for experience only in proportion to the time left.

## What 2.2 changed

| Area | Where |
|---|---|
| Careers that rest on schooling ask for half the answers right (`advanced`) | `needs`, `understood` in `CareerSystem.ts`, `advanced` in `balance.json`, the career room in `Panels.tsx` |
| Two events whose condition holds a `|` could never happen and had a broken title | header rule in `scripts/content.mjs` |
| 봄 소풍 always lost its month to a main scene; 다음에는 지지 않아 asked for more rivalry than the game gives | `4_season.txt`, `3_random.txt` |
| An outdated question (number of metropolitan cities), unclear wording, wrong particles in number questions | `content/questions`, `scripts/mathbank.mjs` |
| Pictures 22% smaller with every pixel the same; code in three parts that load together; text shows before the fonts arrive | `assets/`, `vite.config.ts`, `styles.css` |
| Publishing | `.github/workflows/deploy.yml` |

## What 2.1 changed

| Area | Where |
|---|---|
| Automatic saving: 0.3 s after a change, grouped, at once when the page closes, only to the slot in use | `flush` in `src/store/game.ts`, `AutoSaved` in `ui.tsx` |
| Checkpoint for the day before: still a separate text inside the save (`check`), written only on a morning | `remember`, `retry` in `Game.ts` |
| Tutorial: step kept in the save (`tut.at`), two bright places, the box keeps clear of them, `assign` steps | `tutorials.json`, `Guide.tsx` |
| Planner draft kept in the save (`draft`), separate from the confirmed plan (`slots`) | `Schedule.tsx`, `draft` in `Game.ts` |
| Month end without a screen; the numbers are in 일지 > 달마다 | `settle` in `Game.ts`, `Months` in `Panels.tsx` |
| Badges: the same function decides the badge and the real week | `companion`, `whoIsAt` in `RelationshipSystem.ts`, `Badges.tsx` |
| First meeting, friend notice, one portrait | `SceneView`, `FriendView` in `Steps.tsx` |
| Story v3: 136 scenes, conditions, journal of answers (`diary`) | `6_journey.txt` to `9_adults.txt`, `StoryRules.ts`, `docs/STORY_MAP.md` |
| Classroom and social-studies room: desks, chairs, seats and poses turned to the board | `tools/art/scenes.js`, `stations.json`, `places.json` |

New in the scene files: `at=[map,map]`, `log=1`, `who=`, `[romance]` before an answer, a second question inside an answer, `name?:` for somebody not introduced yet, `@@` for a scene shared by all six friends.

## Saves: version 5 to 6

`toRoutes` and `migrate6` in `Game.ts`. Money, skills, friendships, love, items and records are kept as they were.

- A friend already met counts as having told 01, so nobody is met twice. 02 to 04 are new and can still be heard.
- Whoever already answered a confession in 2.0 is not asked again. Love and friendship flags stay.
- A save standing in an old first meeting begins the new one. One standing in another scene that is gone, or on the monthly summary, moves on; that can end the month.
- `tests/fixtures/v5saves.json.gz` holds 48 saves made by the real 2.0 game. All of them, and the 45 from 1.1, open and play two more months.

## Version 2.0

Version 2.0 alpha, 29 December 2026: new story, three lengths, tutorial, monthly meals, seasonal clothes, daily condition, chance meetings, unlocks,
contests and redrawn shops, on top of 1.1. Avatar system, places, question bank, 40 endings and CareerNet links were kept.

## What 2.0 changed

| Area | Where |
|---|---|
| Story: high-school opening, title reveal, seven school-life scenes placed by share of the chosen length | `content/scenes/1_main.txt`, `src/scenes/Opening.tsx` |
| Lengths 12 / 24 / 36 (24 is the default) | `durations.json`, `ProgressSystem.ts`, `Length` in `Title.tsx` |
| Tutorial: 26 short explanations, real controls highlighted, kept in the save | `tutorials.json`, `GuideRules.ts`, `src/components/Guide.tsx` |
| Friends: routines, first meetings only where the friend is, four stages, talks about dreams, optional confession, epilogues | `characters.json`, `5_friends.txt`, `RelationshipSystem.ts` |
| Encounters on the same map, with the same camera and people | `here` on a scene step, `src/components/people.ts`, `SceneView` |
| Unlocks and notices | `unlock` in `activities.json`, `ProgressSystem.ts`, `News` in `Events.tsx` |
| Meals, wages, fees; every coin goes through `book`, once-only charges through `tx` | `meals.json`, `EconomySystem.ts` |
| Clothes: 3 owned at the start, 36 more for sale, 6 earned at work (3 belong to the other starting set) | `wardrobe.json`, `ConditionSystem.ts` |
| Condition day by day, limit scene, going back to that morning | `dayEnd`, `remember`, `retry` in `Game.ts` |
| Contests: 8 kinds, 4 on each board, April, June, September, November | `contests.json`, `ContestSystem.ts`, `Events.tsx` |
| Outings with 3 to 6 seconds of time passing; shops, restaurant, wardrobe | `places.json`, `Town.tsx`, `Panels.tsx` |

## Saves: version 4 to 5

`heal` and `migrate5` in `Game.ts` convert a save when it is opened. The old text stays as the slot's backup copy through the first save after that.

| Kept exactly | Added or adapted |
|---|---|
| Length, month and week, name, look, money, items, owned clothes, stats, friendships, people met, story progress, answered questions, exam and award records | `begin: 1`, so an old game keeps its January calendar. New games begin in March |
| A week already under way ends by the rule it began with (energy and stress at the end of the week) | The next week uses the daily rule |
| Activities that were open stay open, without a notice | New activities open by the new conditions |
| Months already lived, and a month under way, are never charged for meals | The first meal is paid when the next month is confirmed |
| Memories, with "드림 프로젝트" and "미래 박람회" renamed | Fair scenes and the old contest question no longer exist. If a save stands on one, it is passed over and the game goes on, which can end that month |
| | School-life scenes from the time already lived count as told. All tutorials count as finished and can be read under 도움말 |

`tests/fixtures/v4saves.json.gz` holds 45 saves made by the real 1.1 game: three lengths, 15 moments each. The unit tests open every one and play two more months.
Versions 2 and 3 still convert as before.

## Earlier phases

| Phase | State | Where |
|---|---|---|
| 1. Audit of the game and the five supplied packs | Done | `tools/avatar/rig/`, `tools/avatar/source/` |
| 2. Animation framework: 37 poses added to the supplied body rig | Done | `tools/avatar/poses.py`, `render_poses.py` |
| 3. Modular avatar for player and NPCs (24 hairstyles, 48 outfits, 8 skin tones) | Done | `src/art/avatar.ts`, `look.ts`, `people.ts` |
| 4. 128 x 128 portraits from the same appearance record, 10 expressions | Done | `tools/avatar/pack_portraits.py`, `src/art/avatar.ts` |
| 5. Environments redrawn as cutaway models at 640 x 360 | Done | `tools/art/` |
| 6. Interface kit, fonts, frames | Done | `src/components/ui.tsx`, `src/art/frames.ts`, `src/styles.css` |
| 7. Home screen | Done | `src/scenes/Home.tsx` |
| 8. Schedule editor with draft, drag and drop, live forecast | Done | `src/scenes/Schedule.tsx`, `src/systems/ScheduleSystem.ts` |
| 9. Weekly engine: five questions a week, O/X bar, speed, pause, skip | Done | `src/systems/ActivitySystem.ts`, `Game.ts`, `src/scenes/Activity.tsx` |
| 10. Stations and NPCs for all 32 activities | Done | `src/data/stations.json`, `src/art/stations.ts` |
| 11. All other screens restyled | Done | `src/scenes/` |
| 12. Saves: version 2 converts to 3 | Done | `fixLook` in `look.ts`, `heal` in `Game.ts` |
| 1.1 Portrait hair redrawn (23 styles) | Done | `tools/avatar/portrait_hair.py`, `portrait_sheets.py` |
| 1.1 Trade-offs, five-question weeks, version 3 saves convert to 4 | Done | `activities.json`, `balance.json`, `ActivitySystem.ts`, `heal` in `Game.ts` |
| CareerNet links | 34 of 40 endings have a detail page, 6 open the list | `src/data/careernet.json`, `src/components/CareerLinks.tsx` |
| 13. Tests and report | Done | `TEST_REPORT.md` |

## How one week works (2.0)

1. The confirmed plan starts the week and pays the meal plan, once. Study, work and self-development are `qqqqq`: Monday to Friday, one question a day. Rest is `r`: one scene.
2. `questionsFor` picks five different questions. Work and self-development first use the units listed in the activity's `topics`.
3. The reducer opens a question on `go` and accepts nothing but an answer after that. Each answer is one O or X and is saved at once.
4. The number right (0 to 5) sets the gain, skills and pay from the tables in `balance.json` under `week`. Nothing is random.
5. Each day spends a fifth of the week's energy and stress. At 0 energy or 100 stress the week stops and offers that morning again.
6. After the fifth day `resolve` applies skills, wages, fees and the week's meal effect once, including the activity's one small `minus`.

Speed, pause, skip and reload only change animation.

## Saves from version 3 (game 1.0)

`heal` in `Game.ts` converts a save when it is opened. The version 3 text is kept as the slot's backup copy through the first save after that.

| The save was | What happens |
|---|---|
| Between weeks, in a story, exam or shop | Nothing changes except that new weeks have five questions |
| In a week with at least one attempt done or a question open | That week keeps its seven places, its answers, its old reward table and its old costs, and ends normally. Its remaining practice attempts still use the old rule. This is the only place chance is left |
| In a week not yet begun | It becomes a five-question week |
| In a rest week | It becomes the one rest scene. Recovery is granted once, at the end, as before |
| On a result screen | The old result is shown as it was; nothing is granted again |

## Left to do

1. Someone opens each CareerNet link once (`docs/CAREERNET_LINKS.md`) and fills in the seven list links.
1. A teacher reviews all 2,693 questions.
2. Children play it; watch reading speed and how long a month takes.
3. Someone listens to the music and effects.
4. Try real devices: Chromebooks, tablets, iPhone Safari, Firefox.
5. An artist looks at the poses and expressions that were added to the supplied packs.
