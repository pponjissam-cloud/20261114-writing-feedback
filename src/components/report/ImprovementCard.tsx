import { ArrowDown, ArrowRight, ArrowUp, Minus, TrendingUp } from "lucide-react";
import type { ScoreSummary } from "@/lib/scoring";
import type { StoredReport } from "@/lib/storage";
import { versionLabel } from "@/lib/report";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function Change({ value }: { value: number }) {
  const Icon = value > 0 ? ArrowUp : value < 0 ? ArrowDown : Minus;
  return (
    <span className={cn("inline-flex items-center gap-0.5 font-semibold tabular-nums", value > 0 ? "text-emerald-600 dark:text-emerald-400" : value < 0 ? "text-redpen" : "text-muted-foreground")}>
      <Icon className="size-3.5" aria-hidden />
      {value > 0 ? `+${value}` : value === 0 ? "0" : value}
    </span>
  );
}

/** 2차 이상 리포트 맨 위: 이전 글과 비교한 점수 향상 결과 (화면 전용, 인쇄는 ① 평가 결과의 변화 표시로 대신) */
export function ImprovementCard({
  report,
  summary,
  parent,
  prevSummary,
  chain,
}: {
  report: StoredReport;
  summary: ScoreSummary;
  parent: StoredReport;
  prevSummary: ScoreSummary;
  /** 같은 글의 모든 차수 (오래된 순) */
  chain: StoredReport[];
}) {
  const diff = summary.total - prevSummary.total;
  const pv = versionLabel(parent.version);
  const cv = versionLabel(report.version);

  return (
    <section className="no-print" aria-labelledby="sec-improve">
      <Card className="border-emerald-300 dark:border-emerald-800">
        <CardContent className="flex flex-col gap-4 p-5">
          <h2 id="sec-improve" className="flex items-center gap-2 text-lg font-bold">
            <TrendingUp className="size-5 text-emerald-600" aria-hidden /> 점수 향상 결과
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-24 rounded-lg border px-4 py-2 text-center">
              <p className="text-xs font-semibold text-muted-foreground">{pv} 글</p>
              <p className="font-essay text-4xl font-bold tabular-nums">{prevSummary.total}</p>
            </div>
            <ArrowRight className="size-6 text-muted-foreground" aria-hidden />
            <div className="min-w-24 rounded-lg border-2 border-emerald-500 bg-emerald-50 px-4 py-2 text-center dark:bg-emerald-950/40">
              <p className="text-xs font-semibold text-muted-foreground">{cv} 글</p>
              <p className="font-essay text-4xl font-bold tabular-nums" data-testid="improve-current">
                {summary.total}
              </p>
            </div>
            <span
              className={cn(
                "rounded-full px-4 py-1.5 text-lg font-bold",
                diff > 0 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300" : diff < 0 ? "bg-red-100 text-redpen dark:bg-red-950/50" : "bg-muted text-muted-foreground",
              )}
              data-testid="improve-diff"
            >
              {diff > 0 ? `+${diff}점 향상!` : diff < 0 ? `${diff}점` : "점수 변화 없음"}
            </span>
          </div>

          {chain.length > 2 && (
            <p className="text-sm text-muted-foreground">
              점수 흐름: {chain.map((r) => `${versionLabel(r.version)} ${r.total}점`).join(" → ")}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="py-2 pr-2 font-semibold">항목</th>
                  <th className="px-2 py-2 text-right font-semibold">{pv}</th>
                  <th className="px-2 py-2 text-right font-semibold">{cv}</th>
                  <th className="px-2 py-2 text-right font-semibold">변화</th>
                  <th className="hidden w-2/5 py-2 pl-3 sm:table-cell" aria-label="비교 막대" />
                </tr>
              </thead>
              <tbody>
                {summary.items.map((item) => {
                  const prev = prevSummary.items.find((p) => p.key === item.key);
                  const before = prev?.score ?? 0;
                  return (
                    <tr key={item.key} className="border-b last:border-0">
                      <td className="py-2 pr-2">
                        <span className="font-medium">{item.label}</span> <span className="text-xs text-muted-foreground">/{item.max}</span>
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">{before}</td>
                      <td className="px-2 py-2 text-right font-semibold tabular-nums">{item.score}</td>
                      <td className="px-2 py-2 text-right">
                        <Change value={item.score - before} />
                      </td>
                      <td className="hidden py-2 pl-3 sm:table-cell">
                        <div className="flex flex-col gap-1" aria-hidden>
                          <div className="h-1.5 rounded-full bg-muted-foreground/30" style={{ width: `${(before / item.max) * 100}%` }} />
                          <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${(item.score / item.max) * 100}%` }} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-t-2 border-foreground/70 bg-muted/50 font-semibold">
                  <td className="py-2 pr-2">총점 <span className="text-xs font-normal text-muted-foreground">/{summary.maxTotal}</span></td>
                  <td className="px-2 py-2 text-right tabular-nums">{prevSummary.total}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{summary.total}</td>
                  <td className="px-2 py-2 text-right">
                    <Change value={diff} />
                  </td>
                  <td className="hidden sm:table-cell" />
                </tr>
              </tbody>
            </table>
            <p className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><span className="inline-block h-1.5 w-4 rounded-full bg-muted-foreground/30" /> {pv}</span>
              <span className="flex items-center gap-1"><span className="inline-block h-1.5 w-4 rounded-full bg-emerald-500" /> {cv}</span>
            </p>
          </div>

          <details>
            <summary className="cursor-pointer text-sm font-semibold text-primary">
              {pv} 글과 {cv} 글 나란히 보기
            </summary>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {[
                [pv, parent.essay],
                [cv, report.essay],
              ].map(([label, text]) => (
                <div key={label}>
                  <p className="mb-1 text-xs font-semibold text-muted-foreground">{label} 글</p>
                  <p className="max-h-96 overflow-auto whitespace-pre-wrap rounded-md border bg-card p-3 font-essay leading-7">{text}</p>
                </div>
              ))}
            </div>
          </details>
        </CardContent>
      </Card>
    </section>
  );
}
