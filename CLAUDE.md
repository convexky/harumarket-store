# 하루마켓 스토어 — 작업 안내

@AGENTS.md

## 이 리포에 대해

생활용품 쇼핑몰 "하루마켓"의 Next.js 웹사이트. 교육용 데모이며, 개발 이력은 AI 에이전트 역할극으로 만들어졌다 (README 참고).

## 명령어

- `npm ci` — 의존성 설치
- `npm run dev` — 개발 서버 (http://localhost:3000)
- `npm test` — Vitest 단위 테스트
- `npm run typecheck` — TypeScript 타입 검사
- `npm run lint` — ESLint
- `npm run build` — 운영 빌드

변경을 마치면 `npm run lint && npm run typecheck && npm test`가 모두 통과해야 한다. CI도 같은 검사를 한다.

## 코드 규칙

- 소스는 `src/` 아래. 페이지는 `src/app/`, 공용 로직은 `src/lib/`, UI 조각은 `src/components/`.
- 금액은 원화 정수(원)로 다룬다. 표시는 `src/lib/format.ts`의 `formatKRW`를 쓴다.
- 새 로직에는 같은 폴더에 `*.test.ts` 단위 테스트를 둔다.
- 화면 문구, 코드 주석, 테스트 이름, 오류 메시지는 한국어로 쓴다. 변수·함수 이름은 영어.
- 이미지에는 반드시 대체 텍스트(alt)를 넣는다.
- 비밀값(API 키, DB 주소)은 코드에 넣지 않는다. 환경변수로만 읽는다.

## 브랜치와 커밋

개발·테스트·배포의 원칙과 규칙은 [개발-정책.md](개발-정책.md)를 따른다. 정책을 바꾸면 그 문서의 정책 값과 실제 설정을 함께 고친다 (`npm run check:policy`).

- `main`에 직접 푸시하지 않는다. 브랜치 → 풀 리퀘스트 → 승인 1명 → 머지.
- 브랜치 이름: `feature/…`, `fix/…`, `hotfix/…`, `infra/…`, `chore/…`
- 커밋 메시지: Conventional Commits (`feat:`, `fix:`, `test:`, `chore:`, `ci:`, `docs:`)
- 풀 리퀘스트 본문에 관련 이슈를 `Closes #번호` 또는 `Fixes #번호`로 적는다.

## 배포

- 풀 리퀘스트마다 Vercel 프리뷰 주소가 생긴다 (스테이징 역할).
- `main`에 머지되면 GitHub Actions가 운영 배포를 준비하고, `production` 환경 승인 후 배포한다.
