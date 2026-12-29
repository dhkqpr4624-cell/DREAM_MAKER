# **DREAM MAKER: 나의 꿈, 나의 미래**

## **게임 기획서 Ver. 2.0**

# **1. 프로젝트 개요**

| 항목          | 내용                                   |
| ----------- | ------------------------------------ |
| 게임명         | DREAM MAKER (가제)                     |
| 장르          | 학습형 캐릭터 육성 시뮬레이션                     |
| 참고 게임       | 프린세스 메이커: 예언의 아이                     |
| 대상          | 초등학교 5학년                             |
| 교육 목적       | 학기말 전 과목 종합 복습                       |
| 학습 과목       | 국어, 수학, 사회, 과학, 영어, 실과               |
| 플랫폼         | PC 웹 브라우저                            |
| 개발 환경       | React + TypeScript + Vite            |
| 개발 AI       | Claude Opus 5.6                      |
| 그래픽         | 2D 픽셀 아트 및 아이소메트릭 뷰                  |
| 육성 기간       | 3년(36개월, 144주)                       |
| 목표 플레이타임    | 약 4시간                                |
| 직업 엔딩       | 40종                                  |
| 제작 목표       | Feature-Complete Alpha               |
| 그래픽 제작 플러그인 | nb3-pixel-character-craft, pixelcore |

## **1.1. 핵심 콘셉트**

**내가 만든 캐릭터의 미래를 내가 결정한다.**

플레이어는 자신만의 캐릭터를 생성하고, 36개월 동안 공부, 아르바이트, 자기계발, 휴식 등 다양한 일정을 계획하며 캐릭터를 성장시킨다.

공부와 활동의 성공도는 실제 초등학교 5학년 교과 문제의 정답 수에 따라 결정된다. 성장한 능력치와 활동 경험을 바탕으로 최종 직업이 결정되며, NPC와의 관계 및 스토리 진행에 따라 추가적인 결말을 볼 수 있다.

## **1.2. 핵심 재미**

- 자신이 만든 캐릭터를 성장시키는 재미
- 원하는 직업을 얻기 위해 전략적으로 육성하는 재미
- 한정된 시간, 기력, 소지금을 관리하는 재미
- 학습 성과에 따라 능력치가 상승하는 성취감
- 새로운 활동과 장소를 해금하는 재미
- NPC와 친해지고 숨겨진 이야기를 발견하는 재미
- 다양한 직업 엔딩을 수집하는 재미

## **1.3. 개발 원칙**

- 학습 문제 풀이가 핵심 성장 수단이 되어야 한다.
- 모든 활동에는 장점과 단점이 존재해야 한다.
- 학업에 집중하는 육성과 생활 능력에 집중하는 육성이 모두 가능해야 한다.
- 특정 과목에 집중하더라도 전 과목을 복습할 기회가 주어져야 한다.
- 선정적인 요소, 연애 및 결혼, 도박, 자극적인 폭력은 제외한다.
- 기존 게임의 시스템은 참고하되 캐릭터, 그래픽, UI, 스토리는 독자적으로 제작한다.

# **2. 세계관 및 스토리**

## **2.1. 배경 — 새봄시**

