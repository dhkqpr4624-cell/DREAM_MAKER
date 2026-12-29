# Balance report, version 2.2 alpha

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
| 공부만 반복 | 30% | 미취업 | 2G | 2G | 10 | 30 | 6 | 259 |
| 공부만 반복 | 60% | 역사학자 | 17G | 2G | 10 | 25 | 6 | 249 |
| 공부만 반복 | 90% | 역사학자 | 19G | 11G | 9 | 28 | 5 | 243 |
| 아르바이트만 반복 | 30% | 미취업 | 2448G | 220G | 0 | 10 | 6 6 5 6 | 295 |
| 아르바이트만 반복 | 60% | 자영업자 | 2778G | 220G | 0 | 12 | 6 6 3 4 | 299 |
| 아르바이트만 반복 | 90% | 자영업자 | 3018G | 220G | 0 | 10 | 5 3 2 2 | 281 |
| 휴식만 반복 | 30% | 미취업 | 5G | 5G | 9 | 0 | 6 | 66 |
| 휴식만 반복 | 60% | 미취업 | 0G | 0G | 9 | 0 | 6 | 56 |
| 휴식만 반복 | 90% | 미취업 | 20G | 0G | 8 | 0 | 4 | 49 |
| 학업 중심 | 30% | 회사원 | 183G | 0G | 1 | 0 | 6 6 5 4 | 280 |
| 학업 중심 | 60% | 박물관 학예사 | 305G | 0G | 0 | 0 | 6 3 3 3 | 278 |
| 학업 중심 | 90% | 의사 | 89G | 0G | 0 | 0 | 4 3 2 2 | 274 |
| 아르바이트 중심 | 30% | 바리스타 | 1982G | 220G | 0 | 0 | 6 6 5 6 | 269 |
| 아르바이트 중심 | 60% | 자영업자 | 2675G | 220G | 0 | 0 | 5 6 3 4 | 269 |
| 아르바이트 중심 | 90% | 박물관 학예사 | 3272G | 220G | 0 | 0 | 4 4 2 2 | 270 |
| 자기계발 중심 | 30% | 회사원 | 98G | 7G | 1 | 0 | 6 6 3 | 266 |
| 자기계발 중심 | 60% | 간호사 | 135G | 10G | 0 | 0 | 4 4 2 3 | 278 |
| 자기계발 중심 | 90% | 박물관 학예사 | 155G | 10G | 0 | 0 | 4 2 1 1 | 282 |
| 균형 육성 | 30% | 일러스트레이터 | 81G | 1G | 2 | 0 | 6 6 5 5 | 273 |
| 균형 육성 | 60% | 박물관 학예사 | 92G | 7G | 2 | 0 | 6 5 4 3 | 269 |
| 균형 육성 | 90% | 로봇공학자 | 245G | 14G | 0 | 0 | 4 3 1 1 | 270 |
| 한 과목 집중(과학) | 30% | 미취업 | 61G | 0G | 2 | 0 | 6 6 6 4 | 270 |
| 한 과목 집중(과학) | 60% | 과학 연구원 | 90G | 0G | 0 | 0 | 6 4 4 4 | 259 |
| 한 과목 집중(과학) | 90% | 과학 연구원 | 165G | 0G | 1 | 0 | 6 4 4 1 | 266 |
| 친구 관계 중심 | 30% | 공무원 | 309G | 10G | 0 | 0 | 6 6 5 5 | 241 |
| 친구 관계 중심 | 60% | 통역사 | 325G | 10G | 0 | 0 | 5 5 3 5 | 248 |
| 친구 관계 중심 | 90% | 박물관 학예사 | 272G | 10G | 0 | 0 | 4 3 2 2 | 246 |

Careers aimed for on purpose and not reached (of 39), with 30% right: 의사, 약사, 수의사, 과학 연구원, 환경 연구원, 건축가, 소프트웨어 개발자, 로봇공학자, 회계사, 초등학교 교사, 교수, 기자, 변호사, 외교관, 역사학자, 박물관 학예사, 통역사, 게임 개발자. With 60%: none. With 90%: none.

## 24 months

