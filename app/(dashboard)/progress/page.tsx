import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getRecentRunVolume } from "@/lib/week-generator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { RunVolumeChart } from "@/components/progress/RunVolumeChart";
import { StrengthChart } from "@/components/progress/StrengthChart";
import { BodyweightChart } from "@/components/progress/BodyweightChart";
import { AdherenceChart } from "@/components/progress/AdherenceChart";
import { formatPace, formatMarathonTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProgressPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const [runVolumeData, bodyweightLogs, user] = await Promise.all([
    getRecentRunVolume(session.user.id, 12),
    prisma.bodyweightLog.findMany({
      where: { userId: session.user.id },
      orderBy: { date: "desc" },
      take: 60,
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { goalWeightKg: true, marathonPrSecs: true, weightKg: true },
    }),
  ]);

  // Strength data: bench, squat, deadlift
  const lifts = ["Bench Press", "Back Squat", "Conventional Deadlift"];
  const strengthData: Record<string, { date: Date; weightKg: number }[]> = {};

  for (const lift of lifts) {
    const sets = await prisma.setLog.findMany({
      where: {
        exerciseLog: {
          name: lift,
          strengthLog: { userId: session.user.id },
        },
        weightKg: { not: null },
      },
      include: {
        exerciseLog: {
          include: { strengthLog: { select: { date: true } } },
        },
      },
      orderBy: { exerciseLog: { strengthLog: { date: "asc" } } },
    });

    const byDate = new Map<string, number>();
    for (const s of sets) {
      const dateStr = s.exerciseLog.strengthLog.date.toISOString().split("T")[0];
      const cur = byDate.get(dateStr) ?? 0;
      if ((s.weightKg ?? 0) > cur) byDate.set(dateStr, s.weightKg ?? 0);
    }

    strengthData[lift] = Array.from(byDate.entries()).map(([date, weightKg]) => ({
      date: new Date(date),
      weightKg,
    }));
  }

  // PRs
  const benchPr = strengthData["Bench Press"]?.reduce(
    (max, d) => (d.weightKg > max ? d.weightKg : max),
    0
  ) ?? 0;
  const squatPr = strengthData["Back Squat"]?.reduce(
    (max, d) => (d.weightKg > max ? d.weightKg : max),
    0
  ) ?? 0;
  const deadliftPr = strengthData["Conventional Deadlift"]?.reduce(
    (max, d) => (d.weightKg > max ? d.weightKg : max),
    0
  ) ?? 0;

  // Long run progression
  const longRuns = await prisma.runLog.findMany({
    where: {
      userId: session.user.id,
      session: { isAnchor: true },
    },
    orderBy: { date: "asc" },
    take: 12,
  });

  const totalWeeklyKm = runVolumeData.reduce((sum, w) => sum + w.runKm, 0);
  const avgWeeklyKm =
    runVolumeData.filter((w) => w.runKm > 0).length > 0
      ? totalWeeklyKm / runVolumeData.filter((w) => w.runKm > 0).length
      : 0;

  const latestBw = bodyweightLogs[0];
  const pullupSets = await prisma.setLog.findMany({
    where: {
      exerciseLog: {
        name: { contains: "Pull-up" },
        strengthLog: { userId: session.user.id },
      },
    },
    orderBy: { exerciseLog: { strengthLog: { date: "desc" } } },
    take: 20,
  });

  const bestPullupSet = pullupSets.reduce((max, s) => (s.reps > max ? s.reps : max), 0);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 lg:py-8 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-white">Progress</h1>
        <p className="text-sm text-gray-500 mt-0.5">12-week overview</p>
      </div>

      {/* PR highlights */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="pt-4">
            <Stat label="Bench Press PR" value={benchPr > 0 ? `${benchPr} kg` : "—"} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <Stat label="Back Squat PR" value={squatPr > 0 ? `${squatPr} kg` : "—"} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <Stat label="Deadlift PR" value={deadliftPr > 0 ? `${deadliftPr} kg` : "—"} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <Stat label="Best pull-up set" value={bestPullupSet > 0 ? `${bestPullupSet} reps` : "—"} />
          </CardContent>
        </Card>
      </div>

      {/* Run volume */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Weekly Run Volume</CardTitle>
            <span className="text-xs text-gray-500">
              Avg: {avgWeeklyKm.toFixed(1)} km/wk
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <RunVolumeChart data={runVolumeData} />
          <div className="flex gap-4 mt-3 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-6 h-0.5 border-t-2 border-dashed border-green-500/50" />
              <span className="text-gray-600">55 km (min target)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-6 h-0.5 border-t-2 border-dashed border-amber-500/50" />
              <span className="text-gray-600">70 km (max target)</span>
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Long run progression */}
      {longRuns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Long Run Progression</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {longRuns.slice(-8).map((run, i) => (
                <div key={run.id} className="flex items-center gap-3">
                  <span className="text-xs text-gray-600 w-16 flex-shrink-0">
                    {new Date(run.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </span>
                  <div className="flex-1 bg-gray-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-orange-500 rounded-full transition-all"
                      style={{ width: `${(run.distanceKm / 30) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-orange-400 tabular-nums w-16 text-right">
                    {run.distanceKm} km
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Strength trends */}
      {Object.values(strengthData).some((d) => d.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Strength Progression</CardTitle>
          </CardHeader>
          <CardContent>
            <StrengthChart data={strengthData} />
          </CardContent>
        </Card>
      )}

      {/* Bodyweight */}
      {bodyweightLogs.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Body Weight</CardTitle>
              {latestBw && (
                <span className="text-sm font-bold text-orange-400">
                  {latestBw.weightKg} kg
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <BodyweightChart
              data={bodyweightLogs.slice().reverse()}
              goalKg={user?.goalWeightKg ?? 85}
            />
            {user?.goalWeightKg && latestBw && (
              <p className="text-xs text-gray-500 mt-2 text-center">
                Goal: {user.goalWeightKg} kg ·{" "}
                {user.goalWeightKg > latestBw.weightKg
                  ? `${(user.goalWeightKg - latestBw.weightKg).toFixed(1)} kg to go`
                  : "Goal reached ✓"}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Adherence */}
      <Card>
        <CardHeader>
          <CardTitle>Training Adherence</CardTitle>
        </CardHeader>
        <CardContent>
          <AdherenceChart data={runVolumeData} />
          <div className="flex gap-3 mt-2 text-xs justify-center">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-green-500/80 inline-block" /> ≥85%</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-amber-500/80 inline-block" /> 60–85%</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-red-500/80 inline-block" /> &lt;60%</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
