import { useState } from "react";
import { Download, PencilLine, Target } from "lucide-react";
import type { Feedback } from "@/lib/schema";
import type { ScoreSummary } from "@/lib/scoring";
import { reportStore } from "@/lib/storage";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "./SectionTitle";

export function RewriteMission({
  reportId,
  mission,
  summary,
  onRewrite,
  rewriteCostLabel,
  rewriteLabel = "다시 써서 제출하기",
  onSaveFile,
  no = "⑤",
}: {
  no?: string;
  reportId: string;
  mission: Feedback["rewriteMission"];
  summary: ScoreSummary;
  onRewrite: () => void;
  rewriteCostLabel: string;
  rewriteLabel?: string;
  /** 이 글을 파일로 저장 (다른 기기·다른 날에 2차 피드백을 받을 때) */
  onSaveFile?: () => void;
}) {
  const [checks, setChecks] = useState<boolean[][]>(() => reportStore.getChecklist(reportId));

  const toggle = (t: number, c: number) => {
    const next = mission.tasks.map((task, ti) => task.selfCheck.map((_, ci) => checks[ti]?.[ci] ?? false));
    next[t]![c] = !next[t]![c];
    setChecks(next);
    reportStore.setChecklist(reportId, next);
  };

  const total = mission.tasks.reduce((s, t) => s + t.selfCheck.length, 0);
  const done = mission.tasks.reduce((s, t, ti) => s + t.selfCheck.filter((_, ci) => checks[ti]?.[ci]).length, 0);

  return (
    <section>
      <SectionTitle no={no} title="Rewrite 미션" sub={`체크 ${done}/${total}`} />
      <div className="flex flex-col gap-2">
        <div className="grid gap-2 sm:grid-cols-2 printing:grid-cols-2">
          {mission.tasks.map((task, ti) => {
            const item = summary.items.find((i) => i.key === task.targetKey);
            return (
              <Card key={ti} className={mission.tasks.length === 3 && ti === 2 ? "sm:col-span-2 printing:col-span-2" : ""}>
                <CardContent className="p-3">
                  <p className="mb-0.5 flex items-center gap-1 text-xs font-semibold">
                    <Target className="size-3.5 text-redpen" aria-hidden />
                    미션 {ti + 1} · {item?.label ?? task.targetKey}
                    {item && <span className="font-normal text-muted-foreground tabular-nums">({item.score}/{item.max})</span>}
                  </p>
                  <p className="mb-1.5 text-xs leading-snug">{task.instruction}</p>
                  <ul className="flex flex-col gap-0.5">
                    {task.selfCheck.map((label, ci) => {
                      const id = `chk-${reportId}-${ti}-${ci}`;
                      return (
                        <li key={ci}>
                          <label htmlFor={id} className="flex cursor-pointer items-start gap-1.5 text-xs">
                            <input id={id} type="checkbox" className="mt-0.5 size-3.5 accent-[var(--redpen)]" checked={checks[ti]?.[ci] ?? false} onChange={() => toggle(ti, ci)} />
                            <span className={checks[ti]?.[ci] ? "text-muted-foreground line-through" : ""}>{label}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="border-redpen/40 bg-red-50/40 dark:bg-red-950/20">
          <CardContent className="p-3">
            <p className="mb-1 text-xs font-semibold text-redpen">✍️ 영어 선생님 코멘트</p>
            <p className="whitespace-pre-line text-sm leading-relaxed">{mission.teacherComment}</p>
          </CardContent>
        </Card>

        <div className="no-print flex flex-col items-start gap-1 pt-2">
          <div className="flex flex-wrap gap-2">
            <Button variant="redpen" size="lg" onClick={onRewrite}>
              <PencilLine /> {rewriteLabel} <span className="text-xs font-normal opacity-90">({rewriteCostLabel})</span>
            </Button>
            {onSaveFile && (
              <Button variant="outline" size="lg" onClick={onSaveFile}>
                <Download /> 이 글 파일로 저장
              </Button>
            )}
          </div>
          <span className="text-xs text-muted-foreground">
            지금 글이 채워진 편집기로 이동해요. 고친 글을 제출하면 새 리포트에서 점수가 얼마나 올랐는지 비교해 드려요. 나중에 다른 기기나 다른 날에 이어서 하려면 “이 글 파일로 저장”을 눌러 두세요 (글쓰기 → 2차 피드백 → 파일에서 불러오기).
          </span>
        </div>
      </div>
    </section>
  );
}
