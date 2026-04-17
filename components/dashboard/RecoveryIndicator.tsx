import Link from "next/link";
import { cn } from "@/lib/utils";
import { assessReadiness, getReadinessBg, getReadinessColor, type RecoverySnapshot } from "@/lib/readiness";
import { Alert } from "@/components/ui/alert";

interface RecoveryIndicatorProps {
  snapshot: RecoverySnapshot | null;
  todaySessionTypes?: string[];
}

export function RecoveryIndicator({ snapshot, todaySessionTypes = [] }: RecoveryIndicatorProps) {
  if (!snapshot) {
    return (
      <div className="rounded-xl border border-gray-800/60 bg-gray-900/50 p-4">
        <p className="text-sm text-gray-500 mb-3">No recovery data logged today.</p>
        <Link
          href="/log"
          className="text-xs text-orange-400 hover:text-orange-300 font-medium"
        >
          Log recovery →
        </Link>
      </div>
    );
  }

  const result = assessReadiness(snapshot);
  const levelLabels = { green: "Ready", yellow: "Caution", red: "Overloaded" };
  const levelEmoji = { green: "●", yellow: "●", red: "●" };

  // Filter warnings relevant to today's sessions
  const relevantWarnings = result.warnings.filter(
    (w) =>
      !w.affectedSessionTypes ||
      w.affectedSessionTypes.some((t) => todaySessionTypes.includes(t))
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Readiness score */}
      <div className={cn("rounded-xl border p-4", getReadinessBg(result.level))}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className={cn("text-lg", getReadinessColor(result.level))}>
              {levelEmoji[result.level]}
            </span>
            <span className={cn("text-sm font-semibold", getReadinessColor(result.level))}>
              {levelLabels[result.level]}
            </span>
          </div>
          <span className={cn("text-xl font-bold tabular-nums", getReadinessColor(result.level))}>
            {result.score}
          </span>
        </div>
        <p className="text-xs text-gray-400">{result.recommendation}</p>
      </div>

      {/* Relevant warnings */}
      {relevantWarnings.slice(0, 2).map((w) => (
        <Alert key={w.code} variant={w.level === "danger" ? "danger" : w.level === "warning" ? "warning" : "info"} title={w.title}>
          {w.message}
        </Alert>
      ))}

      {/* Recovery metrics */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Sleep", value: snapshot.sleepHours ? `${snapshot.sleepHours.toFixed(1)}h` : "—", good: (snapshot.sleepHours ?? 0) >= 7 },
          { label: "Fatigue", value: snapshot.fatigue ?? "—", good: (snapshot.fatigue ?? 0) <= 5 },
          { label: "Soreness", value: snapshot.soreness ?? "—", good: (snapshot.soreness ?? 0) <= 5 },
        ].map((m) => (
          <div
            key={m.label}
            className="rounded-lg bg-gray-900/80 border border-gray-800/60 p-2.5 text-center"
          >
            <p className="text-xs text-gray-600 mb-1">{m.label}</p>
            <p className={cn("text-sm font-semibold", m.good ? "text-green-400" : "text-amber-400")}>
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <Link
        href="/log"
        className="text-xs text-gray-600 hover:text-gray-400 text-center"
      >
        Update today's recovery →
      </Link>
    </div>
  );
}
