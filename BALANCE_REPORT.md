# Balance report, version 2.4 alpha (year 5; the other years follow the same rules)

Made by `npm run sim` and `node scripts/balance-report.mjs`. An automatic player plays whole games through the same
rules as the real game: it chooses meals by its purse, buys season clothes when it can, goes out twice a month and enters a contest
when it is at all prepared. It answers right with a fixed probability; one game per row, always with the same seed. **No children have
played this build**, so treat the tuning as a starting point. All numbers below are game rules, not advice about food, work or study.

## What the chosen length changes

| | 1 year | 2 years | 3 years |
|---|---|---|---|
| Learning per right answer | ×1.5 | ×1.15 | ×1 |
| Life-skill growth | ×1.45 | ×1.12 | ×1 |
| Friendship growth | ×1.9 | ×1.3 | ×1 |
| Part of an unlock threshold that applies | ×0.6 | ×0.85 | ×1 |
| Career needs: school subjects / life skills / experience | ×0.42 / ×0.56 / ×0.4 | ×0.7 / ×0.8 / ×0.7 | ×1 / ×1 / ×1 |
| "Fully prepared" for a contest: subject / life skill | 130 / 105 | 215 / 150 | 300 / 190 |

Prices, wages, meals, energy and stress are the same in every length; a test checks this.

## 12 months

| Strategy | Right answers | Ending without a chosen dream | Money at the end | Lowest | Months on the free table | Went back a day | Contest places, in order | Questions |
|---|---|---|---|---|---|---|---|---|
| 공부만 반복 | 30% | 미취업 | 12G | 10G | 10 | 26 | 6 | 263 |
| 공부만 반복 | 60% | 미취업 | 8G | 8G | 10 | 22 | 6 | 261 |
| 공부만 반복 | 90% | 미취업 | 18G | 8G | 10 | 30 | 5 | 252 |
| 아르바이트만 반복 | 30% | 미취업 | 2780G | 220G | 0 | 15 | 5 6 4 6 | 84 |
| 아르바이트만 반복 | 60% | 미취업 | 2799G | 220G | 0 | 14 | 5 5 4 5 | 79 |
| 아르바이트만 반복 | 90% | 미취업 | 2845G | 220G | 0 | 12 | 4 4 3 4 | 69 |
| 휴식만 반복 | 30% | 미취업 | 0G | 0G | 8 | 0 | 6 | 68 |
| 휴식만 반복 | 60% | 미취업 | 0G | 0G | 8 | 0 | 6 | 68 |
| 휴식만 반복 | 90% | 미취업 | 5G | 0G | 9 | 0 | 4 | 49 |
| 학업 중심 | 30% | 회사원 | 78G | 0G | 1 | 0 | 6 4 3 | 239 |
| 학업 중심 | 60% | 회사원 | 42G | 16G | 0 | 0 | 6 3 4 1 | 254 |
| 학업 중심 | 90% | 회사원 | 203G | 0G | 0 | 0 | 4 2 1 1 | 242 |
| 아르바이트 중심 | 30% | 미취업 | 2454G | 220G | 0 | 0 | 6 6 4 6 | 104 |
| 아르바이트 중심 | 60% | 미취업 | 2465G | 220G | 0 | 0 | 6 6 4 5 | 112 |
| 아르바이트 중심 | 90% | 미취업 | 3125G | 220G | 0 | 0 | 4 5 3 2 | 113 |
| 자기계발 중심 | 30% | 회사원 | 174G | 10G | 0 | 0 | 5 5 4 5 | 212 |
| 자기계발 중심 | 60% | 회사원 | 165G | 0G | 0 | 0 | 5 3 3 1 | 230 |
| 자기계발 중심 | 90% | 소방관 | 73G | 0G | 0 | 0 | 4 3 1 1 | 221 |
| 균형 육성 | 30% | 회사원 | 325G | 70G | 0 | 0 | 6 6 6 4 | 207 |
| 균형 육성 | 60% | 회사원 | 196G | 28G | 0 | 0 | 6 3 6 3 | 217 |
| 균형 육성 | 90% | 회사원 | 223G | 27G | 1 | 0 | 4 3 1 | 212 |
| 한 과목 집중(과학) | 30% | 미취업 | 119G | 0G | 1 | 0 | 6 5 6 4 | 217 |
| 한 과목 집중(과학) | 60% | 미취업 | 158G | 0G | 0 | 0 | 6 3 3 3 | 229 |
| 한 과목 집중(과학) | 90% | 회사원 | 171G | 8G | 1 | 0 | 5 3 3 2 | 224 |
| 친구 관계 중심 | 30% | 미취업 | 338G | 10G | 1 | 0 | 5 6 5 6 | 202 |
| 친구 관계 중심 | 60% | 미취업 | 317G | 6G | 0 | 0 | 5 5 3 4 | 202 |
| 친구 관계 중심 | 90% | 회사원 | 70G | 10G | 0 | 0 | 4 3 2 3 | 207 |

