---
title: "Agentforce 신규 빌더와 레거시 빌더, 무엇이 달라졌나"
description: "Setup 안의 레거시 빌더와 Agent Script 기반의 새 Agentforce Builder를 추론 방식, 만드는 방법, 모델 선택, 테스트, 메타데이터, 마이그레이션으로 나눠 비교했다. 레거시 에이전트가 앞으로 어떻게 되는지도 날짜와 함께 정리했다."
pubDate: 2026-12-14T16:30:00+09:00
tags: [Salesforce, Agentforce, Agent Script]
---

[지난 글](/posts/agentforce-updates-dreamforce-2026/)에서 Agent Script를 Agentforce Builder에서 쓰는 언어라고 한 줄로 넘어갔다. 그런데 자료를 더 읽어 보니 Agentforce Builder가 두 개다. Setup 안에 있던 원래 빌더와, Agentforce Studio 안에 새로 생긴 빌더다. 이름이 같아서 세일즈포스 자료도 둘을 legacy builder와 new builder로 나눠 부른다. 이 글에서도 레거시 빌더와 새 빌더로 쓴다.

읽은 자료는 이렇다. 세일즈포스의 마이그레이션 안내 페이지와 7월에 올라온 Agent Script 업그레이드 블로그, Trailhead의 새 빌더 소개 모듈과 Agent Script 기초 모듈, 레거시 빌더 기준으로 쓰인 추론 가이드, 공식 샘플 저장소 agent-script-recipes, Salesforce CLI의 agent 플러그인 문서다. 옮길 때 겪는 문제는 파트너사 글 하나와 커뮤니티 공지를 참고했다.

## 먼저 결론

- 가장 큰 차이는 화면이 아니라 추론 방식이다. 레거시 빌더는 에이전트의 동작을 전부 LLM이 해석한다. 새 빌더는 Agent Script로 적은 규칙을 먼저 실행하고, LLM에는 남은 부분만 넘긴다.
- 2026년 7월 13일 주간부터 새 에이전트는 새 빌더에서만 만들 수 있다. 레거시 에이전트는 계속 돌아가고 편집도 되지만, 레거시 빌더에는 새 기능이 더 들어오지 않는다.
- 레거시 에이전트를 새 빌더로 옮기는 기능이 있지만 결과물은 출발점일 뿐이다. 액션 연결이 끊기거나 검증 오류가 나는 사례가 있고, 같은 질문에 답이 달라질 수 있어서 비교 테스트가 필요하다.

## 타임라인

| 시점 | 일 | 출처 |
|---|---|---|
| 2025년 10월 | Dreamforce 2025에서 새 빌더 첫 공개 | Salesforce Ben |
| 2025년 12월 | 새 에이전트 제작 환경 사용 가능 | 레거시 가이드 |
| 2026년 2월 | 오픈 베타 상태로 소개됨 | Salesforce Ben |
| 2026년 4월 | Topic이 Subagent로 바뀌는 등 용어 변경 | 레거시 가이드 |
| 2026년 7월 13일 주간 | 새 에이전트는 새 빌더에서만 생성 가능. 레거시에서 새 음성 에이전트 생성도 중단 | 마이그레이션 페이지 |
| 2026년 10월 15일 | 레거시 추론 엔진의 GPT-4o 퇴역으로 업그레이드나 모델 변경 필요 | 커뮤니티 공지 |

정식 출시(GA) 시점은 자료마다 달라서 표에 넣지 않았다.

## 용어부터 정리

2026년 4월에 업계 용어에 맞춘다며 이름이 바뀌었다. 레거시 가이드에 적힌 대응은 세 가지다.

| 예전 이름 | 지금 이름 |
|---|---|
| Topic | Subagent |
| Topic Selector | Agent Router |
| Connected Agent | Connected Subagent |

예전 자료에는 Topic이라는 말이 그대로 남아 있어서, Topic이 보이면 Subagent로 바꿔 읽으면 된다. Agent Script에서는 서브에이전트를 `subagent` 블록으로, Agent Router를 `start_agent` 블록으로 쓴다. 공식 샘플은 `start_agent agent_router:`처럼 라우터에 이름을 붙인다.

## 가장 큰 차이: 누가 결정하나

### 레거시 빌더: 매 턴 LLM이 고른다

