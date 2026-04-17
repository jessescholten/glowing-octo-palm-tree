"use client";

import Link from "next/link";
import { cn, formatDate, getSessionBg, getSessionColor, getSessionTypeCategory } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { WorkoutSessionWithRelations } from "@/types";

interface TodaySectionProps {
  sessions: WorkoutSessionWithRelations[];
  date: Date;
}

export function TodaySection({ sessions, date }: TodaySectionProps) {
  const morning = sessions.filter((s) => s.slot === "morning");
  const evening = sessions.filter((s) => s.slot === "evening");

  if (sessions.length === 0) {
    return (
      <div className="rounded-xl border border-gray-800/60 bg-gray-900/50 p-5">
        <p className="text-sm text-gray-500">No sessions scheduled today.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {morning.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-600 mb-2 pl-1">Morning</p>
          <div className="flex flex-col gap-2">
            {morning.map((s) => <TodaySessionCard key={s.id} session={s} />)}
          </div>
        </div>
      )}
      {evening.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-600 mb-2 pl-1">Evening</p>
          <div className="flex flex-col gap-2">
            {evening.map((s) => <TodaySessionCard key={s.id} session={s} />)}
          </div>
        </div>
      )}
    </div>
  );
}

function TodaySessionCard({ session }: { session: WorkoutSessionWithRelations }) {
  const cat = getSessionTypeCategory(session.type);
  const isCompleted = session.status === "completed";
  const isSkipped = session.status === "skipped";

  const catBadgeVariant: Record<string, "run" | "strength" | "murph" | "default"> = {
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
        "relative flex items-center gap-4 p-4 rounded-xl border transition-all hover:border-gray-600",
        getSessionBg(session.type),
        isCompleted && "opacity-70",
        isSkipped && "opacity-40 line-through"
      )}
    >
      {/* Status indicator */}
      <div
        className={cn(
          "flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-base",
          isCompleted
            ? "bg-green-500/20 text-green-400"
            : "bg-gray-800/80 " + getSessionColor(session.type)
        )}
      >
        {isCompleted ? "✓" : getCategoryIcon(cat)}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className={cn("text-sm font-semibold text-gray-100 truncate", isCompleted && "line-through")}>
            {session.title}
          </p>
          {session.isAnchor && <Badge variant="anchor">Anchor</Badge>}
          <Badge variant={catBadgeVariant[cat] ?? "default"}>{cat}</Badge>
        </div>
        {session.template?.goal && (
          <p className="text-xs text-gray-500 mt-0.5 truncate">{session.template.goal}</p>
        )}
        {session.template?.targetDistanceMinKm && (
          <p className="text-xs text-gray-600 mt-0.5">
            {session.template.targetDistanceMinKm}–{session.template.targetDistanceMaxKm} km
          </p>
        )}
      </div>

      <span className="text-gray-600 flex-shrink-0">›</span>
    </Link>
  );
}

function getCategoryIcon(cat: string): string {
  const icons: Record<string, string> = {
    run: "⏱",
    strength: "⬆",
    murph: "↑",
    mobility: "~",
    rest: "○",
  };
  return icons[cat] ?? "○";
}
