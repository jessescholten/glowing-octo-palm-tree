import { cn, formatDate, isToday, getDayLabel } from "@/lib/utils";
import { SessionCard } from "./SessionCard";
import type { WorkoutSessionWithRelations } from "@/types";

interface DayColumnProps {
  date: Date;
  sessions: WorkoutSessionWithRelations[];
}

export function DayColumn({ date, sessions }: DayColumnProps) {
  const today = isToday(date);
  const morning = sessions.filter((s) => s.slot === "morning");
  const evening = sessions.filter((s) => s.slot === "evening");
  const isSat = date.getDay() === 6; // Saturday = anchor day

  return (
    <div
      className={cn(
        "flex flex-col gap-2 min-w-0 p-3 rounded-xl border transition-all",
        today
          ? "border-orange-500/30 bg-orange-500/5"
          : isSat
          ? "border-orange-500/15 bg-gray-900/60"
          : "border-gray-800/40 bg-gray-900/40"
      )}
    >
      {/* Day header */}
      <div className="flex items-center justify-between">
        <div>
          <p
            className={cn(
              "text-xs font-bold uppercase tracking-wider",
              today ? "text-orange-400" : isSat ? "text-orange-300/70" : "text-gray-500"
            )}
          >
            {formatDate(date, "EEE")}
          </p>
          <p
            className={cn(
              "text-base font-bold",
              today ? "text-white" : "text-gray-400"
            )}
          >
            {formatDate(date, "d")}
          </p>
        </div>
        {today && (
          <span className="text-xs text-orange-400 bg-orange-500/15 px-2 py-0.5 rounded-full font-medium">
            Today
          </span>
        )}
        {isSat && !today && (
          <span className="text-xs text-orange-300/60">⚓</span>
        )}
      </div>

      {/* Sessions */}
      {sessions.length === 0 ? (
        <p className="text-xs text-gray-700 italic">Rest</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {morning.length > 0 && (
            <>
              {morning.length > 0 && (
                <p className="text-xs text-gray-700 uppercase tracking-wider">AM</p>
              )}
              {morning.map((s) => (
                <SessionCard key={s.id} session={s} compact />
              ))}
            </>
          )}
          {evening.length > 0 && (
            <>
              <p className="text-xs text-gray-700 uppercase tracking-wider">PM</p>
              {evening.map((s) => (
                <SessionCard key={s.id} session={s} compact />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
