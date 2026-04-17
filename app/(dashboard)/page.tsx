import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getOrCreateWeek, getWeekStats } from "@/lib/week-generator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TodaySection } from "@/components/dashboard/TodaySection";
import { WeekProgress } from "@/components/dashboard/WeekProgress";
import { RecoveryIndicator } from "@/components/dashboard/RecoveryIndicator";
import { AnchorDayCallout } from "@/components/dashboard/AnchorDayCallout";
import { formatDate, getDayLabel, isToday } from "@/lib/utils";
import { startOfWeek } from "date-fns";
import type { WorkoutSessionWithRelations } from "@/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const now = new Date();
  const week = await getOrCreateWeek(session.user.id, now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  weekStart.setHours(0, 0, 0, 0);
  const stats = await getWeekStats(session.user.id, weekStart);

  // Today's sessions
  const todaySessions = (week.sessions as WorkoutSessionWithRelations[]).filter((s) => {
    const d = new Date(s.date);
    return isToday(d);
  });

  // Saturday long run
  const saturdayRun = (week.sessions as WorkoutSessionWithRelations[]).find(
    (s) => s.isAnchor && s.type === "run_long"
  );
  const satDate = saturdayRun ? new Date(saturdayRun.date) : null;
  const daysUntilSat = satDate
    ? Math.max(0, Math.floor((satDate.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000))
    : 6;

  // Today's recovery log
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const recoveryLog = await prisma.recoveryLog.findUnique({
    where: { userId_date: { userId: session.user.id, date: today } },
  });

  // Latest bodyweight
  const latestBw = await prisma.bodyweightLog.findFirst({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
  });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, goalWeightKg: true, marathonPrSecs: true },
  });

  const todayLabel = formatDate(now, "EEEE, d MMMM");

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 lg:py-8 flex flex-col gap-6">
      {/* Header */}
      <div>
        <p className="text-sm text-gray-500">{todayLabel}</p>
        <h1 className="text-2xl font-bold text-white mt-0.5">
          {getGreeting()}, {user?.name?.split(" ")[0] ?? "Athlete"}
        </h1>
      </div>

      {/* Anchor Day Callout */}
      {saturdayRun && stats && (
        <AnchorDayCallout
          session={saturdayRun as WorkoutSessionWithRelations}
          daysUntil={daysUntilSat}
        />
      )}

      {/* Today's Sessions */}
      <section>
        <h2 className="text-xs uppercase tracking-wider text-gray-500 mb-3 font-semibold">
          Today
        </h2>
        <TodaySection sessions={todaySessions} date={now} />
      </section>

      {/* Week Progress */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle>This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <WeekProgress stats={stats} />
          </CardContent>
        </Card>
      )}

      {/* Recovery */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recovery</CardTitle>
            {!recoveryLog && (
              <span className="text-xs text-amber-400">Not logged today</span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <RecoveryIndicator
            snapshot={recoveryLog}
            todaySessionTypes={todaySessions.map((s) => s.type)}
          />
        </CardContent>
      </Card>

      {/* Quick stats row */}
      <div className="grid grid-cols-3 gap-3">
        <QuickStat
          label="Body weight"
          value={latestBw ? `${latestBw.weightKg} kg` : "—"}
          sublabel={
            latestBw && user?.goalWeightKg
              ? `Goal: ${user.goalWeightKg} kg`
              : undefined
          }
          accent={
            latestBw && user?.goalWeightKg
              ? latestBw.weightKg >= user.goalWeightKg
              : false
          }
        />
        <QuickStat
          label="Run km"
          value={stats ? `${stats.runKm}` : "—"}
          sublabel="this week"
        />
        <QuickStat
          label="Compliance"
          value={stats ? `${Math.round(stats.completionRate)}%` : "—"}
          sublabel="this week"
          accent={stats ? stats.completionRate >= 80 : false}
        />
      </div>

      {/* Missed anchor warning */}
      {stats?.anchorMissed && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/5 p-4">
          <p className="text-sm font-semibold text-red-400 mb-1">⚠ Long run missed this week</p>
          <p className="text-xs text-red-300/70">
            Saturday long run is the anchor of the training block. Missing it compromises marathon
            progression. Consider a makeup run if fatigue allows.
          </p>
        </div>
      )}
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function QuickStat({
  label,
  value,
  sublabel,
  accent,
}: {
  label: string;
  value: string;
  sublabel?: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-gray-800/60 bg-gray-900/80 p-3 flex flex-col gap-0.5">
      <p className="text-xs text-gray-600 truncate">{label}</p>
      <p className={`text-base font-bold tabular-nums ${accent ? "text-orange-400" : "text-gray-200"}`}>
        {value}
      </p>
      {sublabel && <p className="text-xs text-gray-600">{sublabel}</p>}
    </div>
  );
}