| Strategy | Right answers | Ending without a chosen dream | Money at the end | Lowest | Months on the free table | Went back a day | Contest places, in order | Questions |
|---|---|---|---|---|---|---|---|---|
| 공부만 반복 | 30% | 미취업 | 6G | 2G | 22 | 61 | – | 484 |
| 공부만 반복 | 60% | 미취업 | 18G | 1G | 21 | 61 | – | 489 |
| 공부만 반복 | 90% | 역사학자 | 4G | 2G | 21 | 58 | – | 455 |
| 아르바이트만 반복 | 30% | 미취업 | 4618G | 220G | 0 | 23 | 6 6 5 6 5 6 | 580 |
| 아르바이트만 반복 | 60% | 바리스타 | 5031G | 220G | 0 | 26 | 6 5 5 5 4 3 4 | 591 |
| 아르바이트만 반복 | 90% | 자영업자 | 5598G | 220G | 0 | 28 | 5 5 4 5 3 3 2 2 | 575 |
| 휴식만 반복 | 30% | 미취업 | 0G | 0G | 20 | 0 | – | 113 |
| 휴식만 반복 | 60% | 미취업 | 5G | 0G | 21 | 0 | – | 95 |
| 휴식만 반복 | 90% | 미취업 | 5G | 0G | 21 | 0 | – | 62 |
| 학업 중심 | 30% | 회사원 | 157G | 0G | 4 | 0 | 6 6 5 6 5 6 5 | 542 |
| 학업 중심 | 60% | 박물관 학예사 | 155G | 0G | 2 | 0 | 5 5 1 3 | 542 |
| 학업 중심 | 90% | 로봇공학자 | 75G | 16G | 2 | 0 | 5 4 3 1 1 1 1 | 548 |
| 아르바이트 중심 | 30% | 바리스타 | 3980G | 220G | 0 | 0 | 6 6 6 4 6 3 6 | 521 |
| 아르바이트 중심 | 60% | 자영업자 | 5281G | 220G | 0 | 0 | 6 6 6 5 6 4 3 | 551 |
| 아르바이트 중심 | 90% | 자영업자 | 6500G | 220G | 0 | 0 | 4 5 3 4 2 2 3 3 | 536 |
| 자기계발 중심 | 30% | 회사원 | 251G | 1G | 0 | 0 | 6 6 6 5 5 6 | 541 |
| 자기계발 중심 | 60% | 공무원 | 335G | 10G | 0 | 0 | 6 5 6 4 2 2 2 | 553 |
| 자기계발 중심 | 90% | 박물관 학예사 | 234G | 1G | 0 | 0 | 5 4 4 2 1 1 1 | 546 |
| 균형 육성 | 30% | 회사원 | 262G | 2G | 2 | 0 | 6 6 6 5 5 | 529 |
| 균형 육성 | 60% | 박물관 학예사 | 206G | 11G | 1 | 0 | 6 6 3 3 3 3 | 535 |
| 균형 육성 | 90% | 통역사 | 267G | 2G | 3 | 0 | 4 3 2 1 1 | 519 |
| 한 과목 집중(과학) | 30% | 미취업 | 242G | 0G | 3 | 0 | 6 6 6 5 4 5 5 | 508 |
| 한 과목 집중(과학) | 60% | 약사 | 153G | 2G | 3 | 0 | 5 5 5 3 4 3 | 535 |
| 한 과목 집중(과학) | 90% | 과학 연구원 | 164G | 20G | 0 | 0 | 4 5 3 2 1 2 1 | 515 |
| 친구 관계 중심 | 30% | 공무원 | 238G | 9G | 0 | 0 | 6 6 5 6 5 6 | 488 |
| 친구 관계 중심 | 60% | 통역사 | 184G | 10G | 3 | 0 | 6 6 5 4 4 5 | 491 |
| 친구 관계 중심 | 90% | 통역사 | 87G | 10G | 0 | 0 | 4 3 4 1 2 1 3 | 476 |

Careers aimed for on purpose and not reached (of 39), with 30% right: 의사, 약사, 수의사, 과학 연구원, 환경 연구원, 건축가, 소프트웨어 개발자, 로봇공학자, 회계사, 초등학교 교사, 교수, 기자, 변호사, 외교관, 역사학자, 박물관 학예사, 통역사, 게임 개발자. With 60%: none. With 90%: none.

## 36 months