[Whisper of the house : #01 겜태기 극복한 귀여운 픽셀정리게임](https://images.openai.com/static-rsc-4/adH1EWNp0UgwMuccBXMfwE3-TvMnn9LzzkOuYmbrAAciCf1i4gXvo3Czf6W2Gxd2Z-E8yULpb44ZvRZMhSt0E3wgrDTlHThUuy8PXBWZLpAfe2a5XJUAFyPxu7V1IAfq92-sfN8KDe7fwtr-ga4g0Ta2Xi2T9CvlBBMsJoSzO5M?purpose=inline)

[Gumi Business High School metaverse map :: Behance](https://images.openai.com/static-rsc-4/g5h79DMe2ilRanwo0OF7onJNBGRQkLwvuOtOa8EbIeABsCIhxRg6fTVW6x2bAW9WGa-1AQcF0cTLNSsn5d-dKWNdNzDY93BJSEQ-jYLaiHXGjYj3nURorwY_iwP3u-iQg_JdXysc5gSLxrJWlANWJdZMRnAmps5uaFyNNCIIVvY?purpose=inline)

[【公式】ハコハコ！商店街 (@hakohako_ja) on X](https://images.openai.com/static-rsc-4/I8hG1KYnyu3k0FTParcF4QMZpMCn6MUuBflWPy_557AbuTeChkBQFVYt1QsmsWYG-6axXxABVSksvdlAvSr99x5blFDIvoE06Sqc82AN9ilfgKCGv5xhyL_voSyBkF9Xocj8LzCazl37LGjcCayzn6pTHN6PtuLlABWoCC39Dnc?purpose=inline)

19

게임의 배경은 학교, 도서관, 공원, 상점가, 다양한 체험 시설이 자리하고 있는 가상의 현대 도시 **새봄시**이다.

새봄시에서는 청소년들이 자신의 적성과 꿈을 발견하고 다양한 경험을 쌓도록 지원하는 3년간의 성장 프로그램인 **드림 프로젝트**를 운영한다.

플레이어의 캐릭터는 이 프로그램에 참여하여 학습과 직업 체험, 친구들과의 교류를 통해 자신만의 미래를 만들어 간다.

## **2.2. 프롤로그**

새봄시로 이사 온 첫날.

주인공은 자신의 새로운 방에서 드림 프로젝트 안내문을 발견한다.

> 앞으로 3년 동안 여러분은 다양한 것을 배우고, 경험하며, 새로운 사람들을 만나게 됩니다.
>
> 아직 무엇이 되고 싶은지 정하지 못했어도 괜찮습니다.
>
> 여러분이 보내는 하루하루가 여러분의 미래를 만들어 갈 것입니다.

주인공은 창밖을 바라본다.

> “3년 후의 나는 어떤 사람이 되어 있을까?”

캐릭터 생성과 간단한 시스템 안내 이후 첫 번째 월간 일정 계획이 시작된다.

## **2.3. 전체 스토리 구성**

| 시기   | 주제 | 주요 내용                      |
| ---- | -- | -------------------------- |
| 1년 차 | 발견 | 새로운 환경, 친구와의 만남, 다양한 활동 체험 |
| 2년 차 | 도전 | 진로 고민, 친구와의 경쟁, 갈등과 협력     |
| 3년 차 | 선택 | 진로 결정, 공동 프로젝트 완성, 졸업      |
| 엔딩   | 미래 | 성인이 된 주인공의 직업과 친구들의 후일담    |

# **3. 캐릭터 커스터마이징**

[Pixel Fantasy - Character Generator by Caz](https://images.openai.com/static-rsc-4/VJOfk8XZUAx9WWUDpRZr2U7Sn4sHY01zFsu8e9hxBHajvwjs8H_Ua9x5GwjGucVItGgwxNwD_0f_8Wq55XwoCXWPlp3dcnfm6pcmCGJOCs4HH1jHBpSaYLiwog5QN6V1RyfAvoioRa-91TK83mHcvO_t7BmTK0E6ZMmzAIpg3cU?purpose=inline)

[Introducing My New Character: Ivan! 🥰](https://images.openai.com/static-rsc-4/vk2Pg1qlINAncM_ujYL6mOluk7k2J-4vb6hT3P9wR0QqDHeMntUd3Kwib1G4JGtTZWTsiwYE8WfTZK-roKko_Eu6e3PDfP_grXza-4OgJjR-finrip_Y6OAD2vv6wuAxgIiEzsayE8yWuaZHMMzvLoyaPQCm8tT9DW22gezZZQc?purpose=inline)

[2D Customizable Pixel Art Character Kit and Pixel Art Forest Kit - Community Showcases - Unity Discussions](https://images.openai.com/static-rsc-4/9_tcFVGCWtTZ31GnS66Tp8ArWN-9aprC9chm6qj1pFlHPG-DTMXieBVoqc2tsg2s9gg89v780aGRaQ82NNWExoy0mw2F0oDv7_2JDia3SLp_Y_-U4Zng14ShdXjdNWSRynHi9kS2bhkJ5YcyRxXkVWF1-U8ppQ5ijO1LSvElCv4?purpose=inline)

15

## **3.1. 캐릭터 생성 항목**

| 항목    | 제작 목표    |
| ----- | -------- |
| 이름    | 자유 입력    |
| 기본 체형 | 2종       |
| 피부색   | 5종       |
| 머리 모양 | 12종      |
| 머리 색상 | 10종      |
| 눈 모양  | 6종       |
| 눈 색상  | 8종       |
| 기본 의상 | 8종       |
| 생일    | 월 선택     |
| 희망 직업 | 선택 또는 미정 |

외형에 따른 초기 능력치 차이는 없다.

희망 직업은 게임 진행 중 변경할 수 있다.

## **3.2. 성장 단계**

- 1년 차: 13세
- 2년 차: 14세
- 3년 차: 15세
- 직업 엔딩: 성인

성장에 따라 신체 비율, 키, 자세, 의상이 변화한다.

## **3.3. 그래픽 구현**

캐릭터는 하나의 완성 이미지를 사용하는 것이 아니라 다음과 같은 파츠를 조합하여 표현한다.

- 몸체
- 피부
- 머리카락
- 눈
- 얼굴
- 상의
- 하의
- 신발
- 장신구

메인 화면, 활동 화면, NPC 이벤트, 성공 및 실패 연출, 성인 엔딩에서도 플레이어가 설정한 외형이 유지되어야 한다.

# **4. 전체 게임 진행 구조**

**캐릭터 생성**

외형 및 이름 결정

**메인 화면**

능력치와 상태 확인

**월간 스케줄**

1\~4주 차 활동 선택

**스케줄 실행**

아이소메트릭 활동 애니메이션

**문제 풀이**

교과별 학습 문항 해결

**활동 결과**

성공·실패 및 능력치 변화

**월간 일정 종료**

정산, 외출, NPC, 돌발 이벤트

**다음 달**

36개월 동안 반복

**직업 엔딩**

성인 캐릭터와 NPC 후일담

## **4.1. 시간 단위**

| 항목       | 수치    |
| -------- | ----- |
| 한 달      | 4주    |
| 한 주      | 활동 1회 |
| 1년       | 48주   |
| 전체 기간    | 36개월  |
| 전체 활동 슬롯 | 144개  |
| 자유 외출    | 매월 2회 |
| 종합 평가    | 6개월마다 |
| 계절 변화    | 3개월마다 |

메인 화면에서 메뉴를 이용하는 동안 시간은 흐르지 않는다. 스케줄을 확정하고 시작해야 시간이 진행된다.

# **5. 메인 화면**

[GAME REVIEW: Unpacking made me relive every stage of my life](https://images.openai.com/static-rsc-4/_cCcbgiFfQDuKvqQezCpGzwDnYojjKwWFREagFt9CTmWY2mmNYzvPrv34LDaVxmDpUyqHBPyaVZa2DfxJlpzi2V5_4JXHOqEjgxcgAxf-vHa9ZRcUN3eMzxyB_PPgeaQ385SsvXenftpMr7E122MVz2Tq7cXovIstbyRChdBkM8?purpose=inline)

[Daughter-raising simulator Machine Child is now available for PC via Steam | RPG Site](https://images.openai.com/static-rsc-4/PYgR7a_q4G6WJDswVd3koBclUyEWx7Ly-HL-WDhvfGwJDI4CtIqUOrx5PJAQfOCzXHSbVnKxrHqLUdCcE7wb20Vth2hOcR7p5zYltN70YacjXmT_2j-GYI7S0ZSJwOORAFPEVNMUbDlDpI4BBrd__1SBfukuFQ-ogJwNut7pLpE?purpose=inline)

[Isometric Cozy Bed Concept Pixel Art - PixelPortal | Pixel art games, Pixel drawing, Pixel art](https://images.openai.com/static-rsc-4/v_JLFwPIHVxxuKgRu4KFl0A96FAadNL2HI87HbE-dDtvkaBWuErNbJkj6jaJ3kXUrEoZZBR3lrADVKK_tmFZdQTjTa3EY1mfmDQVlk4s30pvIR8eQEBO8FkWdmNtUg-TUrMa4fSXr_6sCKFSHnab9T5H7gn2lWzqJiliaeIjy4U?purpose=inline)

14

메인 화면에서는 자신이 만든 캐릭터가 방에서 생활하는 모습을 확인할 수 있다.

### **표시 정보**

- 현재 연도 및 월
- 계절
- 캐릭터 이름과 나이
- 기력
- 스트레스
- 소지금
- 주요 학업 능력치
- 캐릭터의 현재 상태 및 대사

### **주요 메뉴**

| 메뉴    | 기능              |
| ----- | --------------- |
| 스케줄   | 한 달 일정 관리       |
| 능력치   | 전체 능력치 확인       |
| 외출    | 마을 지도 및 장소 방문   |
| 인간관계  | NPC 친밀도 및 관계 확인 |
| 소지품   | 아이템 사용 및 의상 변경  |
| 방 꾸미기 | 가구 및 장식 변경      |
| 진로    | 희망 직업 및 직업 준비도  |
| 성장 일지 | 학습 기록, 오답, 추억   |
| 설정    | 저장, 불러오기, 음량 등  |

캐릭터의 기력과 스트레스에 따라 표정, 자세, 대기 애니메이션 및 대사가 달라진다.

# **6. 월간 스케줄 시스템**

게임의 가장 핵심적인 시스템이다.

메인 화면에서 스케줄 버튼을 누르면 다음과 같이 한 달간의 일정을 결정할 수 있다.

## **1년 차 · 4월 스케줄**

현재 기력

# **80**

스트레스

# **20**

소지금

# **300 G**

**1주 차**

공부

공부 | 수학 공부

기력 -18

스트레스 +12

소지금 -20G

활동 후 예상 기력 62 · 스트레스 32

**2주 차**

공부

공부 | 과학 공부

기력 -18

스트레스 +12

소지금 -20G

활동 후 예상 기력 44 · 스트레스 44

**3주 차**

활동

활동 | 카페 아르바이트

기력 -20

스트레스 +8

소지금 +45G

활동 후 예상 기력 24 · 스트레스 52

**4주 차**

휴식

휴식 | 집에서 쉬기

기력 +40

스트레스 -15

소지금 0G

활동 후 예상 기력 64 · 스트레스 37

**월말 예상 상태**

기력

# **64**

스트레스

# **37**

소지금

# **305G**



**스케줄 시작**

스케줄 계획 화면 예시. 성공도에 따른 보수, 지원금 및 돌발 이벤트는 예측에서 제외했다.

## **6.1. 활동 분류**

- 공부: 6개 교과 학습
- 활동: 아르바이트, 운동, 자기계발, 봉사, 직업 체험
- 휴식: 집에서 쉬기, 산책, 취미, 여행, 친구와 놀기

## **6.2. 실행 규칙**

- 4주 차까지 선택해야 일정을 시작할 수 있다.
- 같은 활동을 반복해서 선택할 수 있다.
- 각 활동의 예상 능력치 변화와 비용을 표시한다.
- 무리한 일정에는 경고를 표시한다.
- 시작 버튼을 누르면 1주 차부터 4주 차까지 순차적으로 실행된다.
- 특별 이벤트를 제외하면 매주 메인 화면으로 돌아가지 않는다.
- 한 달의 활동이 모두 끝나면 월간 결산과 함께 메인 화면으로 복귀한다.

# **7. 아이소메트릭 활동 수행 화면**

[NanoBananaで箱庭イラストをつくる：女子高生の日常【プロンプト】【Gemini】｜お絵かきデビル by スカートの向こう側](https://images.openai.com/static-rsc-4/1kg_EBxTcpD2VW41ZTKdPyn9fz7cY-KVVGyv4Yznb0sQ7vD_UDRaL4YhhZQGM6GQJBPHtSPJaRFL6lz0BtOuRUB0p6vqgRiFoxSBOjMGHaUdDg8U5SMuszZn2hSAAB43gLckpaBro7ikURpWMliU8t5vfrNUjDRU4EECVEfCGUQ?purpose=inline)

**공부**

[Cozy Japanese Isometric Cafe | Isometric art, Isometric design, Pixel art games](https://images.openai.com/static-rsc-4/53jFOEFH9VSsu7dl2Ii6XULaV2UPO-Q58rwUSjW8yqu6E4aLdO1CcHVS8lwnG2Qlw_THTCAsDnH0OTAcEda2AlBmpHH0scTRtsR1WBjK9Qk_61ijWTw9oNOS5hA5gkh_ljVUI7WaGnZzrO24AmXqfJtKOdwgqXnwb6cvDRaq-o0?purpose=inline)

**아르바이트**

[爱与生活：幸运老师 - Love n Life: Lucky Teacher | indienova GameDB 游戏库](https://images.openai.com/static-rsc-4/VolybWQAeQ33Q3o_XeP7C9iFcVHwlyqlPzgIo3f-am10dfkkcq91S-EqLtUyxN4XouexqMOoUq3TjTDXOV3eQDFkge0905_53ZXk8WKWeyrvN4BbpcWNiPdMZVMkLc4pMvnHXQ2H_VF5ET2X5EejJ8qcg8coIfAahLQN17yyOgw?purpose=inline)

**자기계발**

[Cozy Pixel Art Room at Night](https://images.openai.com/static-rsc-4/IG_WRfTdy0B4tFKTLkCLHl5ZQ17EUaiWHopbeprQVQKPXf6S_t7K1gCst89rF8LC3CKohD6R7-NYI3X-GVlcTJioMjg6BjQfU3CUp3wet8nZtOnmV9JpaEVcHxZ7NFXPmS4fPCZX8gcrogWrG831MG_P0tJGv0li_8nKlKo0krU?purpose=inline)

**휴식**

## **7.1. 활동 실행 순서**

1. 활동 장소 전환
2. 캐릭터의 활동 애니메이션 재생
3. 교과 문제 출제
4. 문제 정답 수에 따른 결과 판정
5. 성공 또는 실패 애니메이션
6. 능력치 상승 및 하락 표시
7. 소지금 및 상태 변화 적용
8. 발생 조건을 만족한 이벤트 실행
9. 자동 저장
10. 다음 주 차 일정 실행

휴식 활동은 문제 풀이 단계를 생략한다.

## **7.2. 결과 연출**

| 결과  | 애니메이션               |
| --- | ------------------- |
| 대성공 | 환호하며 기뻐함            |
| 성공  | 미소를 짓거나 고개를 끄덕임     |
| 미흡  | 고민하거나 아쉬워함          |
| 실패  | 실망하지만 다시 도전할 의지를 보임 |

반복되는 애니메이션은 배속 및 스킵 기능을 지원한다. 문제 풀이를 건너뛰어 보상을 받을 수는 없다.

# **8. 캐릭터 능력치**

## **8.1. 학업 능력치**

범위: 0\~999, 초기값 10.

| 능력치 | 관련 직업 예시       |
| --- | -------------- |
| 국어  | 작가, 기자, 교사     |
| 수학  | 건축가, 회계사, 개발자  |
| 사회  | 공무원, 변호사, 역사학자 |
| 과학  | 의사, 약사, 연구원    |
| 영어  | 외교관, 통역사, 승무원  |
| 실과  | 요리사, 기술자, 디자이너 |

## **8.2. 생활 능력치**

범위: 0\~300, 초기값 30.

| 능력치 | 주요 상승 방법     |
| --- | ------------ |
| 체력  | 운동, 야외 활동    |
| 집중력 | 공부, 독서       |
| 사교성 | 친구 교류, 접객    |
| 창의성 | 예술, 제작 활동    |
| 책임감 | 아르바이트, 봉사    |
| 자신감 | 활동 성공, 대회 입상 |

## **8.3. 상태 수치**

| 상태   | 범위     | 초기값  |
| ---- | ------ | ---- |
| 기력   | 0\~100 | 100  |
| 스트레스 | 0\~100 | 0    |
| 소지금  | 0 이상   | 300G |

기력과 스트레스는 별도로 관리한다.

운동하면 기력은 감소하지만 스트레스는 해소된다. 공부하면 학업 능력치와 집중력이 상승하지만 기력이 감소하고 스트레스가 증가한다.

건강, 행복도, 배고픔 등 추가적인 상태 수치는 구현하지 않는다.

# **9. 활동별 능력치 상승 및 하락**

대부분의 활동에 긍정적인 효과와 부정적인 효과를 동시에 부여한다.

| 활동     | 주요 상승         | 주요 하락       |
| ------ | ------------- | ----------- |
| 공부     | 학업 능력, 집중력    | 기력, 체력, 소지금 |
| 아르바이트  | 책임감, 사교성, 소지금 | 기력, 일부 집중력  |
| 운동     | 체력, 자신감       | 기력          |
| 미술·음악  | 창의성, 자신감      | 기력, 소지금     |
| 봉사     | 책임감, 사교성      | 기력          |
| 휴식     | 기력            | 시간 소비       |
| 친구와 놀기 | 사교성, 친밀도      | 소지금         |
| 여행     | 기력, 창의성       | 소지금         |

이미 문제 풀이를 통해 획득한 학업 능력치는 다른 활동을 했다는 이유로 감소하지 않는다.

## **9.1. 연속 활동에 따른 부작용**

| 조건                    | 추가 효과            |
| --------------------- | ---------------- |
| 공부 3주 연속              | 스트레스 +5          |
| 공부 4주 이상 연속           | 스트레스 +10, 체력 -3  |
| 아르바이트 3주 연속           | 스트레스 +5, 집중력 -2  |
| 아르바이트 4주 이상 연속        | 스트레스 +10, 집중력 -3 |
| 집에서 쉬기 3주 연속          | 집중력 -3           |
| 집에서 쉬기 4주 이상 연속       | 집중력 -5           |
| 한 달 동안 공부·활동·휴식 모두 수행 | 책임감 +2           |

연속 활동 횟수는 월이 변경되어도 초기화되지 않는다.

# **10. 기력 및 스트레스 시스템**

## **10.1. 기력**

| 기력      | 상태     | 영향           |
| ------- | ------ | ------------ |
| 80\~100 | 활기참    | 정상           |
| 50\~79  | 양호     | 정상           |
| 30\~49  | 피곤함    | 생활 능력 보너스 감소 |
| 1\~29   | 매우 피곤함 | 활동 효율 감소     |
| 0       | 탈진     | 회복 일정 필요     |

## **10.2. 스트레스**

| 스트레스   | 상태    | 영향           |
| ------ | ----- | ------------ |
| 0\~29  | 안정적   | 정상           |
| 30\~59 | 보통    | 정상           |
| 60\~79 | 부담스러움 | 생활 능력 보너스 감소 |
| 80\~99 | 매우 지침 | 휴식 권유 이벤트    |
| 100    | 과부하   | 회복 일정 필요     |

기력 또는 스트레스가 한계에 도달하면 다음 비회복 활동을 휴식으로 변경한다.

단, 기력과 스트레스가 실제 교과 문제의 정답 판정이나 이미 획득한 학업 능력치 보상을 감소시키지는 않는다.

# **11. 공부 시스템**

한 번의 공부 활동에서 선택한 교과의 문제 3개를 출제한다.

## **11.1. 학습 성공도**

| 정답 수 | 판정  | 학업 능력치 | 생활 능력 보너스 |
| ---- | --- | ------ | --------- |
| 3개   | 대성공 | +18    | 150%      |
| 2개   | 성공  | +12    | 100%      |
| 1개   | 미흡  | +5     | 50%       |
| 0개   | 실패  | 0      | 0%        |

기력과 소지금 등의 기본 비용은 성공 여부와 관계없이 적용한다.

## **11.2. 교과별 활동 수치**

| 과목 | 기력  | 스트레스 | 비용  | 부가 능력치   |
| -- | --- | ---- | --- | -------- |
| 국어 | -15 | +10  | 20G | 집중력, 창의성 |
| 수학 | -18 | +12  | 20G | 집중력      |
| 사회 | -15 | +10  | 20G | 집중력      |
| 과학 | -18 | +12  | 20G | 집중력, 창의성 |
| 영어 | -15 | +10  | 20G | 집중력, 사교성 |
| 실과 | -12 | +8   | 20G | 창의성      |

실과를 제외한 공부 활동은 기본적으로 체력 -1을 적용한다.

## **11.3. 문제 풀이 및 결과 화면**

4월 · 1주 차 · 수학 공부

[Ganhe emblema Blocos perfeitos + Mobi Livros de Estudo - Habbo News: Informação com rapidez e simplicidade!](https://images.openai.com/static-rsc-4/PtVwQ_AeGR4hrKBQd2Utfp61spvufiP5pgh7F2bD9urIgyETOxhf1GsQyjXqVDhB_NeiuHjSS3_o1Fn8E1sqf_4iIV3mbbIBp_nb5aOrL37d9Mt-hWyiIGf1Fe2KCDZFFBGhuxEz6c8iyuOoX-0dWbmTbNbWrg03cNJzmCh-FC8?purpose=inline)

# **대성공!**

3문제 중 3문제 정답

수학

+18

집중력

+6

체력

-1

기력

-18

스트레스

+12

소지금

-20G

0개1개2개3개

정답 수에 따른 활동 결과 예시

## **11.4. 문제 출제 원칙**

- 초등학교 5학년 해당 학기 교육과정에 맞추어 출제
- 객관식, 단답형, 수치 입력, 순서 배열, 연결형, 그림 문제 지원
- 미출제 문제 우선 출제
- 정답과 해설 제공
- 오답 자동 저장
- 문제 풀이 시간 제한 없음
- 동일 문항 반복에 따른 무한 능력치 상승 방지
- 교과별 및 단원별 정답률 기록
- 교사가 제공한 검증된 문제은행을 우선 사용

초기 개발 단계에서는 교과별 100문제씩 총 600문제의 임시 문제은행을 제작한다. 실제 수업에 활용하기 전 교사의 검토를 거친다.

# **12. 아르바이트 시스템**

[Pixel Art Coffee Shop by Dulcahn on DeviantArt](https://images.openai.com/static-rsc-4/x0WCTtceC7lcRCNR-P0DrqSir5LXpEU6sf3ki-oz6S0QzBD1lJ_PLdT1gmr3VJbTkVwm_1KSkBGSax_LujxcGqNO83nEi6KJC8OkmEHcpVC1l5CNRQVWI98fIlVvC5DruOe9l4PCWql4nsPitUC7-Oy_B2hPEIJA9rKMX3HR6v0?purpose=inline)

카페

[Redacción - Noticias - Habbo-Happy](https://images.openai.com/static-rsc-4/U6L8GosiBQ9U46-GTIt7ecWPkH0yRL5OcNQxnqqq3CoEep40zyRXzckugX22v8G09iupJ1O66e08fZTagbp-QVZeNFrO1MWQyC-2RUp-uCUY8NnUr3-7YMLmE1TLi7CFx0dh11dLDz8GAEcogr1FIyr0ZxuIv-qfNxQL2AfX6LE?purpose=inline)

도서관

[【夢物語の街#3】パン屋と家と楽器屋 - ひだまり村のくらし+α](https://images.openai.com/static-rsc-4/WYVDgUhZYfF5thJHGQRphPaLWz77TnnBZZCAC2P6X4i-wpceCtGW6QQlrkSDW6ouQm-rzl4EGGjDWoHqlS0xu5nbuo26CZ435L6q2VvD54ylt2EXdT7s_Xmb2aN8IA0XYrZaoqk5GmpDIN6KVd3_-cfxGqzIPgwLhfsCN_EccC4?purpose=inline)

베이커리

[Kaufe Whisper of the House - PC (Steam)](https://images.openai.com/static-rsc-4/ycrxo7x_eMqTe01nJYBj0XJp40CE008U7sLjOHMrbsVpowPtjlpzaDbSgLvmH0CA5BzeFdJtzQYQAzGxozx4Wy4XkdHjXUoL9agIRB62mp_kLm8GT2jEd-DlRhqZh4hbZ4VZCsRPrrofhaKWLK_YZFMAaBQcOfyaQySfNyXFdb0?purpose=inline)

꽃집

[ポッピンゲームズジャパン、TONブロックチェーン対応のテレグラムゲーム「Billionaire Market」を2024年内リリースへ。新たな経営シミュレーション体験で店舗運営と収益拡大を楽しむ | BCGI NEWS](https://images.openai.com/static-rsc-4/Fl4IQ-_6XUEEt8br4o2gqrsCgk14D0hN1fyhzHlWQ7lPLa_ztMQs59LA6eBWZ2BoHmAX1TSXOVakLgbsAKVXcEgNSoz8WbxZaTV-v4mZl5IRejAklB9WNI-XBh6ut_gt-O7faA2ghNqaxze3xBxyCCClcsU2N_crZeloRV5J1Ok?purpose=inline)

마트

[Create 2d game art, game art, game ui, props, 2d game by Weotsmadillo | Fiverr](https://images.openai.com/static-rsc-4/foPcU14AqH0QOFgSvFOQr3gazXeVv_LUSvLnqNoqrkQWcLwU4DTgUwzMnxhPIYB5BLBJwR3TMJYFCYIJs72Mn4f-S109Mysz-TMG0W5GOFuczBXxX2iBKegCx_eELUQTLQLmQyFzGgArJV4OJ1vSuFGUJowUptXRyOYBsurYZNU?purpose=inline)

디지털 공방

[20 Habbo Rooms ideas | isometric art, pixel art, pixel art design](https://images.openai.com/static-rsc-4/kjvK3GoqGeb7DuF0ZdaJnRLFK0ZCmYGZSBcGwv6qu23LJVpEebcrwaNiXKMPYqOJN_-E1uWUQ_LfrgyYVeAbEpFDT-LJjscqW9HNevCPA4sna33bp1Z3nZU82BbOGNTnDJWDIX8HWFE3bDb-IWy8u7FlcVeBYSAVKJbkdtGLM9U?purpose=inline)

박물관

[isometric animal shelter illustration](https://images.openai.com/static-rsc-4/XiQZyrqa0mNaGgHPcqpP8exfLF6Ji96fXxthZmrRC0kj9uX_2rYs4SN6o6oh6NKRKCGmA6JijPQPR919XUqHoE9dv4sHhn_IyTXZTsKwEUpKbvPxmcQ8m_6GxfrUyZXIMTg-HQ9idGfWDkQ05e5K56USCWjnKBP-REr1n0hBPiP-NT7_e6DnazWZCTKLDiCZ?purpose=inline)

동물 보호소

게임 속 아르바이트는 청소년이 안전하게 참여하는 직업 체험 및 일손 돕기 활동으로 설정한다.

## **12.1. 활동별 기본 수치**

| 활동     | 기력  | 스트레스 | 보수  | 주요 능력치   |
| ------ | --- | ---- | --- | -------- |
| 카페     | -20 | +8   | 45G | 사교성, 책임감 |
| 도서관    | -12 | +5   | 35G | 집중력, 책임감 |
| 베이커리   | -22 | +10  | 50G | 창의성, 책임감 |
| 꽃집     | -15 | -5   | 45G | 창의성, 책임감 |
| 마트     | -25 | +12  | 50G | 사교성, 책임감 |
| 디지털 공방 | -18 | +10  | 65G | 집중력, 창의성 |
| 박물관    | -18 | +5   | 60G | 사교성, 책임감 |
| 동물 보호소 | -20 | -8   | 40G | 책임감, 체력  |

## **12.2. 성공 판정**

관련 교과 문제 2개를 출제한다.

| 정답 수 | 판정  | 보수 지급률 | 생활 능력 보너스 |
| ---- | --- | ------ | --------- |
| 2개   | 대성공 | 120%   | 150%      |
| 1개   | 성공  | 70%    | 75%       |
| 0개   | 실패  | 30%    | 0%        |

정답당 관련 교과의 학업 능력치 +2를 부여한다.

## **12.3. 해금 조건**

| 활동     | 조건            |
| ------ | ------------- |
| 카페     | 기본 해금         |
| 도서관    | 기본 해금         |
| 꽃집     | 기본 해금         |
| 마트     | 책임감 40        |
| 베이커리   | 실과 60, 수학 40  |
| 동물 보호소 | 과학 60, 책임감 50 |
| 박물관    | 사회 100, 국어 60 |
| 디지털 공방 | 수학 100, 실과 80 |

# **13. 자기계발 및 봉사 활동**

아르바이트 외에 다양한 생활 능력치를 집중적으로 성장시키는 활동을 제공한다.

| 활동    | 주요 능력치 변화             | 기력  | 비용  |
| ----- | --------------------- | --- | --- |
| 운동    | 체력 +10, 자신감 +3        | -12 | 무료  |
| 독서    | 집중력 +6, 창의성 +3        | -5  | 무료  |
| 미술    | 창의성 +10, 자신감 +2       | -8  | 15G |
| 음악    | 창의성 +6, 자신감 +4        | -8  | 15G |
| 봉사    | 책임감 +8, 사교성 +4        | -15 | 무료  |
| 토론    | 사교성 +8, 자신감 +5        | -12 | 무료  |
| 코딩    | 집중력 +5, 창의성 +6, 체력 -1 | -15 | 10G |
| 요리    | 창의성 +5, 책임감 +4        | -12 | 15G |
| 환경 탐구 | 체력 +3, 책임감 +5         | -15 | 무료  |

관련 교과 문제 2개를 출제하며 성공도에 따라 보상이 달라진다.

운동, 음악, 미술, 환경 탐구 등의 활동에는 스트레스 감소 효과도 부여할 수 있다.

# **14. 휴식 시스템**

| 활동     | 기력  | 스트레스 | 추가 효과       | 비용  |
| ------ | --- | ---- | ----------- | --- |
| 집에서 쉬기 | +40 | -15  | 없음          | 무료  |
| 취미 생활  | +20 | -25  | 창의성 +2      | 10G |
| 친구와 놀기 | +15 | -30  | 사교성 +4, 친밀도 | 15G |
| 공원 산책  | +25 | -20  | 체력 +2       | 무료  |
| 영화 관람  | +15 | -30  | 창의성 +2      | 25G |
| 여행     | +45 | -45  | 창의성 +3, 추억  | 80G |

휴식에서는 문제를 출제하지 않는다.

휴식 역시 의미 있는 생활 관리 전략으로 작동하도록 하며, 단순한 실패나 시간 낭비로 표현하지 않는다.

# **15. 경제 및 상점**

## **15.1. 경제 구조**

| 항목          | 금액       |
| ----------- | -------- |
| 초기 소지금      | 300G     |
| 월별 지원금      | 80G      |
| 공부 비용       | 20G      |
| 아르바이트 기본 보수 | 35\~65G  |
| 자기계발 비용     | 0\~15G   |
| 휴식 비용       | 0\~80G   |
| 의상          | 60\~150G |
| 가구          | 50\~200G |

별도의 월별 생활비는 부과하지 않는다.

돈이 부족하면 무료 자율 학습과 무료 휴식을 이용할 수 있어야 한다.

## **15.2. 상점 아이템**

[Retro Cartoon Strawberry Milk](https://images.openai.com/static-rsc-4/7cuwZdLjVGNl_U44B8nhh7GRDTh62FC6SQPJSHRGZ5JIOSbOkJNZI-TGEjL8HTfTIuEHptv5PWyiLKBf_vSxgrdkHxaHOZrFksTAsqFKRr-KRh0kOz5OHVX69gVOhpNxFYUaSHwSlpdy_pyo3kh_ePlas-AuZzXKCV_Rts6a22Vbhvo1kjZDKBIC4XZZIrPH?purpose=inline)

딸기우유

기력 +10 · 15G

[Pixel Art Chocolate Cake Merch & Gifts for Sale | Redbubble](https://images.openai.com/static-rsc-4/GPcXSU0j9sRq-tiZxRDAQmTBzHYJbjA5vMKBWw4tviqa25Lw5mKECbQ8UEdYnKZprbGWONBYBmQX9-cLt4u6xSpPWMyzL_YFRCUN7V5qrq5FFS9i7MJGv9xtDEr5S6WfcyZj9r2IsFXP1c_ywC1GEv1-6g_xQcnrj1xG8kYOmGU?purpose=inline)

초콜릿 케이크

스트레스 -15 · 20G

[Pixel art symbol of a blue hoodie with a zipper on a hanger isolated on white background. Long sleeve sweatshirt, 8 bit icon. Old school retro vintage 90s, 80s slot machine, 2d video game graphics](https://images.openai.com/static-rsc-4/7U47Ft-1B80QytArqNOsXVQQPCndvlgei1VRCRcxp7i6kP10zObbIMQTvd4t6VmLqGO7sRNP0HBPDt3VQv86mQMcSv0fk5hYAzfwUWCxjUiqbInP_LkG-p4jIaRHuG8_aaCSG7AoFGSiCsZREwqwDxugO4PdLTrRm16K1jLxnIX1yTKCzNLI12TZZ-smSsb-?purpose=inline)

후드 티셔츠

의상 · 80G

[Pixel art Teddy Bear game asset design](https://images.openai.com/static-rsc-4/IonDu9phuVGu6Njo8hG9S9pK8aA2g-lB43M79hW9EPKTLKp_m_AAq224QVddnH4ysM8YWGS1i7X_4qdmioMiXvcDENuJKvMDRlh1-XBAOQJPpxBrANL29B2PADtPEJkSSbjXA_UlQu3A-f20FL5iaM0RmBPY2yYdbJ2ls2W_PsIAFjx6x2t5ZmR0EEwQr9tx?purpose=inline)

곰 인형

장식 · 40G

[Pixel art headphones game asset design](https://images.openai.com/static-rsc-4/O9zlxM8_qvzikXQSApdJ5D0M8PWlhkcJmykZtlDN16rrfW6uq_TfurdHgHaUBR_EO8XSx9EkNqtirgq2MEDZn5tv1yU3nggjpxFQ-FBpXJw0Ek6hbhYBdPIPE3gsXb7D1vdE_xHavRVUiSDS2wGdQydh1-_T1A95Osn9LfG1onJWssa2W3ioVkYBiu_d715g?purpose=inline)

헤드폰

장식 · 100G

[Pixel art Computer Desk game asset design](https://images.openai.com/static-rsc-4/Ap0gX-rGpEj3L4crYpHn4qUL9sNUrFttUrKt6CdfGTac0yDy5oY7ecNbWJXIFP0DeV22o-yDt84fqaiuC1VQhtTmtG7Ulqm1Gcyca1Dw5zv_-XgBa_LQXjoINo_IdwD-aCkf5AocI527lbxXnNyBGM0uBtbibItUtIYdrywIeA5TuLOFM8TgtMuTPMg8C8Uj?purpose=inline)

컴퓨터

가구 · 200G

[poet.base.eth (@1CrypticPoet) on X](https://images.openai.com/static-rsc-4/uT8GhcIuohZ2NHNdNqK6s9k-hXiXsyVYTDcCoFr3jfjByCoVg2Yz8OUwbKtp9PbEYy74DjigiXoYRJZGAuBsNVfhQ_y39KwAcpkRJjjEo9TDGXC8QCfLTlrrJKINTEfecFoP5QRa2ab3338i6G78YneW6nkirsCEIiIJy2VlCSw?purpose=inline)

화분

장식 · 50G

[Pixel art Christmas or birthday gift](https://images.openai.com/static-rsc-4/nbb6tKe-rj5fZYU24KA9ilcPtW921mAfut4kSRg97-q5dgVR8INUgLcmaGkwG8sFnKsLSHXQaitzekPCyCTn9iwM3R5f6AWDpmZrlU1tEicdqtLVM6jsYNMh8WYqqe-kcIlC15iadQQQ0z2ZZKI0d0cQlq7KulsiDHzi5OMTOn8D_BrtQ8L4oI_AahOLWKxj?purpose=inline)

선물 상자

선물 · 30G

아이템은 소모품, 의상, 가구, NPC 선물로 구분한다.

- 회복 아이템은 월 최대 2회 사용 가능
- 학업 능력치를 직접 상승시키는 아이템은 판매하지 않음
- 방 꾸미기는 지정된 가구 슬롯 교체 방식
- 대회에서 얻은 상장과 트로피도 방에 전시 가능

# **16. 마을 및 외출 시스템**

[TheoTown - ItsJakeS's plugins](https://images.openai.com/static-rsc-4/4P8BEvaIBNn4vkGV18gETg548Fw75vjeZFqQ_Zt8kwGDhJeVACHosCTnEIVEmcsMpfsYmV7bNnd6wT4ItGcOZ1XbY6xdEiIKMm87yLLEXU12h8vAbrAKs987X1mFzJb19RAhyfEkpvcAMWqjykIe3jNib458nuHiUCNpixOlw8I?purpose=inline)

외출 버튼을 클릭하면 마을 전체 지도가 표시된다.

캐릭터를 직접 조작하여 이동하는 방식이 아니라, 지도에서 원하는 장소를 선택하여 방문한다.

| 장소      | 주요 기능         |
| ------- | ------------- |
| 집       | 일정 및 상태 관리    |
| 학교      | 친구 및 교사 교류    |
| 도서관     | 독서, 오답 복습     |
| 공원      | 산책, 친구 이벤트    |
| 상점가     | 쇼핑            |
| 카페      | 아르바이트, 친구 교류  |
| 베이커리    | 아르바이트, 하린 이벤트 |
| 과학관     | 과학 체험, 도윤 이벤트 |
| 박물관     | 사회 관련 이벤트     |
| 체육센터    | 운동            |
| 디지털 공방  | 코딩 및 제작 활동    |
| 영화관     | 친구 교류         |
| 진로 체험센터 | 진로 상담         |
| 주민센터    | 봉사 및 공동 프로젝트  |

마을 지도는 계절마다 풍경이 달라진다.

매월 2회의 자유 외출 기회를 제공하되, 단순 상점 이용이나 정보 확인은 외출 횟수를 소비하지 않는다.

# **17. 주요 NPC**

## **17.1. 친구 NPC 6명**

[Best Persona 5 Oc Maker Picrew | Vondy](https://images.openai.com/static-rsc-4/5TJPb-94LFwvTR8LUrmSbLfHY8W7h4x889i48vDXW3MuDW7iC6m6QIhn8TWiWVp0Qvi4bbmlCoZahuRXEDscQRUlurg6GjRffCd6Na2XNOXe0VgtvsTTSIJUGxXcX6mwJLR1DiUuTNzR-tlQ-vbYx_M1SU0eaLjnozS3RfyOpg4?purpose=inline)

## **윤시우**

수학 · 건축가 지망

논리적이고 계획적이며 승부욕이 강하다. 자신의 실수를 용납하기 어려워하며 주인공을 경쟁자로 의식한다.

**성장 이야기:** 완벽주의를 극복하고 다른 사람과 협력하는 방법을 배운다.

[Pin by mely on icons ♡ | Pixel art characters, Anime pixel art, Pixel art](https://images.openai.com/static-rsc-4/pXHTdjO4DvMPWeIArRSfQyuCk_wLAV20h2jcfd1NYnVjQjrMioRNmqKw8PckwSZ691blkH7FTUGp4WCEvklGrYJPFhVnH4exvQxLthke65CJMsUchSXQa_3uA9fkFCxp6JU3uaLKZ46htt8K1gBoJ0hhueFflzhTw4mIrO238yA?purpose=inline)

## **한서연**

국어 · 작가 지망

조용하고 상상력이 풍부하다. 소설을 쓰지만 자신의 이야기를 타인에게 보여 주는 것을 두려워한다.

**성장 이야기:** 처음으로 자신의 작품을 공모전에 제출하고 자신감을 얻는다.

[Vectores de stock libres de derechos: 78+ Million recursos gráficos](https://images.openai.com/static-rsc-4/RFAfbTe_JJyy0JZIHfpQeznzRc_kaZ40m0WaUfC1F7SiNNrdiHA5Gdb9EK6C1oYDERFxNzfLoMljiDL-VUXUzGZGe8KsMU_cKSiIiZTGgWabKNZf01yGr9gpDGfAWRyP59lHlPxUZtx6BmOkjVrtwGZumO32d2ce_7eT627yj_U?purpose=inline)

## **강도윤**

과학 · 연구원 지망

호기심이 많고 행동력이 뛰어나지만 여러 일을 벌여 놓고 마무리하지 못하는 경우가 많다.

**성장 이야기:** 실패한 발명품을 다시 완성하며 꾸준함의 중요성을 배운다.

[なごうさんの人気ツイート（古い順） - ついふぁん！](https://images.openai.com/static-rsc-4/AXM9gxY8AKxonYSDDz3TU1vhF3iF2f77mKYMmiG8YQQXKlcYoHCMajLGFcBP0VIOiHcjbLiKreuWFYt6cqb3HVM206k__bDaXjg3TO7PRgCPPPCOhQQtGumpTLV0rjbhiJAxFEyloji-eC4M8dHlg9pFZXbFLjwBw_Zw6ubFLlU?purpose=inline)

## **정유나**

사회 · 변호사 지망

정의감과 리더십이 뛰어나다. 그러나 자신의 판단이 항상 옳다고 생각하여 다른 친구와 갈등을 겪기도 한다.

**성장 이야기:** 서로 다른 관점과 사람들의 사정을 이해한다.

[My Hero Academia Quirk Generator | Character Quirk AI](https://images.openai.com/static-rsc-4/PFhCkNWBB5Tngwc62avNAEbY-VXZiEhotBaB7w7VrjhTt3yBXu8EdCDGcMGj2hQy-tjapRJ1A-sJz010WBy3TTDUHpMW3gourTVswMOB2zlwGybozyrMH8KozIeOepq8W_jYNgf_qVpnjFhoTMz7oiKOURYZfXWwtSJdrtJDcJA?purpose=inline)

## **이준호**

영어 · 여행 가이드 지망

낯선 사람과도 쉽게 친해지며 새로운 경험을 좋아한다. 꾸준히 공부하는 일에는 어려움을 느낀다.

**성장 이야기:** 막연했던 꿈을 구체적인 진로 목표로 발전시킨다.

[\[IL\] Shiori Shinomiya - Sakura Quest | Tensor.Art | Tensor.Art](https://images.openai.com/static-rsc-4/0GLtngcz7WHZdlkHlH5_rtnLlwo5-VgLP73ohibwLMAqjR_lnYCDP0g1PVqjat3mq8yjUPAz-cSOo5HcXRw2y9a8ap0Uq6phpWbKh_iqfy6NSmuOZN9vmnsKiPTKQzAjDNRnPU_4sQw2W3tLreYPWupMqkoHPqSGZCf87hAf6wY?purpose=inline)

## **최하린**

실과 · 제과제빵사 지망

다정하고 손재주가 뛰어나다. 다른 사람의 기대를 충족하려다 자신의 의견을 표현하지 못할 때가 있다.

**성장 이야기:** 자신이 진정으로 원하는 일을 선택할 용기를 얻는다.

## **17.2. 성인 NPC**

| 이름  | 역할         | 성격             |
| --- | ---------- | -------------- |
| 박지현 | 프로젝트 담당 교사 | 차분하고 현실적       |
| 김현수 | 진로 상담사     | 가능성을 찾아 주고 격려함 |
| 오미정 | 사서         | 꼼꼼하고 조용함       |
| 한태식 | 카페 사장      | 유쾌하지만 책임감 중시   |
| 서은주 | 베이커리 사장    | 따뜻하고 성실함       |
| 이재민 | 디지털 공방 운영자 | 무뚝뚝하지만 친절한 교육자 |
| 장수빈 | 동물 보호소 담당자 | 다정하고 생명을 존중함   |

# **18. NPC 관계 시스템**

친밀도 범위는 0\~100이다.

| 친밀도     | 관계     | 해금 내용        |
| ------- | ------ | ------------ |
| 0\~19   | 낯선 사이  | 기본 인사        |
| 20\~39  | 아는 사이  | 일상 대화        |
| 40\~59  | 친구     | 개인 스토리 1     |
| 60\~79  | 가까운 친구 | 개인 스토리 2     |
| 80\~100 | 소중한 친구 | 최종 스토리 및 후일담 |

친밀도는 대화, 선물, 함께 활동하기, 약속 이행, 이벤트 선택 등에 따라 변화한다.

친구마다 선호하는 장소와 선물이 다르며 계절, 연차, 능력치, 진행한 사건에 따라 대사가 달라진다.

## **18.1. 라이벌 관계**

시우와 같이 경쟁심이 강한 NPC는 플레이어의 능력치에 따라 경쟁심을 보이기도 한다.

> “이번에는 네가 더 잘했더라. 다음에는 나도 질 생각이 없어.”

경쟁 관계는 친밀도와 별도로 관리한다.

친구이면서 동시에 라이벌이 될 수도 있다.

## **18.2. 개인 스토리**

| NPC | 첫 번째 이야기  | 두 번째 이야기   | 마지막 이야기     |
| --- | --------- | ---------- | ----------- |
| 시우  | 첫 실패      | 라이벌과의 협력   | 함께 완성한 설계도  |
| 서연  | 비밀스러운 원고  | 공모전 도전     | 첫 번째 독자     |
| 도윤  | 고장 난 발명품  | 포기하고 싶은 순간 | 다시 움직이는 발명품 |
| 유나  | 친구들의 갈등   | 서로 다른 주장   | 모두를 위한 결정   |
| 준호  | 막연한 꿈     | 외국인 친구     | 새로운 여행 계획   |
| 하린  | 다른 사람의 기대 | 나만의 레시피    | 꿈을 향한 첫걸음   |

총 18개 이상의 주요 개인 스토리를 구현한다.

# **19. 돌발 이벤트 시스템**

일정 수행 중, 외출 중, 월간 일정 종료 시 특정 사건이 발생할 수 있다.

### **이벤트 조건**

- 특정 월 및 계절
- 학업 능력치
- 생활 능력치
- 기력 및 스트레스
- NPC 친밀도
- 과거 이벤트의 선택 결과
- 무작위 발생

## **19.1. 일반 돌발 이벤트 30종**

| 번호 | 이벤트명       | 내용                       |
| -- | ---------- | ------------------------ |
| 1  | 잘못 받은 거스름돈 | 상점의 계산 실수를 발견한다.         |
| 2  | 길을 잃은 관광객  | 영어로 길을 안내한다.             |
| 3  | 도서관의 분실물   | 분실물의 주인을 찾는다.            |
| 4  | 시들어 가는 화분  | 식물의 상태를 조사한다.            |
| 5  | 잘못된 안내문    | 안내문의 오류를 수정한다.           |
| 6  | 오래된 사진     | 도시의 과거 모습을 조사한다.         |
| 7  | 고장 난 장난감   | 장난감을 고치는 일을 돕는다.         |
| 8  | 갑작스러운 소나기  | 우산이 없는 친구를 만난다.          |
| 9  | 친구의 생일     | 선물을 준비할 기회가 생긴다.         |
| 10 | 작은 공모전     | 글쓰기 또는 그림 대회에 도전한다.      |
| 11 | 특별 장학생     | 종합 교과 문제에 도전한다.          |
| 12 | 동아리의 부탁    | 부족한 일손을 돕는다.             |
| 13 | 시험 전날      | 친구와 함께 공부한다.             |
| 14 | 예상하지 못한 칭찬 | 활동 담당자가 주인공을 칭찬한다.       |
| 15 | 진로 고민      | 친구가 자신의 고민을 이야기한다.       |
| 16 | 길고양이       | 공원에서 길고양이를 발견한다.         |
| 17 | 새로운 메뉴     | 베이커리에서 새로운 제품을 제작한다.     |
| 18 | 빈 책장       | 도서관의 도서를 정리한다.           |
| 19 | 마을 청소      | 주민들과 봉사 활동에 참여한다.        |
| 20 | 운동 기록      | 자신의 운동 기록에 도전한다.         |
| 21 | 환경 캠페인     | 분리배출 및 환경 보호 문제를 해결한다.   |
| 22 | 오래된 지도     | 지도를 활용하여 장소를 찾는다.        |
| 23 | 친구의 오해     | 대화를 통해 작은 갈등을 해결한다.      |
| 24 | 첫눈         | 친구와 겨울의 추억을 만든다.         |
| 25 | 뜻밖의 초대     | NPC가 함께 외출하자고 제안한다.      |
| 26 | 고장 난 컴퓨터   | 디지털 공방의 간단한 문제를 해결한다.    |
| 27 | 작은 바자회     | 상품의 가격과 수입을 계산한다.        |
| 28 | 미래의 직업     | 새로운 직업에 관한 강연을 듣는다.      |
| 29 | 잠시 쉬어 가기   | 무리한 일정을 돌아본다.            |
| 30 | 감사 편지      | 과거에 도움을 준 NPC에게 편지를 받는다. |

## **19.2. 선택형 이벤트 예시**

[【恋愛短編小説】テスト前の五分間｜erina-ceus](https://images.openai.com/static-rsc-4/s6RawdM97UeF3GLxSByI3Q6t6OQhpQrQcEl_10m2cKzae4LQOAtKf99TR6NOmSr3yOnjQ9gacj7uS9NTK68cdbz11OFcy1qL05l7YxHheN1E94x6PSBReCV7uSDrfO7IimFmJgH6QvHa3HVBwNFE8k6vOCBxraYochsRULnJep4?purpose=inline)

2년 차 · 윤시우 개인 스토리

**윤시우**

“이상하지. 분명히 열심히 공부했는데…….”

“틀린 문제를 볼 때마다 내가 얼마나 부족한지 알 것 같아. 너는 이런 상황에서 어떻게 해?”

① 틀린 문제를 함께 살펴본다.

② 잠시 쉬어 가자고 이야기한다.

③ 자신의 실패 경험을 이야기한다.

첫 번째 선택에서는 수학 문제 3개를 함께 해결하는 이벤트가 진행되며, 다른 선택지는 서로 다른 후속 대화로 연결된다.

모든 사건에 유일한 정답 선택지를 정하지 않고 다양한 방식의 관계 형성을 허용한다.

# **20. 메인 스토리 — 우리들의 미래 박람회**

[Brilliant Global Competitions](https://images.openai.com/static-rsc-4/vcXa9v_1s3tCDVUZzHZeY8rULmuadKpuZNhAJPlbpU-zH4XsYQtT_jpHX2t8vwHNS2Myd-KOCrl7B7UUeMcFS089fu0oxzOfW9LGwZoQJcuMJKl7E9EsIjqmDLMjBJPoDBd9qRxkvsqRyF0w26CblhAgH53cwZQ6v5exIgACTLA?purpose=inline)

[Steam의 아카데미 스토리3 (Pocket Academy 3)](https://images.openai.com/static-rsc-4/47sliCurCWsIH2o2-OD9rvjK_qmLVZf6fMudqgBs1cJ5fZcIdrX0HvLSbK2DijGq_QhE60Vx3ePiw42dqpy5RbkH9C2CDb5zaAjHzSdAmgtr_P-GDYL0eLnpBb7SAz3XlTfGPaPkp9a2cam2ktiZxQufBBKMNGBzz1ntltDQVbc?purpose=inline)

[The Quantium School | Best International School in Hyderabad & Mokila](https://images.openai.com/static-rsc-4/nBYw7YT-CY2q9e6Bi4ieCT0OUYfEBXSDr4sWluutCsV_TbRJI1mkkGmarlFGQ11wV7ZqP9ON7jcpNwq6-PkZQabB5uK0Sy9JGgTj_1VNAZulJI6J149DnGtVljsjmG4R1CFVPTU-hgB-6LTF6XfggiVpxv9k6xs0ALvxha_9rcs?purpose=inline)

16

새봄시에서는 3년마다 청소년들의 꿈과 학습 성과를 소개하는 미래 박람회가 열린다.

주인공과 여섯 친구는 하나의 팀을 구성하여 **우리가 살고 싶은 미래 도시**라는 주제로 참가한다.

## **20.1. 전체 진행**

| 시기       | 이벤트           |
| -------- | ------------- |
| 1년 차 4월  | 새로운 친구들       |
| 1년 차 7월  | 미래 박람회 참가 제안  |
| 1년 차 11월 | 프로젝트 주제 결정    |
| 2년 차 3월  | 팀원들의 서로 다른 의견 |
| 2년 차 6월  | 첫 번째 결과물 제작   |
| 2년 차 10월 | 예상치 못한 실패     |
| 3년 차 3월  | 다시 시작         |
| 3년 차 7월  | 마지막 준비        |
| 3년 차 11월 | 미래 박람회 개최     |
| 3년 차 12월 | 졸업 및 마지막 인사   |

## **20.2. 전 과목 연계**

| 교과 | 프로젝트 역할           |
| -- | ----------------- |
| 국어 | 도시 소개문 및 발표 자료    |
| 수학 | 도시 모형의 크기 및 예산 계산 |
| 사회 | 공공시설, 도시 역사, 공동체  |
| 과학 | 환경 보호 및 에너지       |
| 영어 | 외국인 방문객 안내        |
| 실과 | 모형 제작 및 생활 기술     |

최종 박람회에서는 교과별 2문제, 총 12문제를 해결한다.

결과에 따라 박람회 후일담이 달라지지만 직업 엔딩 자체는 정상적으로 진행한다.

# **21. 계절 및 특별 행사**

[The Villainess Quits (2025) - Ocean of Games](https://images.openai.com/static-rsc-4/drQbyP6IQcNx2v7iYf0p_o6BGmvtPFW-NBaQbfGCkxM2PBOxShctJ67baTVGXzwYoqKXRN-x25k0qyhIZM0Mn3D3GqqB9Nm7acA3mYdngjiVkbLcTxkiITto3rQFfqHDfeDFnoCXVfWbNWg75cDD9d8d_K-dMqAre933Qw1mN1o?purpose=inline)

**봄**

꽃놀이, 체육대회, 새로운 만남

[Top 5 Classic Summer Themed Game Events You Wish You Could Play Again - Gameflip](https://images.openai.com/static-rsc-4/IiMm3a4l2ImKuagovSCPBdDjg1zTJBqYvzZQDlzbr1lofhgCACm906YOxGMa0o585adHJCBA1I0fDjH-9ke8QoWyJlWP7-gA0R-3n4kL8oTBlXJNUgHloOZvTKm0WBAcQV0unbsIThBpI6M4RD9pbvR01YPA8VT7oiPvkwsodC4?purpose=inline)

**여름**

여름 축제, 과학 체험, 여행

[名門ポケット学院3 | My Nintendo Store（マイニンテンドーストア）](https://images.openai.com/static-rsc-4/7g3TluPVXYzqgZgcz-ptuzeiZQ9AoU5GQYAiaKmBoq2qMrO3JqdhXKAP9WKdG3deLV1ll13joDICov7oB5yiTNsCwl-sxAhGHVgAin3U8RmAKT13KfRg1KPGSyefH7z3EFOrq9vZmY3oBhkFfAsZaZc5JMs1uWlb-wYoW2yYo_w?purpose=inline)

**가을**

문화제, 독서 행사, 진로 체험

[Haunted Chocolatier Release Date (Expected) - Story, | GameWatcher](https://images.openai.com/static-rsc-4/T1EgwxvpeGQRXjUmqPs6ZmMLwsGotY8EzBXDvPPsq9aoMD2vIFWgw9lZKH-OWf-PSqy5g4TE7iQg9Dqe0FYjyzRsC9u0uTTtYOtYdhRMWteB8iCrwhtsSOb79lJ_nTQC6ezQPncKxKu-R3_s4ih6F3EXsL4N-JLuiSxmxDMKPeU?purpose=inline)

**겨울**

연말 행사, 선물 교환, 종합 평가

## **21.1. 교과별 대회**

| 대회          | 관련 교과 |
| ----------- | ----- |
| 독서·문학 퀴즈 대회 | 국어    |
| 수학 경시대회     | 수학    |
| 역사문화 퀴즈 대회  | 사회    |
| 과학 탐구대회     | 과학    |
| 영어 퀴즈 대회    | 영어    |
| 생활기술 경진대회   | 실과    |

각 대회에서는 문제 5개를 출제하며 정답 수에 따라 수상 결과와 장학금이 결정된다.

획득한 상장과 트로피는 캐릭터의 방에 전시한다.

# **22. 전 과목 종합 복습 시스템**

## **22.1. 정기 종합 평가**

게임 내 6개월마다 모든 교과가 포함된 종합 평가가 진행된다.

| 과목     | 문항 수   |
| ------ | ------ |
| 국어     | 2      |
| 수학     | 2      |
| 사회     | 2      |
| 과학     | 2      |
| 영어     | 2      |
| 실과     | 2      |
| **합계** | **12** |

3년 동안 총 6회 실시한다.

종합 평가는 별도의 주간 일정 슬롯을 소비하지 않는다.

| 정답 수    | 판정    | 보상            |
| ------- | ----- | ------------- |
| 12개     | 최우수   | 100G, 자신감 +10 |
| 10\~11개 | 우수    | 70G, 자신감 +7   |
| 8\~9개   | 양호    | 40G, 자신감 +5   |
| 6\~7개   | 보통    | 20G           |
| 0\~5개   | 복습 필요 | 오답 복습 안내      |

## **22.2. 복습 진척도**

## **전 과목 복습 현황**

**국어**

24/20문제



**수학**

32/20문제



**사회**

16/20문제



**과학**

28/20문제



**영어**

12/20문제



**실과**

18/20문제



전 과목 복습 목표: 6개 교과 중 3개 달성

각 과목의 서로 다른 문제를 최소 20개 풀면 복습 목표를 달성한 것으로 처리한다.

모든 과목의 목표를 달성하면 특별 졸업 연출을 해금한다.

종합 평가만으로는 과목별 20문항을 채우지 못하므로 부족한 교과를 안내하고, 보충 복습 활동을 유도한다.

# **23. 직업 엔딩 시스템**

게임 종료 후에는 학업 능력치, 생활 능력치, 활동 경험 및 희망 직업을 종합하여 최종 직업을 결정한다.

## **23.1. 직업 엔딩 40종**

| 번호 | 직업        | 주요 학업 능력     | 주요 생활 능력 |
| -- | --------- | ------------ | -------- |
| 1  | 의사        | 과학, 수학       | 집중력, 책임감 |
| 2  | 간호사       | 과학, 국어       | 책임감, 사교성 |
| 3  | 약사        | 과학, 수학       | 집중력, 책임감 |
| 4  | 수의사       | 과학, 실과       | 책임감      |
| 5  | 과학 연구원    | 과학, 수학       | 집중력, 창의성 |
| 6  | 환경 연구원    | 과학, 사회       | 책임감      |
| 7  | 건축가       | 수학, 실과       | 창의성      |
| 8  | 소프트웨어 개발자 | 수학, 실과, 영어   | 집중력, 창의성 |
| 9  | 로봇공학자     | 수학, 과학, 실과   | 창의성      |
| 10 | 기계 기술자    | 수학, 실과       | 책임감      |
| 11 | 회계사       | 수학, 국어       | 집중력, 책임감 |
| 12 | 은행원       | 수학, 사회       | 사교성      |
| 13 | 초등학교 교사   | 전 과목         | 책임감, 사교성 |
| 14 | 교수        | 전 과목 및 주력 교과 | 집중력      |
| 15 | 작가        | 국어           | 창의성, 집중력 |
| 16 | 기자        | 국어, 사회       | 사교성, 자신감 |
| 17 | 사서        | 국어, 사회       | 집중력, 책임감 |
| 18 | 변호사       | 국어, 사회       | 집중력, 자신감 |
| 19 | 공무원       | 사회, 국어       | 책임감      |
| 20 | 외교관       | 사회, 영어, 국어   | 사교성, 자신감 |
| 21 | 역사학자      | 사회, 국어       | 집중력      |
| 22 | 박물관 학예사   | 사회, 국어, 과학   | 책임감, 창의성 |
| 23 | 통역사       | 영어, 국어       | 집중력, 사교성 |
| 24 | 여행 가이드    | 영어, 사회       | 사교성, 체력  |
| 25 | 항공 승무원    | 영어, 국어       | 사교성, 체력  |
| 26 | 경찰관       | 사회, 국어       | 체력, 책임감  |
| 27 | 소방관       | 과학, 실과       | 체력, 책임감  |
| 28 | 운동선수      | 과학, 실과       | 체력, 자신감  |
| 29 | 요리사       | 실과, 과학       | 창의성, 책임감 |
| 30 | 제과제빵사     | 실과, 수학       | 창의성, 집중력 |
| 31 | 바리스타      | 실과, 수학       | 사교성      |
| 32 | 농업인       | 실과, 과학       | 체력, 책임감  |
| 33 | 플로리스트     | 실과, 과학       | 창의성      |
| 34 | 패션 디자이너   | 실과, 수학       | 창의성      |
| 35 | 일러스트레이터   | 국어, 실과       | 창의성      |
| 36 | 음악가       | 국어, 실과       | 창의성, 자신감 |
| 37 | 게임 개발자    | 수학, 영어, 실과   | 창의성, 집중력 |
| 38 | 자영업자      | 수학, 실과       | 사교성, 책임감 |
| 39 | 회사원       | 기초 학업 능력     | 책임감, 사교성 |
| 40 | 미취업(백수)   | 직업 조건 미충족    | 없음       |

## **23.2. 직업별 상세 조건 예시**

| 직업    | 학업 조건                  | 생활 조건            | 활동 조건    |
| ----- | ---------------------- | ---------------- | -------- |
| 의사    | 과학 320, 수학 220         | 집중력 120, 책임감 100 | 과학 활동 3회 |
| 건축가   | 수학 300, 실과 180         | 창의성 110          | 제작 3회    |
| 개발자   | 수학 250, 실과 200, 영어 100 | 집중력 110          | 코딩 4회    |
| 작가    | 국어 300                 | 창의성 120          | 독서·문학 5회 |
| 외교관   | 영어 280, 사회 220, 국어 120 | 사교성 120          | 국제교류 3회  |
| 교사    | 전 과목 130               | 책임감 110, 사교성 100 | 봉사 3회    |
| 제과제빵사 | 실과 220, 수학 100         | 창의성 100          | 베이커리 5회  |
| 운동선수  | 과학 80, 실과 80           | 체력 200, 자신감 100  | 운동 12회   |
| 바리스타  | 실과 100, 수학 80          | 사교성 80           | 카페 5회    |
| 회사원   | 전 과목 40                | 책임감 60           | 아르바이트 3회 |

수치는 초기 밸런싱 기준이며, 실제 자격 취득 조건을 의미하지 않는다.

나머지 직업의 상세 조건은 개발자가 개별 직업의 특성에 맞추어 설정한다.

## **23.3. 엔딩 판정**

1. 희망 직업이 있고 모든 조건을 충족했다면 해당 직업을 우선 선정한다.
2. 조건을 충족하지 못했다면 전체 직업 중 충족한 직업을 찾는다.
3. 여러 직업의 조건을 충족했다면 능력치 및 활동 경험에 따른 적합도를 비교한다.
4. 모든 직업의 최소 조건을 충족하지 못했다면 미취업 엔딩을 출력한다.

직업은 무작위 확률로 결정하지 않는다.

## **23.4. 직업 엔딩 연출**

[Screenshot of Gokko Vol. 01: Doctor (FM Towns, 1993) - MobyGames](https://images.openai.com/static-rsc-4/FlD2lmPryOevI4oTdSvh1tazUiml1S6k9QkkvvMz5ina4tYiVrKFo9LC8sjSia9jmpuAgGUKszF50NVvat7CPfaRa4MbXF6bp_wYnhEPSwZx2EvED5JUrE4p_78iQce9rtbL2DD2jAd7TpxAP1v2vKV0gNkknLbeVPqNr6TzxbE?purpose=inline)

**의사 엔딩**

[LLMs for Level Design: Procedural Generation Prompts - VibeGames Blog | VibeGames.Ninja](https://images.openai.com/static-rsc-4/60-v6eGhjMxeiSwrxMIPv4B8A_sNUVeN2l9WENtRQNbuU48A2xyDqw3vn1JUjR4PTh28JerwoqHSjRlxCISSrH2gjI4MLMCuDXONfrYhUhF4mt3SikTERppYnn6jUpUOU-0SbYzQUH4We2_tAsKGbG4zUgCFWbwwiTP6nSAHBKc?purpose=inline)

**게임 개발자 엔딩**

[Partizip II в немецком языке: ключ к грамматике и живой речи - Skyeng](https://images.openai.com/static-rsc-4/vgcEUnCn-wVAsYAnRTftTfwzu7A27TgjGyWVm22a297Muz0bNNRRp3MWIfvNU3FtPqok_uZyTSJLhkkLP7HADZKKTLvJqGrh_HpGMTCfZ70AZ1h7CE5wGW2ZUwvV17TWwYrt8-YamX3n7ZLA_Pgi766dS-xFfNtf7ba9v6zZ_1w?purpose=inline)

**교사 엔딩**

[How to Manage a Small Bakery: 14 Essential Tips for Success and Growth](https://images.openai.com/static-rsc-4/rglECbtZ-v-e4oR6w70gzfuXIsBH8wA6tan1AxIWu_Zk-iSPuP2o68Rz1ixtrQZMWs4LaSxobxczrxxT_a8foxjO7gPy_8NlLJBmAu-T65dWRs22ZUAz9wQ3LLeyi7SzliTA2ysRIHC7zfisz7LsA3dh7t7Q05bDeCVOdxS9zu4?purpose=inline)

**제과제빵사 엔딩**

직업별 엔딩에는 다음 내용을 포함한다.

- 성인이 된 커스터마이징 캐릭터
- 직업 전용 의상
- 직업 전용 배경
- 직업에 맞는 고유 엔딩 대사
- 성장 결과
- NPC 후일담

미취업 엔딩에서는 아직 직업을 구하지 못한 상태와 새로운 준비의 필요성을 보여 준다. 학생을 조롱하거나 비참한 미래를 단정하지 않는다.

# **24. NPC 후일담 및 특별 엔딩**

친밀도 80 이상이며 개인 스토리를 완료한 NPC의 특별 후일담이 직업 엔딩 이후 등장한다.

| NPC | 후일담                       |
| --- | ------------------------- |
| 시우  | 건축가가 되어 자신이 설계한 건물을 소개한다. |
| 서연  | 작가가 되어 출판 기념회에 주인공을 초대한다. |
| 도윤  | 연구원이 되어 새로운 기술을 소개한다.     |
| 유나  | 변호사가 되어 어려운 사람들을 돕는다.     |
| 준호  | 여행 가이드가 되어 오랜만에 고향을 방문한다. |
| 하린  | 자신의 베이커리를 열고 주인공을 초대한다.   |

모든 NPC의 개인 스토리를 완료하면 특별 동창회 엔딩을 해금한다.

[Эволюция внимания: когнитивный дизайн и управление фокусом в эпоху ИИ](https://images.openai.com/static-rsc-4/e2VdCCYxSWer_YackcHDdZWejgarohBNKpJdM9kfO7Sh-cYJGF8U_hMWD-W1ZmYgiGh4eKLSLpEnpuMZf0R-9m5gHSlAZ2tjkr6BkibbH4Q8Bq2z1Tnqtr-EgPtg-HY0VW2Yv_bHYYzybv5yxK7mpc3VXjnmfAgPPpad1l_GtaU?purpose=inline)

성인이 된 일곱 명의 친구가 다시 만나 어린 시절의 추억을 이야기하는 장면으로 게임을 마무리한다.

# **25. 진로 상담 시스템**

플레이어는 진로 체험센터에서 현재 직업 준비도를 확인할 수 있다.

[Anime Architect Portrait | Creative Character Design | AI Art Generator | Easy-Peasy.AI](https://images.openai.com/static-rsc-4/A8jrL6fwSFY7lMxzsccN5Qrz0QhBIjIUCCwlgr7nRUsHpOvxREniCRbt7TD9DTIoAuuKZPzYcArXLv4b_cNn1XGCLFe3dZ5DBdDrwjDD_2-fTcqjDB5_yfsxEdVNo7Qmx8HxhXyodkriXkJmIgt6l_VccygW8ooX9LLcSK7Zc6o?purpose=inline)

현재 희망 직업

# **건축가**

건물과 공간을 설계하는 직업

수학

186/300

실과

96/180

창의성

102/110

제작 활동

2/3

**상담사의 조언**

“창의성은 충분히 성장하고 있구나. 수학과 실과를 조금 더 공부하고 제작 활동에도 참여해 보렴.”

희망 직업의 주요 요구 조건, 현재 능력치, 부족한 조건, 추천 활동을 표시한다.

# **26. 성장 일지 및 엔딩 도감**

## **26.1. 성장 일지**

- 월별 능력치 변화
- 과목별 풀이 문항 수
- 과목별 정답률
- 단원별 학습 결과
- 오답 노트
- 친구 관계
- 활동 이력
- 추억 앨범
- 수상 기록
- 진로 준비도 및 희망 직업 변경 이력

## **26.2. 엔딩 도감**

타이틀 화면에서 획득한 직업 엔딩을 확인할 수 있다.

## **직업 엔딩 도감**

4 / 40

[Pixel Art Illustration Of A Male Doctor In Uniform With A Stethoscope Free Image and Photograph 199315627.](https://images.openai.com/static-rsc-4/BSlqo5Iy7PEd2fZrTq-2r17CT7S_n-QOuolTHfy765GkZzYA9Z-4iZ1XnvY6Tvg5lngnZ32XmT_uMz9j_IPN7tFPPlUPRBdi0Sp8k0AIfLZQ58GJpglhA9Q4La1QS0wpiwpoFlPKLT0KUqP0wjhcfKgHegUFig79vxAvfzUnS_E?purpose=inline)

의사

???

[Architect pixel art on white background. Vector illustration.](https://images.openai.com/static-rsc-4/DGysPUonGRECHJS1RXTc5Vw_WeI-6DotinhJ7StSZ35n6ozyYrHZ26QVn8d1Q13HdLL2Tgv85pRaVKl7wJ-guMwHhiN52MIhUMV_jQaQyvMlJT85t5NKly4ef_LNTjpiM-xwAz_rYihVYt8IoGBcUDQJMvjABCwkJ3bZUH3XEKFdBskobhwMsyHt45AX-NaF?purpose=inline)

건축가

[Master Chef Portrait Pack - 12 Unique Pixel Art Culinary Characters | Gourmet Kitchen Cook Designs - 64x64 RPG Fantasy by CaptainSkolot](https://images.openai.com/static-rsc-4/5VDxqmGETQwUXpg-ceY8eHULO2BhLFFsoxnq_Vr-nrX2i4S1KAfYlKObc-nb5yZ1Cpz4NZmMk7RER0L-Rc5wkmbX94XsTQsGjvpTWYNQ5x2m4f2EVPDKXOeQpsM0UD3J4Ta7K-W3db52oRCuCblXVETBzRsn9ryzhhajFZyuIdc?purpose=inline)

제과제빵사

???

[I love the look of PC98 games aka the Anime PC game machine | Page 10 | NeoGAF](https://images.openai.com/static-rsc-4/7qvFVYt-6U_3YNFlnpT3iOOh3hqlATk6U7fi6VSyBbvfVDAJFN18Q-ZVCMieQ4uUPznsqbnTQVpfoV09TnKRDhYtKnl7jczK_dB2vWD_hRWu259t8J64gfGgsiKReHaZ-p2zy2cypT-fCnV4cJW8wCSpR_NXB5wtKV2bHm2i4ms?purpose=inline)

교사

???

???

획득한 엔딩은 다른 플레이를 시작해도 유지한다.

# **27. 저장 및 교사용 기능**

## **27.1. 저장 시스템**

- 저장 슬롯 3개
- 자동 저장
- 수동 저장
- 이어하기
- 저장 파일 내보내기
- 저장 파일 불러오기
- 문제 풀이 도중 종료 시 이어하기
- 저장 버전 관리
- 엔딩 도감 영구 저장

## **27.2. 교사용 설정**

| 설정    | 내용               |
| ----- | ---------------- |
| 복습 범위 | 1학기, 2학기, 전 학년   |
| 출제 단원 | 교과별 단원 선택        |
| 게임 길이 | 12개월, 24개월, 36개월 |
| 문항 수  | 활동당 문제 수 조정      |
| 복습 목표 | 교과별 목표 문항 수      |
| 종합 평가 | 문항 수 및 출제 범위     |
| 연출 속도 | 기본 배속 설정         |
| 학습 기록 | CSV 및 JSON 내보내기  |

학습 기록과 게임 속 직업 결과는 구분하여 제공한다.

학생 개인정보를 외부 서버로 전송하지 않는 로컬 저장 방식을 기본으로 한다.

# **28. 플레이타임 및 학습량**

## **28.1. 예상 활동 구성**

## **36개월 · 총 144주**

공부

**72주**

50%

아르바이트

**30주**

21%

자기계발

**12주**

8%

휴식

**30주**

21%

## **28.2. 예상 문제 풀이량**

| 활동          | 문제 수           |
| ----------- | -------------- |
| 공부          | 216            |
| 아르바이트       | 60             |
| 자기계발        | 24             |
| 종합 평가       | 72             |
| 미래 박람회      | 12             |
| 선택 이벤트 및 대회 | 20\~40         |
| **합계**      | **404\~424문제** |

## **28.3. 게임 길이 모드**

| 모드     | 육성 기간 | 활동 슬롯 |
| ------ | ----- | ----- |
| 단축 모드  | 12개월  | 48주   |
| 학기말 모드 | 24개월  | 96주   |
| 전체 모드  | 36개월  | 144주  |

36개월 모드를 기본으로 개발한다.

단축 모드에서는 능력치 상승량, 직업 요구 조건, NPC 이벤트 및 메인 스토리 발생 시기를 조정한다.

약 400문제를 포함하는 전체 모드의 경우 실제 학생들의 문제 풀이 속도에 따라 4시간을 초과할 수 있으므로 플레이 테스트 후 조정한다.

# **29. 그래픽 에셋 제작**

## **29.1. 제작 도구**

- nb3-pixel-character-craft
- pixelcore

Claude가 플러그인의 설치 방법과 지원 기능을 확인하고 필요한 에셋을 자율적으로 제작한다.

## **29.2. 에셋 목록**

| 에셋           | 제작 목표   |
| ------------ | ------- |
| 타이틀 일러스트     | 1종      |
| 계절별 도시 지도    | 4종      |
| 집 내부 배경      | 1종      |
| 계절별 창밖 배경    | 4종      |
| 공부 장소        | 6종      |
| 아르바이트 장소     | 8종      |
| 자기계발 및 휴식 장소 | 8\~10종  |
| 주요 NPC       | 6명      |
| 성인 NPC       | 7명      |
| NPC 표정별 초상화  | 60\~70종 |
| 커스터마이징 파츠    | 60\~80종 |
| 캐릭터 애니메이션    | 15\~20종 |
| 아이템 아이콘      | 40\~60종 |
| 이벤트 일러스트     | 20\~30종 |
| 직업 엔딩 배경     | 20\~25종 |
| 직업별 의상       | 약 40종   |
| UI 에셋        | 30\~40종 |

## **29.3. 활동 공간 레이어 구조**

```plaintext
Activity Scene
├── Background
├── Floor
├── Back Furniture
├── Character
├── Front Furniture
├── Animated Props
├── VFX
└── UI
```

캐릭터와 오브젝트의 깊이 정렬을 적용해 책상 뒤에서 공부하거나 가구 사이를 이동하는 모습을 자연스럽게 구현한다.

## **29.4. 필수 애니메이션**

- Idle
- Walking
- Sitting
- Studying
- Reading
- Writing
- Experimenting
- Typing
- Cooking
- Cleaning
- Serving
- Exercising
- Painting
- Sleeping
- Talking
- Happy
- Cheer
- Sad
- Tired
- Thinking

# **30. UI 및 디자인 방향**

- 1920×1080 기준 해상도
- 16:9 화면 구성
- 정교하고 통일성 있는 픽셀 UI
- 메인 화면에서는 캐릭터와 방을 크게 표시
- 활동 화면은 아이소메트릭 픽셀 뷰
- 대화 화면에서는 NPC의 표정별 초상화 사용
- 한국어 가독성이 높은 폰트 사용
- 수치 상승 및 하락 애니메이션
- 계절에 따른 색감과 배경 변화
- 적절한 화면 전환 효과
- 반복 연출 배속 및 건너뛰기

일반적인 교육용 웹사이트나 관리 대시보드처럼 보이지 않도록 제작하며, 독자적인 상용 인디 육성 게임에 가까운 시각적 완성도를 지향한다.

# **31. 사운드 제작**

| 구분      | 음악 방향           |
| ------- | --------------- |
| 타이틀     | 따뜻하고 감성적인 피아노   |
| 메인 화면   | 편안한 일상 음악       |
| 봄       | 밝은 피아노와 기타      |
| 여름      | 청량하고 경쾌한 음악     |
| 가을      | 차분하고 서정적인 음악    |
| 겨울      | 잔잔한 피아노         |
| 공부      | 집중을 방해하지 않는 음악  |
| 아르바이트   | 밝고 리듬감 있는 음악    |
| NPC 이벤트 | 따뜻한 일상 음악       |
| 갈등 이벤트  | 차분하고 쓸쓸한 음악     |
| 축제      | 활기찬 음악          |
| 엔딩      | 성장과 추억을 표현하는 음악 |

효과음은 버튼 클릭, 정답, 오답, 성공, 실패, 능력치 변화, 친밀도 상승, 돈 획득, 이벤트 발생 등에 적용한다.

BGM과 효과음의 음량을 개별적으로 조절할 수 있어야 한다.

# **32. 기술적 프로젝트 구조**

```plaintext
src/
├── components/
│   ├── ui/
│   ├── character/
│   ├── schedule/
│   ├── quiz/
│   ├── dialogue/
│   └── animation/
├── scenes/
│   ├── TitleScene/
│   ├── CharacterCreation/
│   ├── HomeScene/
│   ├── ScheduleScene/
│   ├── ActivityScene/
│   ├── TownScene/
│   ├── ShopScene/
│   ├── CareerScene/
│   └── EndingScene/
├── systems/
│   ├── CalendarSystem.ts
│   ├── ScheduleSystem.ts
│   ├── ActivitySystem.ts
│   ├── StatSystem.ts
│   ├── QuizSystem.ts
│   ├── EconomySystem.ts
│   ├── RelationshipSystem.ts
│   ├── EventSystem.ts
│   ├── CareerSystem.ts
│   └── SaveSystem.ts
├── data/
│   ├── questions/
│   │   ├── korean.json
│   │   ├── math.json
│   │   ├── social.json
│   │   ├── science.json
│   │   ├── english.json
│   │   └── practical.json
│   ├── activities.json
│   ├── characters.json
│   ├── dialogues.json
│   ├── events.json
│   ├── careers.json
│   ├── items.json
│   └── balance.json
├── store/
├── types/
└── utils/

public/
├── assets/
│   ├── backgrounds/
│   ├── isometric/
│   ├── characters/
│   ├── portraits/
│   ├── costumes/
│   ├── animations/
│   ├── items/
│   ├── endings/
│   ├── ui/
│   └── audio/
└── fonts/
```

문제, 스탯, NPC 대사, 직업 조건, 돌발 이벤트 및 활동 보상은 별도의 데이터 파일에서 관리한다.

# **33. 개발 단계**

| Phase | 구현 목표                |
| ----- | -------------------- |
| 01    | 프로젝트 기반 및 공통 UI      |
| 02    | 달력 및 월별 4주 스케줄       |
| 03    | 활동 실행 및 결과 판정        |
| 04    | 능력치, 기력, 스트레스        |
| 05    | 교과별 문제 풀이 및 오답 시스템   |
| 06    | 경제, 아르바이트, 휴식        |
| 07    | 직업 판정 및 엔딩           |
| 08    | 캐릭터 커스터마이징과 애니메이션    |
| 09    | 픽셀 에셋 및 아이소메트릭 활동 공간 |
| 10    | 마을, 상점, 인벤토리, 방 꾸미기  |
| 11    | NPC 친밀도와 개인 스토리      |
| 12    | 돌발 이벤트 및 미래 박람회      |
| 13    | 종합 평가, 성장 일지, 교사용 기능 |
| 14    | 직업 엔딩 그래픽 및 후일담      |
| 15    | 사운드, 밸런싱, 전체 검수 및 빌드 |

초기 단계에서 임시 그래픽을 사용하더라도 전체 36개월을 진행하여 직업 엔딩까지 도달할 수 있도록 핵심 시스템을 우선 완성한다.

이후 최종 그래픽과 콘텐츠를 적용한다.

# **34. 밸런싱 및 검수**

자동 육성 시뮬레이션을 이용하여 다양한 플레이 유형을 테스트한다.

| 플레이 유형    | 기대 결과                 |
| --------- | --------------------- |
| 공부만 반복    | 기력과 스트레스 관리에 어려움      |
| 아르바이트만 반복 | 소지금은 증가하지만 학업 능력 부족   |
| 휴식만 반복    | 학업 및 진로 준비 부족         |
| 한 과목 집중   | 특정 분야 전문 직업에 유리       |
| 전 과목 균형   | 교사, 교수 등 종합 능력 직업에 유리 |
| 체력 중심     | 운동선수 등 관련 직업에 유리      |
| 창의성 중심    | 예술 및 제작 관련 직업에 유리     |
| NPC 관계 중심 | 다양한 특별 후일담            |
| 목표 직업 중심  | 계획적인 육성을 통해 해당 직업 도달  |

정답률 30%, 60%, 90% 등의 다양한 조건에서 시뮬레이션을 수행한다.

## **최종 검수 사항**

- 캐릭터 생성 및 커스터마이징
- 전체 36개월과 144주 진행
- 월별 4주 스케줄 설정
- 아이소메트릭 활동 애니메이션
- 6개 교과 문제 풀이
- 성공 및 실패 판정
- 능력치 상승 및 하락
- 기력, 스트레스, 소지금 관리
- 전체 활동 및 아르바이트
- 도시 지도 및 장소 방문
- 상점, 인벤토리, 의상, 방 꾸미기
- NPC 관계 및 개인 스토리
- 돌발 이벤트 30종 이상
- 미래 박람회 메인 스토리
- 전 과목 종합 평가
- 실제 직업 엔딩 40종
- 성인 캐릭터 및 NPC 후일담
- 엔딩 도감
- 저장 및 이어하기
- 학습 결과 내보내기
- 배포용 빌드 정상 실행

# **35. 최종 제작 방침**

본 프로젝트의 프로토타입은 단순히 일부 시스템을 시험하기 위한 데모가 아니라, **캐릭터 생성부터 모든 육성 과정과 엔딩까지 실제로 플레이 가능한 기능 완성형 알파 버전**을 의미한다.

기획서에 명시되지 않은 NPC 대사, 세부 활동, 아이템, 이벤트 선택지, 직업 조건, 그래픽 디자인, 애니메이션 규격, 기술적 구현 방식 등은 Claude Opus 5.6이 전체 기획 방향에 맞추어 자율적으로 결정하고 구현한다.

단, 학업 능력치와 생활 능력치, 활동 비용, 직업 조건 등은 현재 밸런싱 전 초기 설계값이며, 플러그인의 실제 지원 범위 역시 개발 시 확인해야 한다.

최종적으로 학생들에게 제공하는 게임은 모든 기능이 작동하고, 실제 교과 복습을 경험하며, 자신이 만든 캐릭터의 성장과 미래에 애착을 가질 수 있는 완성도 높은 육성 시뮬레이션이어야 한다.