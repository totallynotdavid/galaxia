import type { Entry, LinkProblem, LinkReport } from "../types.ts";
import { entries } from "./entries.ts";
import report from "./links.json";

const { checked, problems } = report as LinkReport;
const byId = new Map(entries.map((entry) => [entry.id, entry]));

export type Finding = { entry: Entry; problem: LinkProblem };

/** A corrected or deleted entry drops its finding before the next check. */
export const findings: Finding[] = problems.flatMap((problem) => {
  const entry = byId.get(problem.id);
  return entry?.url === problem.url ? [{ entry, problem }] : [];
});

export const checkedOn = checked;

const dead = new Set(
  findings
    .filter(({ problem }) => problem.state === "dead")
    .map(({ entry }) => entry.id),
);

/** The entries a gallery shows. */
export const listed = entries.filter((entry) => !dead.has(entry.id));
