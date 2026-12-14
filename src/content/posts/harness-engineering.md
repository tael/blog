---
title: 에이전트 실수를 줄이는 하네스 엔지니어링
description: 에이전트가 같은 실수를 반복할 때 프롬프트 대신 실행 환경을 고치는 하네스 엔지니어링을 정리합니다. Anthropic, OpenAI, LangChain 사례와 측정 결과를 다룹니다.
date: 2026-12-14
tags: [에이전트, 하네스, 평가]
---

코딩 에이전트에게 앱 하나를 맡겼더니 기능을 반쯤 만들고 "완료"를 선언합니다. 프롬프트에 "끝까지 하라"를 넣어도 다음 세션에서 같은 일이 생깁니다. 저도 프롬프트 문구를 고치거나 모델을 바꾸는 방법을 먼저 시도했습니다. 그런데 문구를 바꿔서는 이 실패가 잘 줄지 않습니다.

## 하네스의 정의

Mitchell Hashimoto 는 2026년 2월 글 "My AI Adoption Journey"<sup>[1]</sup>에서 이 작업을 "Engineer the Harness"라고 불렀습니다. 하네스는 모델을 뺀 나머지 실행 환경 전체입니다. 도구, 컨텍스트 공급, 제약, 검증 루프가 여기에 들어갑니다. 에이전트가 실수하면 결과물을 고치는 데서 끝내지 않고, 같은 실수가 다시 나오지 않도록 환경을 바꿉니다. 용어의 정의는 아직 출처마다 다릅니다.

## 조기 완료 선언 방지 사례

Anthropic 은 장기 실행 에이전트 글<sup>[2]</sup>에서 앞의 실패를 다뤘습니다. 완료 기준이 없었고, 세션이 끝나면 진행 상태가 사라졌습니다.

Anthropic 은 200개가 넘는 기능을 JSON 목록으로 만들고 전부 실패 상태로 시작했습니다. 에이전트는 통과 여부 필드만 바꿀 수 있고, 브라우저 자동화로 사람처럼 확인한 뒤에 통과로 표시합니다. 세션마다 진행 파일과 git 로그를 읽고, 기능 하나만 작업한 뒤 커밋합니다. 이 구조에서는 에이전트가 완료를 판단하는 기준이 목록의 통과 표시가 됩니다.

## 하네스의 구성요소

- 지침: 저장소 안에 버전 관리되는 문서로 둡니다. OpenAI 는 AGENTS.md 를 약 100줄의 목차로 쓰고 세부 문서를 가리키게 합니다<sup>[3]</sup>. 채팅이나 사람의 기억에만 있는 결정은 에이전트가 읽을 수 없습니다
- 구조 제약: 의존 방향 같은 불변식을 커스텀 린트로 강제하고, 오류 메시지에 수정 방법을 적어 에이전트가 읽게 합니다<sup>[3]</sup>
- 검증 루프: 린트 같은 규칙 기반 검사가 가장 신뢰도가 높고, 브라우저 스크린샷 같은 시각 피드백, LLM 판정 순으로 신뢰도가 낮아집니다

## 효과 측정과 주의점

LangChain 은 모델을 gpt-5.2-codex 로 고정하고 하네스만 바꿔 Terminal-Bench 2.0 점수를 52.8% 에서 66.5% 로 올렸다고 보고했습니다<sup>[4]</sup>. 저자 자체 보고이고 시행 횟수는 공개되지 않았습니다.

같은 벤치마크에서 자원 설정만 바꿔도 성공률이 최대 6점 달라졌다는 Anthropic 의 측정도 있습니다<sup>[5]</sup>. 하네스를 비교할 때는 인프라 조건을 같게 맞춰야 합니다.

Anthropic 은 하네스의 각 구성요소가 "모델이 혼자 못 하는 것"에 대한 가정이고, 모델이 좋아지면 그 가정이 낡는다고 봅니다<sup>[6]</sup>. 그래서 모델 세대가 바뀔 때마다 구성요소가 아직 필요한지 다시 시험해야 합니다.

## 적용 방법

1. 에이전트가 실패하면 원인을 환경의 결함으로 적습니다. 지침이 없었는지, 도구가 없었는지, 검증이 없었는지 구분합니다
2. 그 하나를 하네스에 추가합니다
3. 같은 작업을 다시 실행해 실패가 재발하지 않는지 확인합니다

---

1. Mitchell Hashimoto, ["My AI Adoption Journey"](https://mitchellh.com/writing/my-ai-adoption-journey) (2026-02)
2. Anthropic, ["Effective harnesses for long-running agents"](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
3. OpenAI, ["Harness engineering"](https://openai.com/index/harness-engineering/)
4. LangChain, ["Improving Deep Agents with harness engineering"](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering)
5. Anthropic, ["Quantifying infrastructure noise in agentic coding evals"](https://www.anthropic.com/engineering/infrastructure-noise)
6. Anthropic, ["Harness design for long-running application development"](https://www.anthropic.com/engineering/harness-design-long-running-apps)