| Strategy | Right answers | Ending without a chosen dream | Money at the end | Lowest | Months on the free table | Went back a day | Contest places, in order | Questions |
|---|---|---|---|---|---|---|---|---|
| 공부만 반복 | 30% | 미취업 | 15G | 2G | 34 | 97 | – | 728 |
| 공부만 반복 | 60% | 미취업 | 12G | 1G | 33 | 94 | – | 718 |
| 공부만 반복 | 90% | 역사학자 | 12G | 2G | 33 | 87 | – | 681 |
| 아르바이트만 반복 | 30% | 미취업 | 6653G | 220G | 0 | 43 | 6 6 6 6 6 6 5 6 6 5 | 868 |
| 아르바이트만 반복 | 60% | 바리스타 | 7451G | 220G | 0 | 45 | 5 6 5 6 6 5 6 4 4 3 | 873 |
| 아르바이트만 반복 | 90% | 자영업자 | 8506G | 220G | 0 | 43 | 5 5 4 3 3 3 3 1 2 2 1 | 851 |
| 휴식만 반복 | 30% | 미취업 | 5G | 5G | 33 | 0 | – | 167 |
| 휴식만 반복 | 60% | 미취업 | 0G | 0G | 32 | 0 | – | 145 |
| 휴식만 반복 | 90% | 미취업 | 5G | 0G | 32 | 0 | – | 103 |
| 학업 중심 | 30% | 회사원 | 277G | 0G | 3 | 0 | 6 6 6 5 5 | 798 |
| 학업 중심 | 60% | 박물관 학예사 | 61G | 0G | 1 | 0 | 6 6 5 5 5 4 3 2 2 | 824 |
| 학업 중심 | 90% | 박물관 학예사 | 399G | 20G | 4 | 0 | 5 5 4 3 1 1 2 2 2 1 | 808 |
| 아르바이트 중심 | 30% | 미취업 | 6271G | 220G | 0 | 0 | 6 5 6 5 6 5 5 5 5 | 769 |
| 아르바이트 중심 | 60% | 자영업자 | 7807G | 220G | 0 | 0 | 5 6 4 6 4 4 5 5 2 2 | 799 |
| 아르바이트 중심 | 90% | 자영업자 | 9717G | 220G | 0 | 0 | 4 6 3 4 2 3 1 1 1 1 | 780 |
| 자기계발 중심 | 30% | 회사원 | 163G | 0G | 1 | 0 | 6 6 6 6 6 5 4 5 5 | 798 |
| 자기계발 중심 | 60% | 경찰관 | 225G | 2G | 0 | 0 | 6 6 4 4 4 4 4 2 3 1 | 822 |
| 자기계발 중심 | 90% | 경찰관 | 223G | 2G | 1 | 0 | 4 4 3 3 1 1 1 1 1 | 801 |
| 균형 육성 | 30% | 회사원 | 277G | 6G | 4 | 0 | 6 6 6 6 4 4 5 | 795 |
| 균형 육성 | 60% | 자영업자 | 172G | 9G | 2 | 0 | 6 5 5 2 4 2 3 | 800 |
| 균형 육성 | 90% | 박물관 학예사 | 182G | 4G | 3 | 0 | 5 4 3 3 1 2 1 1 1 | 793 |
| 한 과목 집중(과학) | 30% | 미취업 | 105G | 0G | 1 | 0 | 6 6 6 5 6 5 6 6 5 | 770 |
| 한 과목 집중(과학) | 60% | 미취업 | 35G | 6G | 4 | 0 | 6 6 6 5 3 5 2 4 4 1 | 801 |
| 한 과목 집중(과학) | 90% | 박물관 학예사 | 347G | 0G | 1 | 0 | 5 5 3 2 3 1 1 1 1 | 758 |
| 친구 관계 중심 | 30% | 미취업 | 271G | 2G | 3 | 0 | 6 6 6 5 6 6 6 6 | 728 |
| 친구 관계 중심 | 60% | 공무원 | 303G | 5G | 2 | 0 | 6 6 4 5 3 5 3 4 3 | 738 |
| 친구 관계 중심 | 90% | 통역사 | 60G | 8G | 0 | 0 | 4 5 3 4 3 2 1 2 1 2 | 678 |

Careers aimed for on purpose and not reached (of 39), with 30% right: 의사, 약사, 수의사, 과학 연구원, 환경 연구원, 건축가, 소프트웨어 개발자, 로봇공학자, 회계사, 초등학교 교사, 교수, 기자, 변호사, 외교관, 역사학자, 박물관 학예사, 통역사, 게임 개발자. With 60%: none. With 90%: none.

## What this shows

- **Money.** Study only (공부만 반복) empties the purse in about two months and then lives on free self-study and the family table. Plans that add a week of
  work when the purse is light stay above zero for the whole game. Work only makes far more money than there is to buy, and pays for it in
  school subjects. Nobody was ever stuck: the starter jobs, self-study, rest at home and the family table are always there.
- **Condition.** Plans that never rest (공부만, 아르바이트만) are stopped again and again; plans that rest when tired are not stopped at all.
- **Contests.** The first contest of a game was never won: fourth place at best, even with 90% right. First places come later, and mostly to those who answer well *and* practised.
- **Careers.** With 60% or 90% right every career can be reached in every length. With 30% the 18 that rest on schooling cannot: they ask for half the answers in their subjects to be right.
