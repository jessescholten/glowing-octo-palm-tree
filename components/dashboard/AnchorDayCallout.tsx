import Link from "next/link";
import { cn, formatDate, formatDuration } from "@/lib/utils";
import type { WorkoutSessionWithRelations } from "@/types";

interface AnchorDayCalloutProps {
  session: WorkoutSessionWithRelations;
  daysUntil: number;
}

export function AnchorDayCallout({ session, daysUntil }: AnchorDayCalloutProps) {
  const isToday = daysUntil === 0;
  const isCompleted = session.status === "completed";
  const isMissed = session.status === "skipped";

  return (
    <Link href={`/session/${session.id}`}>
      <div
        className={cn(
          "relative rounded-xl border p-4 transition-all hover:border-orange-500/40 overflow-hidden",
          isCompleted
            ? "border-green-500/30 bg-green-500/5"
            : isMissed
            ? "border-red-500/30 bg-red-500/5"
            : "border-orange-500/30 bg-orange-500/5"
        )}
      >
        {/* Anchor glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full -mr-10 -mt-10 pointer-events-none" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-orange-400 text-xs font-bold uppercase tracking-wider">
                ⚓ Anchor Day — Saturday Long Run
              </span>
            </div>

            <p className="text-sm font-semibold text-white">
              {session.template?.targetDistanceMinKm ?? 16}–
              {session.template?.targetDistanceMaxKm ?? 28} km
            </p>

            <p className="text-xs text-gray-500 mt-0.5">
              {session.template?.goal ?? "Aerobic endurance base"}
            </p>

            {session.runLog && (
              <div className="flex gap-3 mt-2">
                <span className="text-xs text-orange-300 font-medium">
                  {session.runLog.distanceKm} km logged
                </span>
                <span className="text-xs text-gray-500">
                  {formatDuration(session.runLog.durationMins)}
                </span>
              </div>
            )}
          </div>

          <div className="text-right flex-shrink-0">
            {isCompleted ? (
              <span className="text-green-400 text-lg">✓</span>
            ) : isMissed ? (
              <span className="text-red-400 text-xs font-semibold">MISSED</span>
            ) : isToday ? (
              <span className="text-orange-400 text-xs font-bold bg-orange-500/15 px-2 py-1 rounded-md">
                TODAY
              </span>
            ) : (
              <span className="text-gray-400 text-xs">
                {daysUntil === 1 ? "Tomorrow" : `In ${daysUntil}d`}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
