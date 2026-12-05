# 하루마켓 온라인 스토어

생활용품 쇼핑몰 "하루마켓"의 웹사이트입니다. 디지털 광고 에이전시 "브릿지애드" 개발팀이 만들고 운영합니다.

> **안내: 이 리포는 교육용 데모입니다.**
> 하루마켓, 브릿지애드, 등장하는 담당자는 모두 가상입니다. 이 리포의 이슈, 커밋, 풀 리퀘스트, 리뷰, 배포 기록은
> 사람이 아니라 **AI 에이전트들의 역할극**으로 만들어졌습니다. 목적은 소프트웨어가 계획 → 개발 → 리뷰 → 테스트 → 배포 → 유지보수
> 단계를 거치며 GitHub에 어떻게 기록되는지 보여주는 것입니다.

## 팀

| 이름 | 역할 | GitHub |
| --- | --- | --- |
| 박준호 | 플랫폼 리드 · PM | 리포 소유자 계정 |
| 이서연 | 프로덕트 엔지니어 | 자동화용 머신 계정 |
| 김하늘 과장 (하루마켓) | 고객사 담당자 | `github-actions[bot]`이 대신 접수 |

## 기술 스택

- Next.js (App Router) + TypeScript + Tailwind CSS
- Vitest (단위 테스트)
- GitHub Actions (CI/CD), Vercel (호스팅)

## 로컬에서 실행하기

```bash
npm ci
npm run dev        # http://localhost:3000
npm test           # 단위 테스트
npm run typecheck  # 타입 검사
npm run lint       # 린트
```

## 일하는 방식

1. 모든 작업은 이슈에서 시작합니다. 고객 요청은 "고객 요청" 양식으로 접수됩니다.
2. `main`에서 브랜치를 만들어 작업합니다. 이름 규칙: `feature/…`, `fix/…`, `hotfix/…`, `infra/…`.
3. 풀 리퀘스트를 열면 자동 검사가 돌고, 동료 1명의 승인이 있어야 머지할 수 있습니다.
4. `main`에 머지되면 운영 배포가 승인 대기 상태가 되고, 승인 후 배포됩니다.
   - 풀 리퀘스트마다 Vercel 프리뷰 주소가 생기며, 스테이징 확인용으로 씁니다.
   - 운영 배포는 GitHub Actions(`운영 배포` 워크플로)로만 진행합니다. Vercel의 `main` 자동 배포는 `vercel.json`에서 꺼 두었습니다.
   - `production` 환경 승인자가 승인하면 Vercel CLI로 배포합니다. 필요한 Secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