레거시 가이드에 Atlas 추론 엔진이 한 턴을 처리하는 순서가 나와 있다. 줄이면 이렇다.

1. 사용자 메시지가 들어오면 서브에이전트의 이름과 분류용 설명만 보고 어느 서브에이전트에 해당하는지 분류한다. 맞는 게 없으면 기본 분류로 간다.
2. 고른 서브에이전트의 범위, 지침(instructions), 액션 목록을 사용자 메시지, 대화 기록(보통 최근 여섯 턴)과 함께 프롬프트에 넣어 LLM에 보낸다.
3. LLM이 액션을 실행할지 바로 답할지 정한다. 액션을 실행하면 결과를 다시 LLM에 넣고, 답이 준비될 때까지 반복한다.
4. 마지막으로 답이 근거에 맞는지, 지침과 범위를 지켰는지, 지어낸 내용이나 프롬프트 인젝션 위험이 없는지 검사한다. 통과하지 못하면 다시 시도하고, 그래도 안 되면 정해진 "도와드릴 수 없다"는 메시지를 보낸다.

여기서 핵심은 지침의 성격이다. 가이드는 지침이 프롬프트에 합쳐져 LLM으로 가기 때문에 결정적이지 않다(non-deterministic)고 분명히 적는다. 액션 안에 코드로 넣은 업무 규칙을 지침이 대신할 수 없다는 말도 붙어 있다. 그래서 "30일 넘은 주문은 환불하지 않는다" 같은 규칙은 지침에 쓰지 말고 Apex 액션 안으로 옮기라고 권한다.

레거시에서 결정적으로 동작하는 장치는 필터다. 변수 값에 따라 서브에이전트나 액션을 후보 목록에서 아예 빼거나 넣는다. 인증하지 않은 사용자에게는 주문 조회 액션 자체를 LLM에게 보여 주지 않는 식이다. 그 밖에 서브에이전트는 에이전트당 10~15개로 제한하라는 권고도 있다. 서로 겹치는 서브에이전트가 많을수록 분류가 흔들리기 때문이다.

### 새 빌더: 로직이 먼저, LLM은 남은 부분만

새 빌더에서는 같은 일을 Agent Script로 적는다. 지침 안에 두 종류의 줄이 섞인다.

- `->` 아래에 쓰는 로직: 조건을 따지고(`if`/`else`), 변수를 바꾸고(`set`), 액션을 실행하고, 다른 서브에이전트로 넘어간다(`transition`). 이 부분은 LLM이 아니라 런타임이 그대로 실행한다.
- `|`로 시작하는 프롬프트 텍스트: LLM에게 갈 자연어 지침이다.

Trailhead 설명에 따르면 Agentforce는 `start_agent`부터 지침을 위에서 아래로 읽으며 프롬프트를 만든다. 로직이 먼저 풀리고, LLM은 로직을 풀고 남은 프롬프트 텍스트만 받는다. 조건에 맞지 않는 분기의 문장은 LLM이 아예 보지 못한다.

공식 샘플의 대출 심사 에이전트가 이걸 잘 보여 준다. 중간 분기 몇 개를 줄여서 옮긴다.

```text
subagent loan_evaluation:
   label: "Loan Evaluation"

   description: "Evaluates loan applications with conditional logic"

   reasoning:
      instructions: ->
         # Arithmetic supports + and -, so three times the income is added three times
         set @variables.max_loan = @variables.annual_income + @variables.annual_income + @variables.annual_income

         # The first matching branch wins, so later branches only see what earlier ones ruled out
         if @variables.applicant_name == "" or @variables.credit_score == 0 or @variables.annual_income == 0 or @variables.loan_amount == 0:
            set @variables.approval_status = ""
            | Ask for any missing details: name, credit score, annual income, loan amount, years at current employer, and whether they have collateral. Save them with {!@actions.collect_application}.
         else if @variables.credit_score < 580:
            set @variables.approval_status = "rejected"
            set @variables.interest_rate = 0
         else if @variables.loan_amount > @variables.max_loan:
            set @variables.approval_status = "rejected"
            set @variables.interest_rate = 0
         # ... (other branches omitted)
         else:
            set @variables.approval_status = "approved"
            set @variables.interest_rate = 4.5

         if @variables.approval_status == "approved":
            | Tell the applicant they are approved at {!@variables.interest_rate}% interest.
         else if @variables.approval_status == "review_needed":
            | Tell the applicant a loan officer will review the application.
         else if @variables.approval_status == "rejected":
            | Tell the applicant the application was not approved.
```

