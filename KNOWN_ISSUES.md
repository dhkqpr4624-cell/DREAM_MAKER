# Known issues and limits

## CareerNet links

- Seven endings open the official job list, not a job page, because no page could be confirmed: 과학 연구원, 체육 교사, 교수, 변호사, 바리스타, 자영업자, 미취업. The button says so and names the word to look for.
- Eight endings open the closest confirmed job, and the screen says how it differs.
- The site refused this environment (error 403), so no link was clicked for real. 18 occupations were seen by name on today's page; 39 were seen with the same number on CareerNet's older page. See `docs/CAREERNET_LINKS.md`.

## Portraits

- M08's curls are regular and can read as scales at small size. F07's high tail is large. Both layer correctly.
- The redrawn hair has been checked by eye here, not by an artist.

## Content

- **No teacher has reviewed the questions.** They were written by an AI for this project. Units and their order follow the textbooks of years 3 to 6 that were supplied; the questions themselves are new, not copied. The tests prove each question accepts its stored answer; they cannot prove the answer or level is right.
- Years 3, 4 and 6: every question names its unit, what is learnt, a level, the book and pages. Pages are those of the supplied files (year 3 term 1 maths names the book only). Year 5 questions, written earlier, name the book but no pages or level.
- The Korean files had no front matter and no pages between volumes, so nothing is asked from those parts.
- The bank is smaller in music and art (38 to 49 a year); a player who chooses only those lessons sees repeats sooner.
- Year 5: Korean, social studies, science, practical arts, music and art were compared word by word with the text of the supplied books. Mathematics and English were checked by unit only. A few correct facts are not in those books (for example 12해리, 방정환, 거중기, 첨성대, 동의보감, 디버깅, 소비기한). Fourteen older questions in two units marked 보충 (영어 감정과 건강, 실과 나의 진로) are not in the year 5 books; since 2.4 they are no longer asked and stay only so that old records can be read.
- Short typed answers accept only the listed spellings. A reasonable answer in other words is marked wrong.
- Exams, contests and story scenes draw from the same bank, so a long game will repeat some questions. A full 36 months asks about 600 to 700 questions from a bank of 637 to 768, depending on the year. About two thirds of them are met for the first time; repeats give smaller gains.

## Not tried

- Real children, a real classroom, or real phones and tablets. Only desktop Chrome and an imitated phone were used.
- Safari, Firefox and older browsers.
- Publishing on GitHub Pages. The build was tested under a sub-address like the one Pages uses, and the workflow's commands were run here from a clean copy; the workflow itself has not run on GitHub.
- Playing time. Not measured with people. The length screen shows an estimate from `node scripts/playtime.mjs`: real animation lengths and assumed reading and answering times over representative games. Somebody who reads slowly and never speeds up needs more: about 3, 6 and 8 to 9 hours.

## New in 2.4

- The school year is chosen once and cannot be changed later in the same game. A new game is needed for another year.
- The character is a high-school student whatever year is chosen; the year only decides the questions.
- In years 3 and 4 there is no 실과 lesson, so careers that rest on it ask for a related subject at the same height (`src/data/grades.json`).

## New in 2.3

- The suitability score compares paths inside the game. It is not an aptitude test, and the screens say so.
- Exercise missions are not watched or checked. Doing one or leaving it out gives the same result, on purpose.
- A meeting by appointment happens once a month. After about six meetings with the same friend the conversations begin again.
- In a game that was already under way, the weeks of experience a career asks for are reduced to the share of time left. Endings already reached stay as they are.
- 체육 교사 wears the sports outfit of 운동선수, and music and art lessons use the same rooms as their practice. No new pictures were drawn.

## New in 2.2

- The 18 careers that rest on a lot of schooling also ask for half the answers in their subjects to be right. A game already under way follows this too; endings already reached stay as they are.
- A plan that puts everything into one or two subjects with most answers wrong can end in 미취업 (아직 찾는 중), because even 회사원 asks a little of every subject.

## New in 2.1

- Automatic saving writes to this browser only. Private windows, cleared browser data or another device do not have it; use 파일로 내보내기 for a copy.
- If the page is killed without warning (a crash, a dead battery), up to about 0.3 seconds of play can be lost.
- Badges say who is there, not that a story will be told: a friend may already have talked this month.
- An activity shows at most one friend a week, so only town places can show several badges.
- In the classroom the students now sit with their backs to the player, because they face the board.
- Friends do not walk up to the player before talking; a line of text says it instead.
- Epilogues choose up to three friends by closeness. The player cannot pick them.
- The language room and the discussion room keep their round and facing seats on purpose.

## New in 2.0

- Every balance number comes from an automatic player, not from children. Money is meant to be tight in the first months; if a class finds it too tight, raise the wages of `wk_flower` and `wk_library` in `activities.json`.
- Working every week still earns far more than there is to buy. It costs school subjects, contests and energy, but there is no upper limit on savings.
- After going back a day, the same question is asked again, so its answer may be known. It still pays only once.
- Eating is shown with the drinking pose, and the restaurant shares the café's seats: the supplied avatar has no chopstick or spoon animation.
- The clothing store and the wardrobe share one room picture. There is no separate wardrobe room.
- The shopping street and the schoolyard have one season each; park, playground, bedroom and town change with the season.
- During a talk the player and friends stay where they were, but passers-by may take a step, because their small walks restart.
- A teacher or parent can switch confession stories off for each game under 설정. They are on by default.

## In the game

- On a phone held upright the game is small; a hint asks the player to turn it sideways. Small phones are still tight for reading.
- Event pictures are composed from the game's places and characters. There are no hand-painted story illustrations.
- The supplied avatar has one body, so the first-year and third-year student look alike.
- Walking has eight directions. The added sitting, working and reaction poses have four, because furniture stands on the four floor axes.
- Boys and girls share one body, as in the supplied pack; the portrait face is what differs.
- The supplied portrait pack marks its own art as awaiting review, and the added poses, expressions and glasses have not been seen by an artist.
- The front corner of a room sits under the bottom bar during an activity.
- The Future Fair is lenient: a "great" result is common from about 60% correct.
- Money has little use near the end once the shop is bought out.
- Clearing browser data deletes saves. Export a save file to keep one. Shared computers share the three slots.
- Teacher settings have no password.
- The music is simple synthesised loops.

## Tools

- NB3 Pixel Character Craft's image generation needs a model key, which this environment lacks. Its skeleton is what the supplied avatar and the new poses run on.
- `npm run art` needs Chrome and takes about three minutes without a graphics card.
