# 드림 메이커 (DREAM MAKER)

아직 꿈을 정하지 못한 고등학생의 하루하루를 꾸리는 학습 육성 게임입니다. 1년, 2년(기본), 3년 가운데 하나를 골라 매달 식사와 네 주의
일정을 정하고, 공부와 활동에서 처음에 고른 학년(초등 3~6학년)의 문제를 풀며, 우연히 친구를 만나고, 41가지 미래 가운데 하나를 골라 상상해 봅니다.

**상태: 2.4 알파.** 처음부터 엔딩까지 이어집니다. 문제 2,693개는 3~6학년 교과서의 단원에 맞춰 새로 지었고, 수업에 쓰기 전에 **교사 검토**가 필요합니다.

*A Korean school-life sim: 12, 24 or 36 months, five primary-school questions a week, monthly meals, seasonal clothes, friends met by chance,
school contests and 41 imagined futures. React, TypeScript, Vite and Canvas. It runs entirely in the browser and sends nothing anywhere.*

## 바로 해 보기

`dist-single/index.html`(만든 뒤) 파일 하나를 크롬, 엣지, 사파리, 파이어폭스에서 열면 됩니다. 설치도 인터넷도 필요 없습니다.

## 개발

Node 22.12 이상이 필요합니다.

```
npm ci
npm run dev            # 개발 서버
npm run build          # dist/  : 웹사이트용 (GitHub Pages 가능)
npm run build:single   # dist-single/index.html : 파일 하나
npm run test:unit      # 규칙, 저장, 문제은행, 엔딩 검사
npm run sim && node scripts/balance-report.mjs   # 자동 플레이로 밸런스 확인
node tests/browser/playthrough.mjs 24 0.8        # 실제 버튼으로 24개월 플레이 (12, 36도 가능, dist 필요)
node tests/browser/story.mjs                     # 자동 저장, 일정 수업, 첫 만남, 초상화, 월말 검사 (dist 필요)
node tests/browser/systems.mjs                   # 튜토리얼, 식사, 직전일, 옷, 외출, 대회 검사 (dist 필요)
node tests/browser/schedule.mjs                  # 일정표와 다섯 문제 주간·휴식·커리어넷 검사 (dist 필요)
node tests/browser/update.mjs                    # 새 소식 표시, 아르바이트, 운동 미션, 약속, 갈아입기, 졸업 선택 검사 (dist 필요)
node tests/browser/years.mjs                     # 학년 고르기, 학년별 출제, 저장, 옛 저장 검사 (dist 필요)
node tests/browser/devices.mjs                   # 화면 크기, 터치, 화면 돌리기 (dist 필요)
node scripts/careers-by-year.mjs                 # 네 학년에서 모든 직업에 닿을 수 있는지
node tests/browser/tour.mjs                      # 화면 촬영 (dist 필요)
```

브라우저 검사는 크롬과 `bash tools/setup.sh`로 설치한 Game-Anything의 Playwright를 씁니다.

## 규칙이 있는 곳

| 규칙 | 파일 (`src/data/`) |
|---|---|
| 학년과 과목, 실과가 없는 학년의 대신 과목, 활동에 어울리는 단원 | `grades.json` |
| 기간별 성장, 해금, 친밀도, 진로 조건 | `durations.json` |
| 한 달 식사 / 음식점 음식, 옷값 | `meals.json` / `items.json` |
| 활동의 돈, 기력, 스트레스, 해금 조건 | `activities.json` |
| 옷의 계절, 따뜻함, 시원함, 가격 | `wardrobe.json` |
| 기력과 스트레스 단계, 계절 옷 벌점 | `condition.json` |
| 학교 대회와 경쟁자 점수 | `contests.json` |
| 튜토리얼 문장과 순서 | `tutorials.json` |
| 아르바이트와 운동의 하루 성공 가능성, 반복 효과 | `balance.json`의 `sim`, `fade` |
| 운동 미션 | `missions.json` |
| 외출 장소와 시간 보내기 장면 | `places.json` |

