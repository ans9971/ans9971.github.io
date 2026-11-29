---
title: 이 블로그에서 글 쓰는 법
description: 새 글을 추가하는 방법과 머리말 항목, 그리고 본문에서 쓸 수 있는 Markdown 문법이 화면에 어떻게 보이는지 정리했습니다.
pubDate: 2026-11-29T10:00:00+09:00
tags: [Markdown, 가이드]
---

> 이 글은 작성법을 안내하는 예시 글입니다. 필요 없으면 `src/content/blog/markdown-guide.md` 파일을 삭제하세요.

## 새 글 추가하기

`src/content/blog/` 폴더에 `.md` 파일을 만들면 글이 됩니다. 파일 이름이 주소가 되므로 영문 소문자와 하이픈으로 짓는 것을 권합니다.

```md
---
title: 글 제목
description: 목록 카드와 검색 결과에 보이는 한두 문장 요약
pubDate: 2026-11-29
tags: [Astro, 회고]
---

여기부터 본문입니다.
```

### 머리말 항목

| 항목 | 필수 | 설명 |
| --- | --- | --- |
| `title` | 예 | 글 제목 |
| `description` | 예 | 카드에 보이는 요약 |
| `pubDate` | 예 | 작성일. `2026-11-29` 형식 |
| `updatedDate` | 아니오 | 수정일. 적으면 글 상단에 표시됩니다 |
| `tags` | 아니오 | 태그 목록. 홈 화면의 태그 칩에 모입니다 |
| `thumbnail` | 아니오 | 카드 이미지. `/images/cover.png` 처럼 `public/` 기준 경로 |
| `draft` | 아니오 | `true`면 배포된 사이트에서는 숨겨집니다 |

`thumbnail`을 생략하면 글마다 고정된 색상의 표지가 자동으로 만들어집니다.

## 제목

본문에서는 `##`부터 사용하세요. `##`와 `###` 제목은 화면 오른쪽 목차에 자동으로 나타납니다.

### 작은 제목

#### 더 작은 제목

## 강조와 링크

**굵게**, *기울임*, ~~취소선~~, 그리고 `인라인 코드`를 쓸 수 있습니다. 링크는 [Astro 문서](https://docs.astro.build)처럼 표시됩니다.

## 목록

- 순서 없는 목록
- 두 번째 항목
  - 들여쓴 항목

1. 순서 있는 목록
2. 두 번째 항목

## 인용문

> 인용문은 이렇게 보입니다.
> 여러 줄로 이어 쓸 수도 있습니다.

## 코드 블록

언어 이름을 적으면 문법 강조가 적용되고, 라이트/다크 테마에 맞춰 색이 바뀝니다.

```ts
interface Post {
	title: string;
	tags: string[];
}

function countTags(posts: Post[]): Map<string, number> {
	const counts = new Map<string, number>();
	for (const post of posts) {
		for (const tag of post.tags) {
			counts.set(tag, (counts.get(tag) ?? 0) + 1);
		}
	}
	return counts;
}
```

## 이미지

이미지 파일을 `public/images/`에 넣고 아래처럼 참조합니다.

```md
![이미지 설명](/images/example.png)
```

## 구분선

---

구분선 위아래로 내용을 나눌 수 있습니다.
