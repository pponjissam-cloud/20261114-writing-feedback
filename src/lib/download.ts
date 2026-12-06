import type { StoredReport } from "@/lib/storage";
import { versionLabel } from "@/lib/report";

/** JSON 데이터를 파일로 내려받는다 */
export function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** 예: "김민지-Should students have homework-1차.json" */
export function reportFileName(report: Pick<StoredReport, "topic" | "studentName" | "version">): string {
  const clean = (s: string) => s.replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
  const parts = [report.studentName, report.topic || "essay"].map((s) => clean(s ?? "")).filter(Boolean);
  return `${parts.join("-")}-${versionLabel(report.version)}.json`;
}
