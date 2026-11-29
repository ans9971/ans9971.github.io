---
title: GitHub Pages와 Astro로 블로그가 배포되는 과정
description: 이 블로그가 어떤 구조로 만들어져 있고, 글을 push하면 어떤 순서로 사이트에 반영되는지 정리했습니다.
pubDate: 2026-11-29T11:00:00+09:00
tags: [Astro, GitHub Pages]
---

> 이 글은 블로그 구조를 설명하는 예시 글입니다. 필요 없으면 `src/content/blog/astro-github-pages.md` 파일을 삭제하세요.

## GitHub Pages는 어떻게 동작할까

`<사용자명>.github.io`라는 이름의 저장소는 특별하게 취급됩니다. 이 저장소에 올린 정적 파일을 GitHub가 `https://<사용자명>.github.io` 주소로 서비스해 줍니다.

HTML 파일만 있는 사이트라면 브랜치에 올린 파일이 그대로 서빙됩니다. 하지만 이 블로그는 Astro로 만들어져 있어서, 소스 코드를 **빌드**해야 브라우저가 읽을 수 있는 HTML이 만들어집니다. 이 빌드를 GitHub Actions가 대신 해 줍니다.

## 배포 흐름

1. `main` 브랜치에 push합니다.
2. GitHub Actions가 `.github/workflows/deploy.yml`을 실행합니다.
3. `withastro/action`이 의존성을 설치하고 `astro build`를 실행한 뒤, 결과물인 `dist/` 폴더를 업로드합니다.
4. `actions/deploy-pages`가 업로드된 결과물을 GitHub Pages에 배포합니다.

워크플로의 핵심은 아래 두 단계입니다.

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout your repository using git
        uses: actions/checkout@v7
      - name: Install, build, and upload your site
        uses: withastro/action@v6
```

### 저장소 설정

이 방식으로 배포하려면 저장소의 **Settings → Pages → Source**가 `GitHub Actions`로 설정되어 있어야 합니다. `Deploy from a branch`로 두면 빌드되지 않은 소스가 그대로 서빙됩니다.

## 프로젝트 구조

```text
src/
├── config.ts          # 블로그 제목, 프로필, 링크
├── content.config.ts  # 글 머리말(frontmatter) 규칙
├── content/
│   ├── about.md       # 소개 탭 내용
│   └── blog/          # 글 (Markdown)
├── components/        # 헤더, 글 카드, 목차 등
├── layouts/           # 모든 페이지가 공유하는 뼈대
├── lib/posts.ts       # 글 목록, 태그, 날짜 처리
├── pages/             # 폴더 구조가 곧 URL
└── styles/global.css  # 색상 토큰과 본문 스타일
```

## 글이 페이지가 되는 원리

`src/content/blog/` 안의 Markdown 파일은 Astro의 **콘텐츠 컬렉션**으로 읽힙니다. 파일 하나가 글 하나이고, 파일 이름이 주소가 됩니다. 예를 들어 `hello-blog.md`는 `/posts/hello-blog/`가 됩니다.

페이지에서는 컬렉션을 불러와 목록을 만들거나 본문을 렌더링합니다.

```ts
import { getCollection, render } from 'astro:content';

const posts = await getCollection('blog');
const { Content, headings } = await render(posts[0]);
```

머리말의 형식은 `src/content.config.ts`에 정의되어 있어서, 필수 항목이 빠지거나 날짜 형식이 틀리면 빌드 단계에서 바로 오류가 납니다.

## 로컬에서 확인하기

```bash
npm install
npm run dev
```

개발 서버가 뜨면 `http://localhost:4321`에서 사이트를 볼 수 있고, 파일을 저장할 때마다 화면이 바로 갱신됩니다.
