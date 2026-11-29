# ans9971.github.io

[Astro](https://astro.build)로 만든 개인 블로그입니다. `main` 브랜치에 push하면 GitHub Actions가 빌드해서 <https://ans9971.github.io>에 배포합니다.

## 로컬 실행

Node.js 22.23.4 이상이 필요합니다.

```bash
npm install
npm run dev      # http://localhost:4321 개발 서버
npm run build    # dist/ 에 정적 사이트 생성
npm run preview  # 빌드 결과 미리보기
```

## 글 쓰기

`src/content/blog/`에 Markdown 파일을 추가합니다. 파일 이름이 주소(`/posts/<파일이름>/`)가 됩니다.

```md
---
title: 글 제목
description: 목록 카드에 보이는 한두 문장 요약
pubDate: 2026-11-29
tags: [Astro, 회고]
---

본문
```

선택 항목: `updatedDate`(수정일), `thumbnail`(`public/` 기준 경로 또는 URL), `draft`(`true`면 배포에서 제외).

## 자주 고치는 파일

| 파일 | 내용 |
| --- | --- |
| `src/config.ts` | 블로그 제목, 프로필 이름·소개·아바타, 링크 |
| `src/content/about.md` | 소개 탭 내용 |
| `src/styles/global.css` | 색상 토큰(라이트/다크)과 본문 스타일 |

## 배포

`.github/workflows/deploy.yml`이 push마다 실행됩니다. 저장소의 **Settings → Pages → Source**가 `GitHub Actions`로 설정되어 있어야 합니다.
