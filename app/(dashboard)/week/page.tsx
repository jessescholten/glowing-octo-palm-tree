import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getOrCreateWeek, getWeekStats } from "@/lib/week-generator";
import { DayColumn } from "@/components/planner/DayColumn";
import { WeekProgress } from "@/components/dashboard/WeekProgress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getWeekDays, formatDate } from "@/lib/utils";
import { startOfWeek } from "date-fns";
import Link from "next/link";
import type { WorkoutSessionWithRelations } from "@/types";

export const dynamic = "force-dynamic";

export default async function WeekPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const now = new Date();
  const week = await getOrCreateWeek(session.user.id, now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  weekStart.setHours(0, 0, 0, 0);
  const stats = await getWeekStats(session.user.id, weekStart);

  const days = getWeekDays(new Date(week.weekStart));

  return (
    <div className="px-4 py-6 lg:py-8 max-w-6xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Training Week</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {formatDate(week.weekStart, "d MMM")} – {formatDate(week.weekEnd, "d MMM yyyy")}
          </p>
        </div>
        {stats && (
          <div className="text-right">
            <p className="text-2xl font-bold text-orange-400">{Math.round(stats.completionRate)}%</p>
            <p className="text-xs text-gray-500">compliance</p>
          </div>
        )}
      </div>

      {/* Week stats card */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle>Week Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <WeekProgress stats={stats} />
          </CardContent>
        </Card>
      )}

      {/* Anchor session warning */}
      {stats?.anchorMissed && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/5 p-4">
          <p className="text-sm font-semibold text-red-400">⚠ Anchor session missed</p>
          <p className="text-xs text-red-300/70 mt-1">
            Saturday long run was skipped. This compromises the training block. Consider a makeup
            run Sunday if recovery allows.
          </p>
        </div>
      )}

      {/* Day grid — desktop: 7 columns, mobile: vertical list */}
      <div className="hidden lg:grid grid-cols-7 gap-2">
        {days.map((day, i) => {
          const daySessions = (week.sessions as WorkoutSessionWithRelations[]).filter((s) => {
            const d = new Date(s.date);
            return (
              d.getFullYear() === day.getFullYear() &&
              d.getMonth() === day.getMonth() &&
              d.getDate() === day.getDate()
            );
          });
          return <DayColumn key={i} date={day} sessions={daySessions} />;
        })}
      </div>

      {/* Mobile: vertical list */}
      <div className="lg:hidden flex flex-col gap-3">
        {days.map((day, i) => {
          const daySessions = (week.sessions as WorkoutSessionWithRelations[]).filter((s) => {
            const d = new Date(s.date);
            return (
              d.getFullYear() === day.getFullYear() &&
              d.getMonth() === day.getMonth() &&
              d.getDate() === day.getDate()
            );
          });
          return <DayColumn key={i} date={day} sessions={daySessions} />;
        })}
      </div>

      {/* Quick actions */}
      <div className="flex gap-3 flex-wrap">
        <Link
          href="/log"
          className="px-4 py-2 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm font-medium hover:bg-orange-500/15 transition-colors"
        >
          Log workout
        </Link>
        <Link
          href="/progress"
          className="px-4 py-2 rounded-lg bg-gray-800/80 border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-700 transition-colors"
        >
          View progress
        </Link>
      </div>
    </div>
  );
}