신용점수가 580 미만이면 거절, 대출액이 연소득의 세 배를 넘으면 거절 같은 판단을 LLM이 하지 않는다. 런타임이 변수 값으로 분기를 고르고, LLM은 "승인됐다고 알려라"나 "거절됐다고 알려라" 중 하나만 받는다. 레거시 빌더였다면 이 기준을 지침에 적어 두고 LLM이 지키길 기대하거나, 심사 로직 전체를 Apex 액션으로 빼야 했다.

그렇다고 LLM이 할 일이 없어진 건 아니다. 같은 샘플에서 대화 속 이름, 신용점수, 소득을 변수에 담는 일은 `@utils.setVariables` 액션이 맡는다. 샘플을 보면 입력값을 `...`으로 비워 둔 자리는 LLM이 대화에서 채우고, `@variables.hotel_name`처럼 변수를 넣은 자리는 그 값이 그대로 들어간다. 사람 말을 구조화된 값으로 바꾸는 건 LLM이, 그 값으로 판단하는 건 규칙이 맡는 분업이다.

### 필터 자리에는 `available when`

레거시의 필터에 해당하는 것도 있다. 호텔 예약 샘플의 라우터 부분이다.

```text
start_agent agent_router:
   description: "Welcome users and determine their hotel service needs"

   reasoning:
      instructions:|
         Select the tool that best matches the user's message and conversation history. If it's unclear, make your best guess.
         Route to the matching subagent immediately based on the user's message.
      actions:
         browse_hotels: @utils.transition to @subagent.hotel_browse
            description: "Browse and search for available hotels"

         hotel_booking: @utils.transition to @subagent.hotel_booking
            description: "Book a hotel"

         view_booking: @utils.transition to @subagent.hotel_confirmation
            description: "View existing booking confirmations"
            available when @variables.booking_confirmed == True
```

서브에이전트로 넘어가는 일 자체가 LLM이 고를 수 있는 도구(`@utils.transition`)로 주어진다. 예약이 확정되기 전에는 `available when` 조건 때문에 "예약 확인" 도구가 후보에 나타나지 않는다. 레거시에서 필터로 하던 일을 도구를 정의하는 자리에서 한 줄로 쓰는 셈이다.

같은 샘플의 예약 서브에이전트에는 액션이 끝난 뒤의 처리도 적혀 있다.

```text
         create_booking: @actions.create_booking
            with hotel_name=@variables.hotel_name
            with check_in=@variables.check_in_date
            with check_out=@variables.check_out_date
            set @variables.booking_id = @outputs.booking_id
            set @variables.booking_confirmed = @outputs.success
            transition to @subagent.hotel_confirmation
```

예약 액션을 부를지는 LLM이 정하지만, 부른 뒤에 결과를 변수에 저장하고 확인 서브에이전트로 넘어가는 건 정해진 순서대로 일어난다. Salesforce Ben의 첫인상 글은 레거시에서 필터와 지침으로 순서를 잡는 방식이 완전히 믿을 만하지는 않았고 액션을 연달아 실행하기 어려웠다고 평했는데, 이 부분이 거기에 대한 답으로 보인다.

세일즈포스는 이 구조를 하이브리드 추론이라고 부르고, 지연 시간도 줄어든다고 설명한다. 매 턴 모든 서브에이전트와 액션을 다시 평가하는 대신 정해진 로직을 따라가기 때문이라고 한다. 다만 얼마나 줄어드는지 숫자로 밝힌 자료는 찾지 못했다.

### 변수도 비슷하게 대응한다

레거시 가이드는 컨텍스트 변수가 세션이 시작될 때 정해지고 그 세션 동안 바뀌지 않는다고 설명한다. Agent Script에서는 이게 `linked` 변수로 보인다. Trailhead 기초 모듈에 따르면 `linked` 변수는 `source: @MessagingSession.Id`처럼 출처를 지정하고, 읽기 전용이라 값을 바꿀 수 없으며 기본값도 둘 수 없다. 세션이 시작될 때 값이 들어온다. 에이전트가 대화 중에 바꾸는 값은 위 샘플들처럼 `mutable` 변수로 선언하고, `description`에 LLM이 무엇을 채워야 하는지 적는다.