Careers aimed for on purpose and not reached (of 40), with 30% right: 의사, 약사, 수의사, 과학 연구원, 환경 연구원, 건축가, 소프트웨어 개발자, 로봇공학자, 회계사, 초등학교 교사, 교수, 기자, 변호사, 외교관, 역사학자, 박물관 학예사, 통역사, 게임 개발자. With 60%: none. With 90%: none.

## 24 months

| Strategy | Right answers | Ending without a chosen dream | Money at the end | Lowest | Months on the free table | Went back a day | Contest places, in order | Questions |
|---|---|---|---|---|---|---|---|---|
| 공부만 반복 | 30% | 미취업 | 18G | 10G | 22 | 56 | – | 506 |
| 공부만 반복 | 60% | 미취업 | 19G | 0G | 20 | 59 | 6 | 522 |
| 공부만 반복 | 90% | 미취업 | 16G | 0G | 19 | 48 | 5 | 494 |
| 아르바이트만 반복 | 30% | 미취업 | 5061G | 220G | 0 | 27 | 6 6 6 6 5 5 | 156 |
| 아르바이트만 반복 | 60% | 미취업 | 5290G | 220G | 0 | 26 | 6 6 6 6 5 5 | 164 |
| 아르바이트만 반복 | 90% | 미취업 | 5388G | 220G | 0 | 31 | 4 5 4 4 3 3 | 122 |
| 휴식만 반복 | 30% | 미취업 | 0G | 0G | 21 | 0 | – | 131 |
| 휴식만 반복 | 60% | 미취업 | 0G | 0G | 21 | 0 | – | 113 |
| 휴식만 반복 | 90% | 미취업 | 0G | 0G | 20 | 0 | – | 91 |
| 학업 중심 | 30% | 회사원 | 152G | 0G | 3 | 0 | 6 6 6 6 | 457 |
| 학업 중심 | 60% | 회사원 | 317G | 0G | 1 | 0 | 5 6 4 3 3 3 3 | 496 |
| 학업 중심 | 90% | 회사원 | 136G | 0G | 2 | 0 | 5 4 3 4 1 1 | 472 |
| 아르바이트 중심 | 30% | 미취업 | 4717G | 220G | 0 | 0 | 6 6 6 6 5 6 | 212 |
| 아르바이트 중심 | 60% | 미취업 | 5087G | 220G | 0 | 0 | 4 5 5 5 4 6 | 203 |
| 아르바이트 중심 | 90% | 미취업 | 5347G | 220G | 0 | 0 | 4 4 3 4 2 3 | 170 |
| 자기계발 중심 | 30% | 미취업 | 60G | 4G | 0 | 0 | 6 5 6 5 6 4 5 | 424 |
| 자기계발 중심 | 60% | 회사원 | 68G | 7G | 0 | 0 | 5 6 6 4 2 3 | 419 |
| 자기계발 중심 | 90% | 회사원 | 368G | 8G | 0 | 0 | 5 3 2 1 2 1 | 414 |
| 균형 육성 | 30% | 회사원 | 172G | 4G | 1 | 0 | 6 6 6 5 5 3 | 435 |
| 균형 육성 | 60% | 회사원 | 181G | 1G | 1 | 0 | 6 6 5 4 3 | 435 |
| 균형 육성 | 90% | 회사원 | 230G | 10G | 1 | 0 | 5 3 4 2 3 1 | 427 |
| 한 과목 집중(과학) | 30% | 미취업 | 99G | 0G | 3 | 0 | 6 6 6 6 5 4 | 445 |
| 한 과목 집중(과학) | 60% | 미취업 | 175G | 0G | 2 | 0 | 5 6 4 5 5 3 | 439 |
| 한 과목 집중(과학) | 90% | 미취업 | 282G | 0G | 3 | 0 | 4 5 3 4 2 | 378 |
| 친구 관계 중심 | 30% | 미취업 | 49G | 8G | 2 | 0 | 6 6 6 6 | 412 |
| 친구 관계 중심 | 60% | 미취업 | 173G | 10G | 3 | 0 | 4 5 4 6 5 5 | 406 |
| 친구 관계 중심 | 90% | 회사원 | 345G | 10G | 1 | 0 | 5 4 4 2 2 1 2 | 393 |

Careers aimed for on purpose and not reached (of 40), with 30% right: 의사, 약사, 수의사, 과학 연구원, 환경 연구원, 건축가, 소프트웨어 개발자, 로봇공학자, 회계사, 초등학교 교사, 교수, 기자, 변호사, 외교관, 역사학자, 박물관 학예사, 통역사, 게임 개발자. With 60%: none. With 90%: none.

## 36 months

