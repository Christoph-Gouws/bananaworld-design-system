import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// CR-DESIGN-SYSTEM-017 (independent acceptance tests, written from the approved plan §2.3 / §2.4).
// On 2026-10-09 Docker Hub refused anonymous pulls and the Docker-image Semgrep action was one of the
// refused pulls. The SAST job must now install semgrep without Docker, scan with the SAME three rule
// packs, still FAIL the PR on a finding, use no login secret, and keep its job name byte-identical so
// the branch ruleset's required check still matches. The five checks the owner will mark required
// must all still exist under their exact names and run on every pull request to main.
//
// No YAML parser is a declared dependency of this repo, so workflows are read by their line structure.

const workflowsDir = resolve(__dirname, "../../.github/workflows");
const read = (p: string): string => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const ci = read(resolve(workflowsDir, "ci.yml"));
const allWorkflows = readdirSync(workflowsDir)
  .filter((f) => /\.ya?ml$/.test(f))
  .map((f) => ({ file: f, text: read(resolve(workflowsDir, f)) }));

/** Drop whole-line and trailing YAML comments, so a comment that mentions the old action is not mistaken for using it. */
const stripComments = (src: string): string =>
  src
    .split("\n")
    .filter((line) => !/^\s*#/.test(line))
    .map((line) => line.replace(/\s+#.*$/, ""))
    .join("\n");

/** Jobs under the top-level `jobs:` key, keyed by job id, each as its comment-stripped text. */
function jobs(src: string): Map<string, string> {
  const lines = stripComments(src).split("\n");
  const start = lines.findIndex((l) => /^jobs:\s*$/.test(l));
  const out = new Map<string, string>();
  if (start < 0) return out;
  let id: string | null = null;
  let body: string[] = [];
  const flush = (): void => {
    if (id) out.set(id, body.join("\n"));
  };
  for (const line of lines.slice(start + 1)) {
    if (/^\S/.test(line)) break;
    const head = /^ {2}([A-Za-z0-9_-]+):\s*$/.exec(line);
    if (head) {
      flush();
      id = head[1]!;
      body = [line];
    } else if (id) body.push(line);
  }
  flush();
  return out;
}

const jobName = (body: string): string | undefined => {
  const m = /^ {4}name:\s*(.+?)\s*$/m.exec(body);
  return m ? m[1]!.replace(/^["']|["']$/g, "") : undefined;
};

const ciJobs = jobs(ci);
const sast = ciJobs.get("sast") ?? "";

describe("CR-DESIGN-SYSTEM-017 — SAST runs without Docker Hub", () => {
  it("AC-3 the job id `sast` and its name `SAST — Semgrep CE` are kept byte-identical (ruleset context)", () => {
    expect(ciJobs.has("sast"), "ci.yml has no `sast` job").toBe(true);
    expect(jobName(sast)).toBe("SAST — Semgrep CE");
  });

  it("AC-3 the Docker-image returntocorp/semgrep-action is gone from the SAST job", () => {
    expect(sast).not.toMatch(/returntocorp\//i);
    expect(sast).not.toMatch(/uses:\s*\S*semgrep-action/i);
  });

  it("AC-3 the SAST job pulls no container image (no docker://, container:, services:, docker run/pull)", () => {
    expect(sast).not.toMatch(/uses:\s*["']?docker:\/\//);
    expect(sast).not.toMatch(/^\s+container:/m);
    expect(sast).not.toMatch(/^\s+services:/m);
    expect(sast).not.toMatch(/\bdocker\s+(run|pull)\b/);
  });

  it("AC-3 semgrep is installed with pip (no Docker)", () => {
    expect(sast).toMatch(/\bpip3?\s+install\b[^\n]*\bsemgrep\b/);
  });

  it("AC-3 the scan uses the SAME three rule packs as before", () => {
    expect(sast).toMatch(/\bsemgrep\s+(scan\b|--config\b)/);
    for (const pack of ["p/typescript", "p/react", "p/security-audit"]) {
      expect(sast, `rule pack ${pack} missing`).toContain(pack);
    }
  });

  it("AC-3 a finding still FAILS the job (--error), and nothing swallows the failure", () => {
    expect(sast).toMatch(/\s--error\b/);
    expect(sast).not.toMatch(/continue-on-error:\s*true/);
    expect(sast).not.toMatch(/\|\|\s*true\b/);
    expect(sast).not.toMatch(/\|\|\s*exit\s+0\b/);
    expect(sast).not.toMatch(/^ {4}if:/m);
  });

  it("AC-3 no login secret is used to scan (no secrets.*, no SEMGREP_APP_TOKEN)", () => {
    expect(sast).not.toMatch(/secrets\./);
    expect(sast).not.toMatch(/SEMGREP_APP_TOKEN/);
  });

  it("AC-3 the SAST job's permissions are unchanged (contents: read, security-events: write)", () => {
    expect(sast).toMatch(/^\s+contents:\s*read\s*$/m);
    expect(sast).toMatch(/^\s+security-events:\s*write\s*$/m);
  });

  it("AC-3 no workflow in the repo still uses the Docker-Hub semgrep action or a docker:// step", () => {
    for (const { file, text } of allWorkflows) {
      const code = stripComments(text);
      expect(code, `${file} still uses returntocorp/`).not.toMatch(/returntocorp\//i);
      expect(code, `${file} has a docker:// step`).not.toMatch(/uses:\s*["']?docker:\/\//);
    }
  });

  it("AC-3 any container image a workflow names comes from a named registry, never anonymous Docker Hub", () => {
    // A bare image like `postgres:16` or `library/postgres` resolves to Docker Hub. The approved
    // mirror form is e.g. public.ecr.aws/docker/library/postgres:<tag>. (This repo has no service
    // container today; the guard keeps one from arriving on Docker Hub.)
    for (const { file, text } of allWorkflows) {
      for (const m of stripComments(text).matchAll(/^[ \t]*(?:image|container):[ \t]*["']?([^\s"'{}]+)["']?[ \t]*$/gm)) {
        const ref = m[1]!;
        const host = ref.split("/")[0]!;
        expect(ref.includes("/") && /[.:]/.test(host) && host !== "docker.io", `${file}: ${ref} pulls from Docker Hub`).toBe(true);
      }
    }
  });
});

describe("CR-DESIGN-SYSTEM-017 — the five required checks exist and run on every PR", () => {
  const required = [
    "Typecheck",
    "Test — pricing & sales-order engines",
    "Dependency Audit",
    "SAST — Semgrep CE",
    "Secret Scanner — Gitleaks",
  ];

  it("AC-4 the PR Check Suite runs on pull requests to main", () => {
    const code = stripComments(ci);
    expect(code).toMatch(/^on:\s*$/m);
    expect(code).toMatch(/^ {2}pull_request:\s*$/m);
    expect(code).toMatch(/^ {4}branches:\s*\[\s*main\s*\]\s*$/m);
  });

  for (const name of required) {
    it(`AC-4 check "${name}" exists under that exact name and is not conditionally skipped`, () => {
      const hits = [...ciJobs.entries()].filter(([, body]) => jobName(body) === name);
      expect(hits.length, `no ci.yml job is named exactly "${name}"`).toBe(1);
      const body = hits[0]![1];
      // A job-level `if:` can make a required check "skipped", which GitHub counts as passing.
      expect(body, `"${name}" has a job-level if:`).not.toMatch(/^ {4}if:/m);
      expect(body).not.toMatch(/continue-on-error:\s*true/);
    });
  }

  it("AC-4 the Test check really runs the suite (pnpm test after a frozen install)", () => {
    const test = [...ciJobs.values()].find((b) => jobName(b) === "Test — pricing & sales-order engines") ?? "";
    expect(test).toMatch(/run:\s*pnpm install --frozen-lockfile/);
    expect(test).toMatch(/run:\s*pnpm test\s*$/m);
  });

  it("AC-4 the Dependency Audit is not weakened (still --prod at --audit-level=high)", () => {
    const audit = [...ciJobs.values()].find((b) => jobName(b) === "Dependency Audit") ?? "";
    expect(audit).toMatch(/pnpm audit --prod --audit-level=high|pnpm (run )?audit:deps/);
  });

  it("AC-4 the Typecheck check still runs pnpm typecheck", () => {
    const tc = [...ciJobs.values()].find((b) => jobName(b) === "Typecheck") ?? "";
    expect(tc).toMatch(/run:\s*pnpm typecheck\s*$/m);
  });

  it("AC-4 the Gitleaks check still runs gitleaks over full history", () => {
    const gl = [...ciJobs.values()].find((b) => jobName(b) === "Secret Scanner — Gitleaks") ?? "";
    expect(gl).toMatch(/uses:\s*gitleaks\/gitleaks-action@/);
    expect(gl).toMatch(/fetch-depth:\s*0/);
  });
});