## 만드는 곳과 만드는 방법

레거시 빌더는 Setup → Agents에 있다. 공식 비교표는 레거시를 Setup의 여러 탭에서 관리하고, 관리자 수준 권한이 필요하며, 화면에서만 만들 수 있고 내장 AI 도움은 없다고 정리한다.

새 빌더는 App Launcher에서 Agentforce Studio를 열고 Agents로 들어간다. 만들고, 시험하고, 모니터링하는 일을 한곳에서 하고, 관리자 수준 권한 없이도 에이전트를 만들 수 있다는 점을 세일즈포스는 강조한다.

New Agent를 누르면 대화형 입력창이 먼저 뜬다. 무엇을 하는 에이전트인지 말하고 이어지는 질문에 답하면 초안이 만들어지고, Skip Ahead로 건너뛰고 직접 채울 수도 있다. 화면은 이렇게 나뉜다.

| 영역 | 하는 일 |
|---|---|
| Explorer | 서브에이전트, 액션, 변수 등 에이전트의 모든 요소를 파일 탐색기처럼 한곳에서 본다 |
| Canvas | 문서 형태의 편집기. Agent Script를 블록으로 요약해 보여 준다 |
| Script | Agent Script 원문을 직접 고친다 |
| Preview | 대화를 넣어 시험하고, 메시지마다 추론 요약을 본다 |
| Agentforce Assistant | 만들기와 디버깅을 도와 달라고 요청하는 패널 |

Canvas와 Script는 같은 Agent Script를 두 가지 방식으로 보여 주는 것이라, 한쪽을 고치면 다른 쪽에 바로 반영된다. Canvas에서 고친 내용은 뒤에서 Agent Script로 쓰인다. 그래서 업무 담당자는 Canvas에서 자연어로, 개발자는 Script에서 코드로 같은 에이전트를 다룰 수 있다. 빌더 밖에서는 VS Code의 Agentforce DX 확장, Salesforce CLI, 그리고 Agentforce Vibes, Claude Code, Cursor 같은 AI 코딩 도구로도 작업할 수 있다.

## 모델 선택

레거시 빌더는 에이전트의 추론 엔진 모델 하나로 돈다. 그 모델이 GPT-4o였는데, OpenAI가 GPT-4o를 퇴역시키면서 2026년 10월 15일부터 둘 중 하나를 고르라는 공지가 나왔다. 새 빌더로 업그레이드하거나(권장), 레거시 빌더 안에서 추론 엔진을 새로 지원되는 GPT-5.6 Luna로 바꾸는 것이다. 공지는 모델을 바꾸든 새 빌더로 옮기든 에이전트의 응답이 달라질 수 있으니 운영에 적용하기 전에 충분히 시험하라고 덧붙인다.

새 빌더에서는 모델을 에이전트 단위로, 그리고 서브에이전트마다 따로 정할 수 있다. 공식 샘플의 ModelConfig 에이전트는 기본값을 GPT-4o Mini로 두고, 결제 문의 서브에이전트만 Bedrock에서 도는 Claude Haiku 4.5로 바꾼다.

```text
model_config:
   model: "model://sfdc_ai__DefaultGPT4OmniMini"

# ...

subagent billing_inquiry:
   description: "Handles billing questions, payment details, and account financial information"

   model_config:
      model: "model://sfdc_ai__DefaultBedrockAnthropicClaude45Haiku"
```

샘플 주석에 적힌 이유가 흥미롭다. 질문이 많고 단순한 FAQ는 싸고 빠른 기본 모델로, 금융 정보를 다루는 결제 문의는 Salesforce Trust Boundary 안에 머무는 모델로, 여러 단계로 원인을 찾아야 하는 기술 지원은 Claude Opus 4.5로 나눴다. 비용, 규정, 추론 능력을 서브에이전트 단위로 맞출 수 있다는 건 레거시에 없던 선택지다.

## 시험하고 디버깅하기

새 빌더의 Preview에는 두 가지 모드가 있다.

