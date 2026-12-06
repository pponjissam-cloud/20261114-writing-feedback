import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { FolderOpen, History } from "lucide-react";
import { useReports } from "@/hooks/useReports";
import { reportStore, type StoredReport } from "@/lib/storage";
import { summaryOf, versionLabel } from "@/lib/report";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";

const fmt = (ms: number) => new Date(ms).toLocaleDateString("ko-KR", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

/** 2차 피드백: 저장된 이전 글(또는 파일로 저장해 둔 글)을 골라 불러온다 */
export function PreviousEssayPicker({ selected, missingId, onSelect }: { selected: StoredReport | null; missingId?: string | null; onSelect: (id: string) => void }) {
  const reports = useReports();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ tone: "info" | "destructive"; text: string } | null>(null);
  const summary = useMemo(() => (selected ? summaryOf(selected) : null), [selected]);

  const importFile = async (file: File) => {
    try {
      const { ids } = reportStore.importAll(JSON.parse(await file.text()));
      const imported = ids.map((id) => reportStore.get(id)).filter((r): r is StoredReport => !!r).sort((a, b) => b.createdAt - a.createdAt);
      const pick = imported[0];
      if (!pick) throw new Error("파일에 불러올 글이 없어요.");
      onSelect(pick.id);
      setMessage({ tone: "info", text: `파일에서 "${pick.topic || "(주제 없음)"}" (${versionLabel(pick.version)}, ${pick.total}점)을 불러왔어요.` });
    } catch (e) {
      setMessage({
        tone: "destructive",
        text: e instanceof SyntaxError ? "파일을 읽을 수 없어요. 이 앱에서 저장한 JSON 파일인지 확인해 주세요." : (e as Error).message,
      });
    }
  };

  const fileButton = (
    <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
      <FolderOpen /> 파일에서 불러오기
    </Button>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="size-5 text-redpen" aria-hidden /> 불러올 이전 글
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {missingId && !selected && (
          <Alert variant="warning">
            <AlertDescription>선택했던 이전 글을 이 브라우저에서 찾을 수 없어요. 목록에서 다시 고르거나 파일에서 불러와 주세요.</AlertDescription>
          </Alert>
        )}

        {reports.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="previous-essay">저장된 글</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                id="previous-essay"
                className="h-9 w-full min-w-0 flex-1 truncate rounded-md border border-input bg-card px-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                value={selected?.id ?? ""}
                onChange={(e) => e.target.value && onSelect(e.target.value)}
              >
                <option value="">— 피드백 받았던 글을 고르세요 —</option>
                {reports.map((r) => (
                  <option key={r.id} value={r.id}>
                    {versionLabel(r.version)} · {r.topic || "(주제 없음)"}
                    {r.studentName ? ` · ${r.studentName}` : ""} · {r.total}점 · {fmt(r.createdAt)}
                  </option>
                ))}
              </select>
              {fileButton}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-2">
            <p className="text-sm text-muted-foreground">이 브라우저에 저장된 글이 없어요. 먼저 1차 피드백을 받거나, 리포트에서 “파일로 저장”해 둔 글을 불러오세요.</p>
            {fileButton}
          </div>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="저장해 둔 글 파일 선택"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importFile(f);
            e.target.value = "";
          }}
        />

        {message && (
          <Alert variant={message.tone}>
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        {selected && summary && (
          <div className="rounded-md border bg-muted/40 p-3 text-sm" data-testid="previous-preview">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <strong>
                {versionLabel(selected.version)} 점수 <span className="tabular-nums text-redpen">{selected.total}</span> / {summary.maxTotal}점
              </strong>
              <Link className="text-xs underline" to={`/report/${selected.id}`}>
                이전 리포트 전체 보기
              </Link>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {summary.items.map((i) => (
                <Badge key={i.key} variant="outline" className="tabular-nums">
                  {i.label} <strong className="ml-1">{i.score}</strong>/{i.max}
                </Badge>
              ))}
            </div>
            <p className="mt-3 text-xs font-semibold">지난번 Rewrite 미션</p>
            <ul className="mt-1 list-disc pl-5 text-xs leading-relaxed">
              {selected.feedback.rewriteMission.tasks.map((t, i) => (
                <li key={i}>{t.instruction}</li>
              ))}
            </ul>
            <details className="mt-2">
              <summary className="cursor-pointer text-xs font-semibold text-primary">이전 글 보기</summary>
              <p className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap rounded border bg-card p-2 font-essay leading-7">{selected.essay}</p>
            </details>
            <p className="mt-2 text-xs text-muted-foreground">아래 편집기에 이전 글을 불러왔어요. 미션을 보면서 고친 뒤 제출하세요.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
