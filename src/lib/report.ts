import type { ModelId } from "@/config/models";
import type { RubricKey } from "@/config/rubric";
import type { Feedback } from "@/lib/schema";
import { computeScores, snapshotRubric, type ScoreSummary } from "@/lib/scoring";
import type { StoredReport } from "@/lib/storage";
import type { PreviousAttempt } from "@/lib/llm/prompts";

export function newId(): string {
  return crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** 이 글을 고쳐 제출하면 몇 차 피드백이 되는지 (같은 그룹의 가장 높은 차수 + 1) */
export function nextVersion(parent: StoredReport | null | undefined, siblings: StoredReport[] = []): number {
  if (!parent) return 1;
  return Math.max(parent.version, ...siblings.filter((r) => r.groupId === parent.groupId).map((r) => r.version)) + 1;
}

/** 1 → "1차", 2 → "2차" … */
export function versionLabel(version: number): string {
  return `${version}차`;
}

/** 저장 시점에 한 번만 점수를 계산(배점 초과 경고 로그 포함)하고 루브릭을 함께 보관한다 */
export function buildReport(input: {
  modelId: ModelId;
  topic: string;
  essay: string;
  feedback: Feedback;
  parent?: StoredReport | null;
  siblings?: StoredReport[];
  mock?: boolean;
  inputMethod?: "typed" | "photo";
  studentName?: string;
  now?: number;
}): StoredReport {
  const rubric = snapshotRubric();
  const summary = computeScores(input.feedback.scores, rubric);
  const id = newId();
  const parent = input.parent ?? null;
  const groupId = parent?.groupId ?? id;
  const version = nextVersion(parent, input.siblings);
  return {
    id,
    createdAt: input.now ?? Date.now(),
    modelId: input.modelId,
    topic: input.topic.trim(),
    essay: input.essay,
    feedback: input.feedback,
    rubric,
    total: summary.total,
    groupId,
    parentId: parent?.id,
    version,
    mock: input.mock || undefined,
    inputMethod: input.inputMethod,
    studentName: input.studentName?.trim() || undefined,
  };
}

export function summaryOf(report: StoredReport): ScoreSummary {
  return computeScores(report.feedback.scores, report.rubric, () => {});
}

export function previousAttemptOf(report: StoredReport): PreviousAttempt {
  return { essay: report.essay, feedback: report.feedback, rubric: report.rubric, total: report.total };
}

export function rubricLabel(report: StoredReport, key: RubricKey): string {
  return report.rubric.find((r) => r.key === key)?.label ?? key;
}