- Simulate: 권한을 확인하지 않고, 액션을 실제로 실행하지 않으며, 데이터도 바꾸지 않는 안전한 시험 공간
- Live Test: 액션을 실제로 실행하고 조직의 데이터를 바꾼다

메시지마다 추론 요약과 trace, 대화가 이어지며 바뀐 변수 값, 단계별 소요 시간을 보여 주고, AI가 그 내용을 풀어 설명해 준다. 공식 비교표는 레거시 쪽을 plan canvas의 대화 미리보기와 제한적인 진단만 있고 span 단위 정보는 없다고 적었다. 레거시에서는 왜 이 서브에이전트가 골라졌는지를 이름과 설명을 보며 짐작해야 했다면, 새 빌더에서는 어느 분기를 탔고 어떤 변수가 바뀌었는지 따라갈 수 있다.

운영 중인 에이전트를 보는 Agentforce Observability는 레거시도 지금 지원한다. 다만 새 기능은 새 빌더에 먼저 들어오고, 레거시는 새 기능을 지원하지 않을 수 있다고 한다. 지난 글에서 정리한 Custom Scorers(베타)가 그 예다.

## 버전과 메타데이터

새 빌더에서 저장과 배포는 세 단계로 나뉜다.

1. Save: 편집 중인 초안을 저장한다. 아직 운영에 나가지 않는다.
2. Commit Version: 현재 버전의 메타데이터 스냅샷을 잠근다. 잠근 버전은 활성화하거나, 그 버전에서 새 초안을 만들 수 있다.
3. 활성화: 운영에는 한 번에 한 버전만 있을 수 있어서, 새 버전을 활성화하면 이전 버전은 꺼진다.

개발자에게는 메타데이터 구조가 바뀐 게 더 큰 차이다. 레거시 에이전트는 Bot, BotVersion, GenAiPlannerBundle, GenAiPlugin(서브에이전트), GenAiFunction(액션) 같은 메타데이터 여러 개에 나뉘어 저장되고, 이걸 직접 가져와 고치고 배포했다. 새 빌더의 에이전트는 AiAuthoringBundle이라는 메타데이터가 원본이다. 공식 샘플의 HelloWorld 에이전트를 보면 번들 안에 파일이 두 개 들어 있다.

```text
aiAuthoringBundles/
  HelloWorld/
    HelloWorld.agent             # Agent Script source
    HelloWorld.bundle-meta.xml   # bundleType (AGENT) and versionTag
```

Salesforce CLI 문서에 따르면 `sf agent publish authoring-bundle`을 실행하면 먼저 `.agent` 파일이 컴파일되는지 검사한다. 통과하면 조직에 게시하면서 Bot, BotVersion, GenAi 계열 메타데이터를 새로 만들거나 새 버전을 만들고, 그 결과를 로컬 프로젝트로 다시 가져온 다음, 마지막으로 AiAuthoringBundle을 배포한다. 레거시에서 직접 다루던 메타데이터가 새 빌더에서는 `.agent` 파일을 컴파일한 결과물이 된 것이다. 새 번들은 `sf agent generate authoring-bundle`로 만든다.

실무에서는 버전 관리가 달라진다. 레거시 메타데이터는 화면에서 만든 결과를 XML로 내려받는 쪽에 가까웠다. 새 빌더는 사람이 읽고 쓰는 `.agent` 파일이 원본이고 XML이 거기서 만들어지니, 무엇이 바뀌었는지 git diff로 바로 읽힌다. Trailhead가 새 빌더의 Explorer를 파일 기반이라고 부르며 메타데이터를 복사하고 재사용하기 쉬워졌다고 한 것도 같은 맥락이다.

## 한눈에 비교