친구 이야기는 `content/scenes/7_routes.txt`, `8_shared.txt`, `2_story.txt`, 큰 줄거리는 `6_journey.txt`, 학교 이야기는 `1_main.txt`에 있습니다. 친구의 장소와 활동은 `content/characters.json`입니다. 대본의 어느 루트가 누구에게 갔는지는 `docs/STORY_MAP.md`에 있습니다.

## 내용 고치기

| 고칠 것 | 파일 | 그다음 |
|---|---|---|
| 문제 | `content/questions/g학년/*.txt` ([쓰는 법](content/questions/README.md)), 수학은 `scripts/mathbank.mjs`, `mathbank-grades.mjs` | `npm run content` |
| 이야기와 사건 | `content/scenes/*.txt` | `npm run content` |
| 일상 대사, 인물, 직업 | `content/lines.txt`, `characters.json`, `careers.txt` | `npm run content` |
| 직업별 조건 | `content/careers.txt` | `npm run content` |
| 약속한 만남의 대화 / 친구들의 미래 | `content/dates.txt` / `content/npc-jobs.txt` | `npm run content` |
| 수치 | `src/data/balance.json`, `activities.json`, `items.json`, `places.json` | `npm run sim`으로 확인 |
| 활동별 오르고 내리는 능력, 어울리는 단원 | `src/data/activities.json`의 `life`, `minus`, `topics` | `npm run test:unit` |
| 엔딩의 커리어넷 연결 | `src/data/careernet.json` ([점검표](docs/CAREERNET_LINKS.md)) | `npm run test:unit` |
| 활동 중 위치·동작·인물 | `src/data/stations.json` | `npm run test:unit` |
| 배경 | `tools/art/scenes.js`, `props.js` | `npm run art` (약 3분) |

`npm run content`는 정답이 없거나 형식이 틀린 문제, 없는 인물이나 배경을 쓰는 장면을 찾아 멈춥니다.
코드를 몰라도 게임 안 **선생님 설정 > 문제 은행**에서 JSON 문제 파일을 가져올 수 있습니다.

## 폴더

`src/systems` 규칙(화면과 무관), `src/scenes` 화면, `src/components` 공용 부품, `src/art` 인물과 아이콘을 그리는 코드,
`src/data` 게임 데이터, `content` 사람이 고치는 원본, `assets` 배경 그림과 글꼴, `tests` 검사, `production/qa` 검사 결과.

## GitHub Pages에 올리기

`.github/workflows/deploy.yml`이 준비되어 있습니다. 먼저 Settings > Pages에서 Source를 **GitHub Actions**로 고르고 `main` 브랜치에 올리면
시험과 빌드를 거쳐 공개됩니다. Actions 탭에서 직접 실행할 수도 있습니다. 자세한 순서는 `GITHUB_PAGES_배포방법.txt`에 있습니다.

모든 파일을 상대 경로로 부르므로(`vite.config.ts`의 `base: './'`) 저장소 이름이 무엇이든 고칠 설정이 없습니다. 비밀 키나 서버도 쓰지 않습니다.

## 개인정보

이름, 학습 기록, 저장은 모두 그 기기의 브라우저에만 남습니다. 서버도 분석 도구도 없습니다.
엔딩의 커리어넷 버튼을 누르면 새 창에서 커리어넷이 열립니다. 이때 게임이 보내는 학생 정보는 없습니다.

## 더 보기

[진행 상황](DEVELOPMENT_PROGRESS.md) · [검사 결과](TEST_REPORT.md) · [알려진 문제](KNOWN_ISSUES.md) · [밸런스](BALANCE_REPORT.md) · [에셋 출처](ASSET_MANIFEST.md) ·
[기획서](design/gdd/dream-maker-gdd-v2.md)
