"use client";

import Link from "next/link";
import { cn, getSessionBg, getSessionColor, getSessionTypeCategory, formatDuration } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { WorkoutSessionWithRelations } from "@/types";

interface SessionCardProps {
  session: WorkoutSessionWithRelations;
  compact?: boolean;
}

export function SessionCard({ session, compact }: SessionCardProps) {
  const cat = getSessionTypeCategory(session.type);
  const isCompleted = session.status === "completed";
  const isSkipped = session.status === "skipped";

  const catBadge: Record<string, "run" | "strength" | "murph" | "default"> = {
    run: "run",
    strength: "strength",
    murph: "murph",
    mobility: "default",
    rest: "default",
  };

  return (
    <Link
      href={`/session/${session.id}`}
      className={cn(
        "block rounded-lg border p-3 transition-all hover:border-gray-600 group",
        getSessionBg(session.type),
        isCompleted && "opacity-75",
        isSkipped && "opacity-40"
      )}
    >
      <div className="flex items-start gap-2">
        {/* Status dot */}
        <div
          className={cn(
            "flex-shrink-0 mt-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs",
            isCompleted
              ? "bg-green-500/20 text-green-400"
              : isSkipped
              ? "bg-gray-700 text-gray-500"
              : "bg-gray-800 " + getSessionColor(session.type)
          )}
        >
          {isCompleted ? "✓" : isSkipped ? "—" : "○"}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={cn(
                "text-xs font-semibold",
                isCompleted
                  ? "text-gray-400 line-through"
                  : isSkipped
                  ? "text-gray-600 line-through"
                  : "text-gray-200"
              )}
            >
              {session.title}
            </span>
            {session.isAnchor && (
              <span className="text-xs text-orange-400 font-bold">⚓</span>
            )}
          </div>

          {!compact && session.template?.goal && (
            <p className="text-xs text-gray-600 mt-0.5 truncate">{session.template.goal}</p>
          )}

          {/* Run log data */}
          {session.runLog && (
            <p className="text-xs text-orange-300/80 mt-0.5">
              {session.runLog.distanceKm} km · {formatDuration(session.runLog.durationMins)}
            </p>
          )}

          {/* Strength log data */}
          {session.strengthLog && !compact && (
            <p className="text-xs text-blue-300/80 mt-0.5">
              {session.strengthLog.exercises.length} exercises logged
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