| 항목 | 레거시 빌더 | 새 빌더 |
|---|---|---|
| 위치 | Setup → Agents | Agentforce Studio |
| 필요 권한 | 관리자 수준 | 관리자 수준 권한 없이 가능 |
| 만드는 방법 | 화면(UI)만 | 대화형 생성, Canvas, Script, VS Code·CLI·AI 코딩 도구 |
| 추론 | 자연어 지침을 매 턴 LLM이 해석 | 로직은 런타임이 실행하고, 남은 프롬프트 텍스트만 LLM이 해석 |
| 결정적 제어 | 필터, 액션 안의 코드 | 스크립트 안의 if/else, set, transition, `available when` |
| 모델 | 추론 엔진 모델 하나(GPT-4o에서 GPT-5.6 Luna로 교체 가능) | 에이전트와 서브에이전트 단위로 선택 |
| 테스트 | 대화 미리보기, 제한적 진단 | Simulate와 Live Test, 메시지별 추론 요약과 trace |
| 원본 메타데이터 | Bot, BotVersion, GenAiPlannerBundle, GenAiPlugin, GenAiFunction | AiAuthoringBundle(`.agent` 파일) |
| 음성 | 기존 음성 에이전트는 동작, 새 음성 기능 없음 | Agentforce Voice의 새 기능은 여기로만 |
| 멀티 에이전트 | 없음 | Superagent가 앞에서 받고 전문 서브에이전트들을 조율 |
| 앞으로 | 새 기능 계획 없음 | 새 기능은 모두 여기로 |

음성 쪽은 영어와 프랑스어 외 25개가 넘는 언어 지원, Deepgram Nova3 음성 인식, ElevenLabs v3 음성 합성이 새 빌더 쪽 예로 나와 있다. 비용은 따로 없다. 블로그에 따르면 새 빌더와 Agent Script 모두 Agentforce 구매(Flex Credits나 SKU)에 포함된다.

## 레거시 에이전트는 어떻게 되나

- 계속 돌아가고 편집도 된다. 마이그레이션 페이지 FAQ는 종료하지 않는다고 분명히 적었다.
- 새 에이전트는 만들 수 없다. 2026년 7월 13일 주간부터이고, 새 음성 에이전트도 마찬가지다.
- 새 기능도 없다. 7월 블로그는 레거시 빌더 개발을 동결했다고 표현한다.
- 모델 교체는 피할 수 없었다. GPT-4o 퇴역으로 10월 15일부터 업그레이드하거나 GPT-5.6 Luna로 바꿔야 했다. 레거시에 남더라도 모델이 바뀌면서 생기는 응답 변화는 감수해야 한다는 뜻이다.

엇갈리는 정보도 하나 있다. 파트너사인 Eigen X의 글은 레거시 경험이 2027년 2월에 단계적으로 종료된다고 적었는데, 세일즈포스 공식 페이지에서는 이 날짜를 찾지 못했다. 공식 FAQ는 레거시 에이전트를 종료하지 않는다고 하니, 지금은 공식 쪽을 기준으로 두고 릴리스 노트를 지켜보려고 한다.

## 옮기는 방법

### 업그레이드 기능

업그레이드는 레거시 화면 쪽에서 시작한다. 업그레이드하면 원래 서브에이전트, 액션, 시스템 메시지, 설정, 데이터, 연결을 Agent Script로 바꾼 초안이 새 빌더에 생긴다. 원래 레거시 에이전트는 건드리지 않아서 그대로 돈다. 새 빌더에서 만든 에이전트를 활성화하는 순간 원래 레거시 에이전트는 자동으로 비활성화된다. 그 뒤에 레거시 쪽은 남겨 두거나, 보관하거나, 지우면 된다.

세일즈포스는 두 가지 길을 제시하고, 섞어 써도 된다고 한다.

- Convert with Agentforce: 화면에서 변환한다. 원래 에이전트와 거의 같은 버전이 나와서 나란히 놓고 비교하기 좋다.
- 개발 도구로 다시 설계: CLI와 AI 코딩 도구로 새 패턴에 맞춰 처음부터 만든다.

### 상황별 권장

| 상황 | 권장 |
|---|---|
| 아직 안 만들었다 | 새 빌더에서 시작 |
| 레거시로 만들었지만 운영 전 | 지금이 가장 위험이 적은 전환 시점 |
| 운영 중 | 단계별 프로젝트로 진행. 에이전트 하나를 골라 기준선을 잡고, 묶음 단위로 다시 만들며 매번 시험 |
| 안 쓰거나 낡은 에이전트 | 옮기지 말고, 필요하면 새로 만들기 |
| 둘러보기만 할 때 | Salesforce 조직 없이 쓸 수 있는 Agentforce Labs |

### 옮길 때 걸리는 것들

