#!/usr/bin/env bash
set -euo pipefail

branch="$(git rev-parse --abbrev-ref HEAD)"
if [ "$branch" != "main" ]; then
  echo "오류: main 브랜치에서만 배포할 수 있습니다. (현재 브랜치: $branch)" >&2
  exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
  echo "오류: 커밋되지 않은 변경사항이 있습니다. 먼저 커밋한 뒤 다시 실행하세요." >&2
  git status --short >&2
  exit 1
fi

echo "==> 린트 및 전체 빌드 검증 중..."
bun run lint
bun run build

echo "==> 원격 저장소 상태 확인 중..."
git fetch origin main --quiet
behind="$(git rev-list --count HEAD..origin/main)"
if [ "$behind" -gt 0 ]; then
  echo "오류: origin/main에 반영되지 않은 커밋이 ${behind}개 있습니다. 먼저 pull/merge하세요." >&2
  exit 1
fi

ahead="$(git rev-list --count origin/main..HEAD)"
if [ "$ahead" -eq 0 ]; then
  echo "origin/main에 이미 최신 커밋이 반영되어 있습니다."
  exit 0
fi

echo "==> origin/main으로 ${ahead}개 커밋 푸시 중..."
git push origin main
echo "배포 요청 완료: GitHub Actions에서 GitHub Pages 배포가 진행됩니다."
