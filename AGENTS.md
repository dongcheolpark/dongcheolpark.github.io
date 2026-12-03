# 작업 지침

## 소통

- 한국어로 간결하게 보고한다. 꾸미거나 과장하지 않고 중립적인 표현을 사용한다.
- 결과, 변경 사항, 검증 여부를 우선 전달한다.
- 요청 범위를 우선한다. 구조 파악 요청에는 임의로 글 주제나 기능을 추가하지 않는다.

## 프로젝트 구조

- Bun Workspaces 모노레포로 `portfolio/`와 `blog/` 두 앱을 관리한다. 의존성은 루트 `package.json`과 `bun.lock`으로 통합 관리한다.
- `portfolio/content/`(`profile.mjs`, `cases/*.mjs`, `index.mjs`)에 포트폴리오 프로필과 프로젝트 사례 내용을 두고, `portfolio/domain/`에 순수 도메인 로직, `portfolio/islands/`에 지연 하이드레이션 인터랙티브 데모를 둔다. 포트폴리오의 React 빌드는 루트에서 `bun run build:portfolio` (또는 `portfolio/`에서 `bun run build [출력 디렉터리]`, 기본값 `out`)로 실행한다.
- Next.js App Router와 TypeScript를 사용하며, 정적 사이트로 내보낸다.
- `blog/posts/*.mdx`: 글 원본. Contentlayer가 읽어 페이지 데이터를 생성한다.
- `blog/contentlayer.config.ts`: 글 스키마, URL 생성, MDX 처리 설정.
- `blog/src/app/blog/page.tsx`: 블로그 소개와 최신순 글 목록.
- `blog/src/app/layout.tsx`: 공통 레이아웃과 기본 메타데이터.
- `blog/src/app/posts/[slug]/page.tsx`: 글 상세, 정적 경로 생성, 글 제목 메타데이터, 읽기 시간.
- `blog/src/app/posts/[slug]/Comment.tsx`: Giscus 댓글. GitHub Discussions에 연동된다.
- `blog/src/app/components/`: 공통 컴포넌트.
- `blog/src/app/styles/` 및 각 페이지의 SCSS: 스타일. Tailwind CSS와 Typography 플러그인을 함께 사용한다.
- `blog/public/`: 정적 자산. 글 이미지는 `posts/글이름/` 아래에 둔다.
- `.github/workflows/nextjs.yml`: 루트에서 `bun install --frozen-lockfile`과 `bun run build`로 `dist/`를 생성해 GitHub Pages에 배포한다. `main` 푸시와 수동 실행이 트리거다.

## 글 작성·수정

- MDX frontmatter에는 `title`, `date`, `description`이 필수다. 날짜는 `YYYY-MM-DD` 형식을 따른다.
- 파일명은 URL `/posts/파일명`이 된다. 기존 파일명을 바꾸면 링크와 경로 기반 댓글 연결에 영향을 줄 수 있다.
- 현재 상세 라우트는 `[slug]` 단일 경로다. 별도 라우팅 수정 없이 글을 하위 폴더로 분리하지 않는다.
- 이미지는 `/posts/글이름/파일명`으로 참조한다.
- 코드 블록에 언어를 지정한다. GFM과 rehype-pretty-code가 설정되어 있다.
- 원문의 의도와 작성자 관점을 유지한다. 경험이나 측정 결과를 임의로 만들어 넣지 않는다.
- 새 글을 작성하거나 윤문하기 전에 `blog/posts/good_code.mdx`와 `blog/posts/procedural_programming.mdx`의 최신 내용을 읽고 문체를 참고한다. 사용자가 수정한 내용도 이후 작성의 기준으로 반영한다.
- 본문은 기존 글처럼 평서형(~이다, ~한다)을 사용한다. 질문으로 문제를 제시하고 설명과 예시로 풀어가는 흐름, 문단 길이와 용어 설명 방식을 참고한다.
- 문체를 맞추되 기존 글의 오탈자나 기술적 오류까지 재현하지 않는다. 사용자에게 전달하는 작업 보고는 본문 문체와 구분해 간결하게 작성한다.
- 초안·태그·카테고리 필드는 현재 스키마에 없다. MDX 파일을 추가하면 글 목록과 정적 경로 생성 대상에 포함된다.

## 블로그 이미지 제작

- 사용자가 "이 이미지 필요해" 등으로 글에 필요한 이미지를 요청하면, 별도 지정이 없는 한 SVG 기반 설명 다이어그램으로 제작한다.
- 도형·연결선·화살표·텍스트를 코드로 배치하고 렌더링한다. 생성형 그림 대신 구조와 데이터 흐름을 명확하게 표현한다.
- 기존 글의 이미지를 확인해 색상·선·글자 크기 등 표현 방식을 맞춘다.
- 수정 가능한 SVG 원본을 `blog/public/posts/글이름/`에 저장한다. PNG가 필요한 경우 SVG에서 렌더링해 함께 저장한다.
- 렌더링 결과에서 한글 표시, 텍스트 잘림, 요소 겹침, 연결선 위치와 본문 크기에서의 가독성을 확인한다.
- 이미지 내용은 해당 글과 사용자 설명을 기준으로 구성한다. 별도 스타일이나 형식을 지정하면 그 요청을 우선한다.

## 구현·검증

- 기존 코드와 스타일을 확인하고 필요한 범위만 수정한다.
- 정적 배포를 유지한다. 서버 런타임이 필요한 기능은 배포 방식과 함께 검토한다.
- `.next/`, `.contentlayer/`, `out/`, `dist/`, `node_modules/` 등 생성물을 직접 수정하거나 커밋하지 않는다.
- CI는 Bun을 사용하고 루트 `bun.lock`으로 잠금 파일을 통합 관리한다. 의존성 변경 시 루트 `bun.lock`을 함께 갱신하고 다른 패키지 관리자의 잠금 파일을 임의로 추가하지 않는다.
- 루트 `package.json`의 명령: `bun run dev`(포트폴리오+블로그 통합 개발 서버), `bun run dev:blog`, `bun run dev:portfolio`, `bun run lint`, `bun run test:portfolio`, `bun run build`, `bun run build:blog`, `bun run build:portfolio`, `bun run deploy`.
- 전체 정적 배포 결과는 루트 `bun run build`로 생성되는 `dist/`에서 확인한다.
- 글·코드 변경은 가능한 경우 루트에서 `bun run build`로 확인한다. 코드 변경 시 `bun run lint`도 확인한다.
- 문서 지침만 변경한 경우에는 내용과 diff 확인으로 검증한다.
- 의존성이나 실행 환경 문제로 검증하지 못하면 미검증 항목과 원인을 보고한다. 요청과 관계없는 업그레이드는 진행하지 않는다.

## Git

- 작업 전 상태를 확인하고 기존 사용자 변경을 보존한다.
- 요청에 해당하는 파일만 스테이징하고 커밋한다.
- 커밋·푸시는 사용자 요청이 있을 때 수행한다. `main`에 푸시하면 배포 워크플로가 실행된다.
- 강제 푸시나 이력 재작성은 명시적 요청 없이 수행하지 않는다.
