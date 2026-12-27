# blog

https://tael.github.io/blog/ 의 소스. Astro 정적 빌드, GitHub Actions 로 빌드해 GitHub Pages 에 배포한다(서버 없음).

## 글 쓰기

- 문체와 구성 기준: [WRITING.md](WRITING.md)
- 마크다운 글: `src/content/posts/<slug>.md` → `/blog/posts/<slug>/`
- 단독 HTML 글: `public/posts/<slug>/index.html` 에 두고, 목록용으로 같은 slug 의 md 를 `static: true` 로 본문 없이 만든다
- frontmatter: `title`, `description`, `date`, `tags`, `static`, `draft`
- 목록(`/blog/`)은 date 내림차순 자동 생성. `draft: true` 는 빠진다

## 로컬

Astro 7 은 Node 22.23.4 이상이 필요하다.

    npm install
    npx astro dev        # Node 버전이 낮으면: npx -y -p node@24 node node_modules/astro/bin/astro.mjs dev

## 글 검사

[korean-clarity](https://github.com/tael/korean-clarity) CLI 로 AI 상투구와 번역체를 찾는다. 결과는 참고용이며 게시를 막지 않는다.

    npm run lint:prose                                      # 모든 글
    npm run lint:prose -- src/content/posts/<slug>.md       # 글 하나

로컬에서는 옆 폴더의 `../korean-clarity` 빌드 결과를 쓴다. 다른 위치면 `KOREAN_CLARITY_DIR` 로 지정한다. PR 과 `main` push 에서는 `.github/workflows/prose.yml` 이 바뀐 글만 검사해 해당 줄에 경고로 표시한다(GitHub 은 10개까지만 표시, 전체는 실행 로그에 있다).

## 배포

`main` 에 push 하면 `.github/workflows/deploy.yml` 이 배포한다.
