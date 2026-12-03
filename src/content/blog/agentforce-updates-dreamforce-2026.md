---
title: "Agentforce 최신 업데이트 정리, Dreamforce 2026과 Winter '27"
description: "Dreamforce 2026 발표와 Winter '27 릴리스에서 Agentforce 관련 내용만 골라 정리했다. 새 에이전트, Koa, 멀티 에이전트, 스킬, 에이전트를 만들고 검증하는 도구를 GA·베타·파일럿 상태와 함께 적었다."
pubDate: 2026-12-03T14:30:00+09:00
tags: [Salesforce, Agentforce]
---

세일즈포스 최신 업데이트를 공부하면서 Agentforce부터 정리해 보기로 했다. 읽은 자료는 세 가지다. 9월 말에 올라온 Dreamforce 2026 발표 정리 글, 8월 말에 나온 Winter '27 릴리스 발표, 그리고 Trailhead의 Winter '27 릴리스 하이라이트 모듈이다. Data 360(예전 이름 Data Cloud)도 같이 봤는데, 분량이 커져서 그건 다음 글로 미룬다.

## 읽기 전에 정한 기준

발표마다 GA, 베타, 파일럿 같은 표시가 붙어 있다. GA는 정식 출시, 베타는 써 볼 수는 있지만 아직 정식이 아닌 단계, 파일럿은 일부 고객만 쓰는 단계다. 기능 이름이 비슷비슷해서 이 표시를 빼고 정리하면 무엇이 지금 쓸 수 있는 건지 금방 헷갈린다. 그래서 아래에는 발표에 적힌 상태를 그대로 옮겼다.

한 가지 주의할 점이 있다. 상태는 모두 발표 시점 기준이다. Dreamforce 정리 글은 9월 28일, Winter '27 발표는 8월 31일에 나왔고, Winter '27 릴리스 자체는 10월 12일에 GA가 됐다. "11월 GA 예정"처럼 적힌 것들이 실제로 나왔는지는 릴리스 노트로 다시 확인해야 한다.

## Salesforce를 다른 도구 안에서 쓰기

Dreamforce 발표의 첫 항목은 AIforce라는 묶음이다. Claude든 Slack이든 Salesforce 화면이든 이미 일하고 있는 곳으로 Salesforce를 가져오고, 데이터와 앱, 워크플로, 권한은 기존 것을 그대로 쓴다는 개념이다.

- Claudeforce: Claude 안에서 쓰는 Salesforce. 베타.
- Slackforce: Slack 안에서 쓰는 Salesforce. 10월 GA.
- Agentforce Coworker: Salesforce 안에 들어간 자율형 AI 동료. CRM, Slack, 그 밖의 출처를 넘나들며 질문에 답하고 여러 단계짜리 작업을 실행한다. GA.

## 역할별로 준비된 에이전트

발표에서는 job-ready agents라고 부른다. 특정 역할에 맞는 스킬과 액션이 미리 들어 있고, 쓰면서 계속 가르칠 수 있는 에이전트다. 이름이 사람 이름처럼 붙어 있는 게 특이했다.

- Piper: 인바운드 잠재 고객을 응대하고 미팅을 잡는다.
- Fin: 여러 채널로 들어오는 서비스 문의를 해결한다.
- Hunter: 아웃바운드 영업 에이전트. 목표를 주면 회사의 영업 방식을 익히고, 영업 담당자가 일하는 곳에서 파이프라인을 만든다.
- Marshall: 공급망과 백오피스 업무용. 고정된 반복 단계를 만들어 실행한다. GA.

상태는 "대부분 GA, Hunter는 11월 GA"로 적혀 있다. 어느 에이전트가 그 "대부분"에 드는지는 하나하나 밝히지 않았다.

Marshall과 함께 소개된 Systems Integration Agent도 눈에 띄었다. 코드나 API, RPA 없이 핵심 시스템 안에서 정해진 대로 동작한다고 한다. Trailhead에서는 Integration Agent라는 이름으로, 레거시 시스템의 업무 흐름을 익혀서 맞춤 연동 없이도 에이전트를 연결해 준다고 설명한다.

## 오래 일하는 에이전트와 Koa

Long-horizon agents는 며칠, 몇 주, 길게는 몇 달 걸리는 목표를 맡는 에이전트다. 여러 단계의 계획을 세워 실행하고, 중간중간 사람이 승인하는 지점을 둔다. 발표 시점에는 파일럿이었고 11월 GA 예정이었다.

Koa는 세일즈포스가 처음 내놓은 CRM 추론 모델이다. NVIDIA Nemotron을 바탕으로 합성 시나리오로 학습했고, 세일즈포스 자체 인프라 안에서 돈다. 이것도 파일럿이고 GA는 Winter 2026으로 예정돼 있었다. 에이전트 플랫폼을 넘어 모델까지 직접 낸다는 점이 이번 발표에서 가장 의외였다.

## 에이전트끼리 일 나누기

멀티 에이전트 오케스트레이션은 앞에서 Superagent가 요청을 받고, 뒤에서 전문 에이전트들에게 일을 나눠 주는 구조다. 사용자는 창구 하나만 보면 된다.

Winter '27에는 Third-Party Agent Orchestration이 들어갔다. A2A 표준을 따르는 생태계로 Agentforce를 넓혀서, AWS나 Azure, Google에서 도는 다른 회사 에이전트를 지휘할 수 있다. 반대로 바깥 오케스트레이터 밑에서 하위 에이전트로 일할 수도 있다. 이 항목에는 상태 표시가 따로 없었다.

[RAG 개요 글](/posts/rag-overview/)에서 agentic RAG를 여러 도구를 오가는 리서치 어시스턴트에 맞는 구조로 정리했는데, 여기서는 오가는 대상이 도구가 아니라 에이전트 자체다.

