import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { WeekStats } from "@/types";

interface WeekProgressProps {
  stats: WeekStats;
}

export function WeekProgress({ stats }: WeekProgressProps) {
  const { completedSessions, totalSessions, completionRate, runKm } = stats;
  const targetKm = 62.5; // midpoint of 55-70 target range

  return (
    <div className="flex flex-col gap-4">
      {/* Completion */}
      <ProgressBar
        value={completionRate}
        label="Sessions completed"
        sublabel={`${completedSessions} / ${totalSessions}`}
        color="orange"
      />

      {/* Run volume */}
      <ProgressBar
        value={runKm}
        max={70}
        label="Weekly run volume"
        sublabel={`${runKm} km`}
        color={runKm > 70 ? "red" : runKm >= 55 ? "green" : "blue"}
      />

      {/* Volume target indicator */}
      <div className="flex items-center justify-between text-xs text-gray-600">
        <span>0 km</span>
        <span className="text-gray-500">Target: 55–70 km</span>
        <span>70 km</span>
      </div>

      {/* Compliance score */}
      <div className="flex items-center justify-between pt-1 border-t border-gray-800/60">
        <span className="text-xs text-gray-500">Week compliance</span>
        <span
          className={cn(
            "text-sm font-bold tabular-nums",
            completionRate >= 85 ? "text-green-400" : completionRate >= 60 ? "text-amber-400" : "text-red-400"
          )}
        >
          {Math.round(completionRate)}%
        </span>
      </div>
    </div>
  );
}
