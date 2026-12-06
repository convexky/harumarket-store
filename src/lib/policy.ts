// 개발 정책 문서(개발-정책.md)의 "정책 값"을 읽고, 실제 설정 파일과 어긋나는 곳을 찾는다.
// 문서만 고치고 설정을 안 바꾸거나, 설정만 바꾸고 문서를 안 고치면 CI의 단위 테스트가 실패한다.

export type PolicyValues = {
  required_checks: string[];
  required_approvals: number;
  enforce_admins: boolean;
  merge_method: "rebase" | "squash" | "merge";
  production_approval: boolean;
};

export type RepoFiles = {
  /** .github/workflows 아래 파일 이름 → 내용 */
  workflows: Record<string, string>;
  /** 작업 안내 (CLAUDE.md) */
  guide: string;
  /** PR 템플릿 (.github/pull_request_template.md) */
  template: string;
};

const BLOCK = /```yaml policy-values\n([\s\S]*?)```/g;

/** 정책 문서에서 정책 값 블록을 읽는다. 블록은 정확히 하나여야 한다. */
export function parsePolicyValues(markdown: string): PolicyValues {
  const blocks = [...markdown.matchAll(BLOCK)];
  if (blocks.length !== 1) {
    throw new Error(`정책 값 블록이 정확히 하나여야 합니다 (지금 ${blocks.length}개)`);
  }
  const values: Record<string, unknown> = {};
  for (const line of blocks[0][1].split("\n")) {
    const m = line.match(/^(\w+):\s*(.+?)\s*$/);
    if (!m) continue;
    const raw = m[2];
    try {
      values[m[1]] = JSON.parse(raw);
    } catch {
      values[m[1]] = raw; // rebase처럼 따옴표 없는 글자
    }
  }
  for (const key of ["required_checks", "required_approvals", "enforce_admins", "merge_method", "production_approval"]) {
    if (!(key in values)) throw new Error(`정책 값에 ${key}가 없습니다`);
  }
  return values as PolicyValues;
}

/** 워크플로에 정의된 작업(job) 이름 목록 */
export function jobNames(workflow: string): string[] {
  return [...workflow.matchAll(/^ {4}name:\s*(.+?)\s*$/gm)].map((m) => m[1].replace(/^["']|["']$/g, ""));
}

/** 정책 값과 실제 파일이 어긋나는 곳을 사람이 읽을 문장으로 돌려준다. 빈 배열이면 일치. */
export function checkPolicy(policy: PolicyValues, files: RepoFiles): string[] {
  const problems: string[] = [];
  const jobs = Object.values(files.workflows).flatMap(jobNames);
  for (const check of policy.required_checks) {
    if (!jobs.includes(check)) {
      problems.push(`필수 검사 "${check}"를 실행하는 워크플로 작업이 없습니다`);
    }
  }
  if (policy.production_approval) {
    const deploy = Object.values(files.workflows).some((w) => /environment:\s*\n\s+name:\s*production/.test(w));
    if (!deploy) problems.push("운영 배포 워크플로에 production 환경 승인이 없습니다");
  }
  if (!files.guide.includes(`승인 ${policy.required_approvals}명`)) {
    problems.push(`작업 안내(CLAUDE.md)에 "승인 ${policy.required_approvals}명"이 없습니다`);
  }
  if (!files.guide.includes("개발-정책.md")) {
    problems.push("작업 안내(CLAUDE.md)가 개발-정책.md를 가리키지 않습니다");
  }
  if (!files.template.includes("리뷰 지적 반영")) {
    problems.push('PR 템플릿(.github/pull_request_template.md)에 "리뷰 지적 반영" 항목이 없습니다');
  }
  return problems;
}