Eigen X 글에 실제로 옮기면서 나온 문제가 정리돼 있다.

- Prompt Template 액션과 Apex 액션은 지침은 남는데 원본 참조가 빠질 수 있다. 레거시 빌더에서 정확한 developer name을 복사해 Script view에서 넣어 줘야 한다. 이 연결이 없으면 커밋이나 활성화 자체가 안 될 수 있다.
- 변환 중에 필요 없는 입력·출력 설정이 추가돼 검증 오류로 커밋이 막히기도 한다. 불필요한 것은 지운다.
- 데이터 라이브러리가 연결되지 않은 채 넘어올 수 있다. 알맞은 서브에이전트 액션에 다시 붙이고, 라이브러리에 기대는 질문을 따로 시험한다.

이 글은 업그레이드를 빠른 관리 작업이 아니라 하나의 프로젝트로 보라고 조언한다. 세일즈포스도 업그레이드한 뒤 운영에 내보내기 전에 설정을 검토하고 다듬으라고 하고, 운영 중인 에이전트라면 기준선을 잡아 두고 회귀를 고쳐 가며 옮기라고 한다.

## 읽고 나서

지난 글에서 세일즈포스가 정해진 로직과 LLM의 추론을 섞으려 한다고 썼는데, 빌더 차이를 보니 그게 구체적으로 무슨 뜻인지 보였다. 레거시에서 결정적인 동작을 원하면 필터로 후보를 줄이거나 로직을 Apex로 빼야 했다. 업무 규칙이 Apex 클래스와 자연어 지침 사이에 흩어지는 구조다. 새 빌더는 그 로직을 에이전트 정의 안으로 들여왔다. 어떤 규칙은 반드시 지켜지고 어떤 판단은 LLM에게 맡겼는지가 `.agent` 파일 한곳에서 읽힌다는 게 가장 큰 변화 같다.

자동 변환이 출발점일 수밖에 없는 이유도 여기서 보인다. 변환 기능은 기존 구조를 Agent Script로 옮겨 주지만, 레거시에서 자연어 지침에 적어 두고 LLM이 지켜 주길 바라던 규칙을 `->` 로직으로 바꾸는 일까지 해 준다는 설명은 찾지 못했다. 새 빌더로 옮겨서 얻는 이점의 상당 부분은 그 작업에서 나올 텐데, 그건 사람이 지침을 읽으며 규칙을 하나씩 골라내야 하는 일이다. 대출 심사 샘플처럼 기준이 분명한 업무부터 옮겨 보는 게 차이를 가장 빨리 확인하는 방법일 것 같다.

## 참고

- [Migrate to Agentforce Builder](https://www.salesforce.com/agentforce/agent-builder/migration/)
- [5 Reasons to Upgrade Your Agent to Agent Script](https://www.salesforce.com/blog/upgrade-to-agent-script/) (2026년 7월 21일)
- [Trailhead: Explore the New Agentforce Builder](https://trailhead.salesforce.com/content/learn/modules/new-agentforce-builder-quick-look/explore-the-new-agentforce-builder)
- [Trailhead: Read the Language Behind the Canvas](https://trailhead.salesforce.com/content/learn/modules/agent-script-basics/read-the-language-behind-the-canvas)
- [Legacy Guide: Agentforce Reasoning, Subagents, Instructions, and Actions](https://www.salesforce.com/agentforce/legacy-guide/)
- [trailheadapps/agent-script-recipes](https://github.com/trailheadapps/agent-script-recipes) (글의 Agent Script 예제 출처, Apache-2.0)
- [salesforcecli/plugin-agent](https://github.com/salesforcecli/plugin-agent) (`sf agent` 명령 문서)
- [Action Required: Transition your legacy Agentforce Builder model](https://trailhead.salesforce.com/trailblazer-community/feed/0D5KX00000jAVZw0AO) (Trailblazer 커뮤니티 공지)
- [Migrating to the New Agentforce Builder: What to Know Before You Upgrade](https://www.eigenx.com/blogs/migrating-to-the-new-agentforce-builder-what-to-know-before-you-upgrade) (Eigen X)
- [New Agentforce Builder Released in Beta: Our First Thoughts](https://www.salesforceben.com/new-agentforce-builder-released-in-beta-our-first-thoughts/) (Salesforce Ben)