## 스킬을 한 번 가르치면

AI Skills는 반복되는 일을 재사용할 수 있고 관리되는 지침으로 만든다. Coworker나 Skill Builder에서 만들고 Agentforce Studio에서 관리하며, 어느 에이전트든 그 스킬을 실행할 수 있다. 파일럿을 거쳐 10월 GA가 예정돼 있었다.

Winter '27의 Agent Skills and Plugins는 이걸 한 단계 넓힌다. 통합 레지스트리 하나에서 AI 스킬과 플러그인을 찾고, 관리하고, 배포한다. 대상이 Agentforce, Slack, Data 360뿐 아니라 Claude와 ChatGPT까지 들어가 있다. 첫 플러그인인 Salesforce Development plug-in은 Claude Code 마켓플레이스에 이미 올라와 있다고 한다.

## 만들고 검증하는 도구

에이전트를 만드는 쪽에서는 Agent Script가 핵심이다. 에이전트용 스크립트 언어로, 정해진 규칙과 에이전트의 추론을 섞어서 동작을 세밀하게 제어하게 해 준다. Agentforce Studio 안의 Agentforce Builder에서 쓴다. Builder에서 에이전트를 만드는 방법은 AI 도움을 받는 방법, 캔버스에 자연어로 적는 방법, Agent Script로 쓰는 방법 세 가지다. Agentforce를 사면 추가 비용 없이 포함돼 있고, 제품 페이지에 따로 상태 표시는 없었다.

만든 에이전트를 시험하고 지켜보는 도구는 생각보다 훨씬 많았다. Dreamforce 발표 21개 항목 가운데 7개가 이쪽이다.

| 도구 | 하는 일 | 상태 |
|---|---|---|
| Agent Optimizer | 실제 같은 대화를 돌려 에이전트를 자동으로 시험하고, 운영 중 반복되는 실패 패턴을 찾는다 | 10월 GA |
| A/B Experimentation | 트래픽을 여러 버전에 나눠 실험하고 결과를 비교한다 | 10월 베타 |
| Custom Scorers | 운영 중인 세션을 내가 정한 평가 로직으로 채점한다 | API GA, UI 베타 |
| Voice and Conversation Testing | 텍스트와 음성의 여러 턴 대화를 가상 고객 페르소나로 평가한다 | 베타 |
| Agent Health Monitoring | 운영 중인 에이전트에 상시 지표와 알림을 건다. 기본 지표만 16개가 넘는다 | GA |
| Voice Observability | 음성 세션에서 인식이 불확실한 단어, 잡음, 지연을 잡아낸다 | GA |
| Prompt Builder | 조건 분기, 참조 확인, 프롬프트 일괄 테스트가 추가됐다 | 참조 확인 GA, 나머지 베타 |

보안 쪽에서는 Winter '27의 Security Center가 외부 MCP 서버를 등록할 때 자동으로 검사해서 Low, Medium, High 위험 점수를 매긴다.

## 음성과 현장

- Agentforce Voice에 언어 6개가 추가됐다. GA.
- Field Voice는 Salesforce 모바일 앱에서 손을 쓰지 않고 계정, 케이스, 영업 기회 요약을 듣고 메모를 받아 적게 해 준다. 모바일 앱은 GA, 다른 앱은 2027년 초 예정.
- 직원용 에이전트의 음성 기능은 모바일에서 시작해 Lightning Desktop의 Agentforce Chat Client로 넓어진다. 파일럿.
- Winter '27의 Autonomous Scheduling with Agentforce Voice는 고객이 전화로 24시간 예약을 잡게 해 준다. 실시간으로 가능한 시간을 확인하고 담당 지역에 맞는 기술자를 찾는다.
- Agentforce Contact Center는 30개 넘는 나라로 확대됐다.

그 밖에 기존 Einstein Bot을 Agentforce Service Agent로 바꿔 주는 업그레이드 기능도 Agentforce Labs에 생겼다. 변환을 검토하는 동안 원래 봇은 그대로 돌아간다.

## 읽고 나서

두 가지가 남았다.

하나는 정해진 로직과 LLM의 추론을 섞으려는 방향이다. Agent Script가 규칙과 추론을 섞고, Systems Integration Agent와 Marshall은 정해진 단계를 그대로 실행하는 쪽을 강조한다. RAG를 공부할 때 2-step RAG는 통제가 쉽고 agentic RAG는 유연하다는 비교를 봤는데, 세일즈포스는 그 둘을 한 플랫폼 안에서 골라 쓰게 하려는 것처럼 보였다.

다른 하나는 검증 도구의 비중이다. 내 문서 Q&A 챗봇을 만들 때도 답이 제대로 나오는지 보려고 확인용 질문 목록을 따로 만들어 뒀다. 에이전트가 여러 개로 늘고 몇 달씩 일하게 되면 그런 확인을 사람이 매번 할 수가 없으니, 테스트와 모니터링이 제품의 큰 부분이 된 것도 이해가 된다.

다음 글에서는 Data 360 쪽 업데이트를 정리할 생각이다. 에이전트가 무엇을 근거로 일하느냐는 결국 데이터 문제라서, Winter '27 자료에서 눈에 띈 Agent Memory와 Salesforce Catalog를 중심으로 보려고 한다.

## 참고

- [21 Things We Announced at Dreamforce 2026](https://www.salesforce.com/blog/dreamforce-2026-announcements/)
- [Top Innovations in the Winter '27 Release](https://www.salesforce.com/news/stories/winter-2027-product-release-announcement/)
- [Trailhead: Winter '27 Release Highlights](https://trailhead.salesforce.com/content/learn/modules/winter-27-release-highlights/)
- [Agent Script](https://www.salesforce.com/agentforce/script/)
