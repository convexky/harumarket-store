import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkPolicy, jobNames, parsePolicyValues, type PolicyValues } from "./policy";

const ROOT = join(__dirname, "..", "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

const POLICY: PolicyValues = {
  required_checks: ["lint · typecheck · test · build", "e2e"],
  required_approvals: 1,
  enforce_admins: true,
  merge_method: "rebase",
  production_approval: true,
};

const CI = "jobs:\n  ci:\n    name: lint · typecheck · test · build\n";
const QA = "jobs:\n  e2e:\n    name: e2e\n";
const DEPLOY = "jobs:\n  deploy:\n    name: Vercel 운영 배포\n    environment:\n      name: production\n";
const TEMPLATE = "## 변경 내용\n\n## 리뷰 지적 반영\n";
const GUIDE = "브랜치 → 풀 리퀘스트 → 승인 1명 → 머지. 규칙은 개발-정책.md를 따른다.";

describe("정책 값 읽기", () => {
  it("문서의 정책 값 블록을 읽는다", () => {
    const md = "# 정책\n\n```yaml policy-values\n" +
      'required_checks: ["a", "e2e"]\nrequired_approvals: 1\nenforce_admins: true\nmerge_method: rebase\nproduction_approval: true\n```\n';
    expect(parsePolicyValues(md)).toEqual({ ...POLICY, required_checks: ["a", "e2e"] });
  });

  it("블록이 없거나 두 개면 오류", () => {
    expect(() => parsePolicyValues("# 정책")).toThrow("정확히 하나");
    const one = "```yaml policy-values\nrequired_approvals: 1\n```\n";
    expect(() => parsePolicyValues(one + one)).toThrow("정확히 하나");
  });

  it("빠진 값이 있으면 오류", () => {
    expect(() => parsePolicyValues("```yaml policy-values\nrequired_approvals: 1\n```\n")).toThrow("required_checks");
  });
});

describe("정책과 설정 대조", () => {
  it("작업 이름을 읽는다 (단계 이름은 제외)", () => {
    expect(jobNames("jobs:\n  ci:\n    name: 검사\n    steps:\n      - name: 설치\n")).toEqual(["검사"]);
  });

  it("모두 맞으면 문제가 없다", () => {
    expect(checkPolicy(POLICY, { workflows: { "ci.yml": CI, "qa.yml": QA, "deploy.yml": DEPLOY }, guide: GUIDE, template: TEMPLATE })).toEqual([]);
  });

  it("필수 검사 작업이 없으면 알려 준다", () => {
    const problems = checkPolicy(POLICY, { workflows: { "ci.yml": CI, "deploy.yml": DEPLOY }, guide: GUIDE, template: TEMPLATE });
    expect(problems).toEqual(['필수 검사 "e2e"를 실행하는 워크플로 작업이 없습니다']);
  });

  it("운영 배포 승인이 없으면 알려 준다", () => {
    const problems = checkPolicy(POLICY, { workflows: { "ci.yml": CI, "qa.yml": QA }, guide: GUIDE, template: TEMPLATE });
    expect(problems).toContain("운영 배포 워크플로에 production 환경 승인이 없습니다");
  });

  it("작업 안내의 승인 수가 다르면 알려 준다", () => {
    const problems = checkPolicy({ ...POLICY, required_approvals: 2 }, { workflows: { "ci.yml": CI, "qa.yml": QA, "deploy.yml": DEPLOY }, guide: GUIDE, template: TEMPLATE });
    expect(problems).toEqual(['작업 안내(CLAUDE.md)에 "승인 2명"이 없습니다']);
  });

  it("PR 템플릿에 리뷰 지적 반영 항목이 없으면 알려 준다", () => {
    const problems = checkPolicy(POLICY, {
      workflows: { "ci.yml": CI, "qa.yml": QA, "deploy.yml": DEPLOY },
      guide: GUIDE,
      template: "## 변경 내용\n\n## 관련 이슈\n",
    });
    expect(problems).toEqual(['PR 템플릿(.github/pull_request_template.md)에 "리뷰 지적 반영" 항목이 없습니다']);
  });
});

describe("실제 리포", () => {
  it("개발-정책.md의 정책 값이 실제 워크플로·작업 안내와 맞는다", () => {
    const workflows = Object.fromEntries(
      readdirSync(join(ROOT, ".github/workflows"))
        .filter((f) => f.endsWith(".yml"))
        .map((f) => [f, read(`.github/workflows/${f}`)]),
    );
    expect(checkPolicy(parsePolicyValues(read("개발-정책.md")), { workflows, guide: read("CLAUDE.md"), template: read(".github/pull_request_template.md") })).toEqual([]);
  });
});
