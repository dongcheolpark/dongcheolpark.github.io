# 박동철 포트폴리오와 기술 블로그

Bun Workspaces 기반 모노레포에서 두 앱을 함께 관리합니다.

| 앱 | 소스 | GitHub Pages 경로 |
| --- | --- | --- |
| 포트폴리오 (React) | `portfolio/` | `/`, `/work/<slug>/` |
| 기술 블로그 | `blog/` | `/blog/`, `/posts/<slug>` |

프로젝트 문구는 `portfolio/cases.mjs`에서, 블로그 글은 `blog/posts/`에서 관리합니다.

## 주요 명령

저장소 루트에서 실행합니다.

```sh
bun install          # 전체 워크스페이스 의존성 설치
bun run dev          # 블로그 개발 서버 실행
bun run lint         # 블로그 린트 실행
bun run build        # 블로그·포트폴리오 빌드 후 dist/에 통합
bun run deploy       # 린트·빌드 검증 후 main 푸시 (GitHub Actions 자동 배포)
```

GitHub Actions(`.github/workflows/nextjs.yml`)도 동일하게 `bun install --frozen-lockfile`과 `bun run build`로 `dist/`를 생성해 GitHub Pages에 배포합니다.