| Strategy | Right answers | Ending without a chosen dream | Money at the end | Lowest | Months on the free table | Went back a day | Contest places, in order | Questions |
|---|---|---|---|---|---|---|---|---|
| 공부만 반복 | 30% | 미취업 | 12G | 10G | 34 | 84 | – | 747 |
| 공부만 반복 | 60% | 미취업 | 15G | 0G | 32 | 82 | – | 751 |
| 공부만 반복 | 90% | 미취업 | 7G | 0G | 32 | 87 | 6 | 739 |
| 아르바이트만 반복 | 30% | 미취업 | 7616G | 220G | 0 | 46 | 6 6 6 6 6 6 5 6 | 240 |
| 아르바이트만 반복 | 60% | 미취업 | 7827G | 220G | 0 | 43 | 6 6 5 6 6 6 4 5 | 238 |
| 아르바이트만 반복 | 90% | 미취업 | 7594G | 220G | 0 | 44 | 5 4 5 4 5 4 5 3 4 | 170 |
| 휴식만 반복 | 30% | 미취업 | 5G | 5G | 33 | 0 | – | 191 |
| 휴식만 반복 | 60% | 미취업 | 5G | 0G | 33 | 0 | – | 176 |
| 휴식만 반복 | 90% | 미취업 | 10G | 0G | 33 | 0 | – | 121 |
| 학업 중심 | 30% | 회사원 | 174G | 0G | 2 | 0 | 6 6 6 5 5 5 5 | 698 |
| 학업 중심 | 60% | 회사원 | 351G | 0G | 5 | 0 | 6 6 5 6 3 5 4 | 720 |
| 학업 중심 | 90% | 회사원 | 364G | 0G | 5 | 0 | 5 5 5 3 3 3 1 1 | 709 |
| 아르바이트 중심 | 30% | 미취업 | 7040G | 220G | 0 | 0 | 5 6 5 6 4 6 4 6 | 308 |
| 아르바이트 중심 | 60% | 미취업 | 7752G | 220G | 0 | 0 | 4 4 6 3 5 4 5 2 3 | 323 |
| 아르바이트 중심 | 90% | 미취업 | 8523G | 220G | 0 | 0 | 4 5 4 4 3 4 3 5 1 2 | 315 |
| 자기계발 중심 | 30% | 미취업 | 146G | 0G | 0 | 0 | 6 6 6 5 6 4 4 6 | 598 |
| 자기계발 중심 | 60% | 회사원 | 79G | 1G | 1 | 0 | 6 6 5 5 3 3 1 | 621 |
| 자기계발 중심 | 90% | 회사원 | 389G | 5G | 0 | 0 | 4 4 5 3 1 1 3 2 1 | 614 |
| 균형 육성 | 30% | 회사원 | 61G | 6G | 2 | 0 | 6 6 6 6 5 5 5 6 | 620 |
| 균형 육성 | 60% | 회사원 | 225G | 5G | 2 | 0 | 6 6 5 5 6 5 4 4 | 646 |
| 균형 육성 | 90% | 회사원 | 178G | 4G | 1 | 0 | 5 4 4 5 3 2 1 1 1 2 | 632 |
| 한 과목 집중(과학) | 30% | 미취업 | 155G | 0G | 4 | 0 | 6 6 6 6 5 5 5 5 | 654 |
| 한 과목 집중(과학) | 60% | 미취업 | 165G | 0G | 3 | 0 | 6 5 5 5 5 3 4 4 4 | 658 |
| 한 과목 집중(과학) | 90% | 회사원 | 127G | 0G | 3 | 0 | 5 5 4 4 3 3 3 3 4 | 624 |
| 친구 관계 중심 | 30% | 미취업 | 153G | 6G | 3 | 0 | 6 6 6 6 5 5 | 611 |
| 친구 관계 중심 | 60% | 미취업 | 61G | 4G | 2 | 0 | 4 6 5 4 4 4 5 | 624 |
| 친구 관계 중심 | 90% | 미취업 | 50G | 10G | 2 | 0 | 5 5 4 4 4 1 3 1 2 | 620 |

Careers aimed for on purpose and not reached (of 40), with 30% right: 의사, 약사, 수의사, 과학 연구원, 환경 연구원, 건축가, 소프트웨어 개발자, 로봇공학자, 회계사, 초등학교 교사, 교수, 기자, 변호사, 외교관, 역사학자, 박물관 학예사, 통역사, 일러스트레이터, 게임 개발자. With 60%: none. With 90%: none.

## What this shows

- **Money.** Study only (공부만 반복) empties the purse in about two months and then lives on free self-study and the family table. Plans that add a week of
  work when the purse is light stay above zero for the whole game. Work only makes far more money than there is to buy, and pays for it in
  school subjects. Nobody was ever stuck: the starter jobs, self-study, rest at home and the family table are always there.
- **Condition.** Plans that never rest (공부만, 아르바이트만) are stopped again and again; plans that rest when tired are not stopped at all.
- **Contests.** The first contest of a game was never won: fourth place at best, even with 90% right. First places come later, and mostly to those who answer well *and* practised.
- **Work and exercise** ask no questions. Each day goes well with a chance made of the needed abilities, the weeks already spent on that very job, its difficulty, energy and stress.
- **Careers.** Somebody who aims for a career reaches it in every length with 60% or 90% right. With 30% those that rest on schooling cannot be reached: they ask for half the answers in their subjects to be right. Plans that do a little of everything end with 회사원 or with nothing ready, not with a long list. At the end the player chooses; the automatic player takes the wish, or else the most suitable.
