import { prisma } from "@/lib/db";
import { startOfWeek, endOfWeek, addDays } from "date-fns";

export async function getOrCreateWeek(userId: string, date: Date = new Date()) {
  const weekStart = startOfWeek(date, { weekStartsOn: 1 });
  weekStart.setHours(0, 0, 0, 0);

  const weekEnd = endOfWeek(date, { weekStartsOn: 1 });
  weekEnd.setHours(23, 59, 59, 999);

  // Check if week already exists
  const existing = await prisma.trainingWeek.findUnique({
    where: { userId_weekStart: { userId, weekStart } },
    include: {
      sessions: {
        include: {
          template: { include: { exercises: true } },
          runLog: true,
          strengthLog: { include: { exercises: { include: { sets: true } } } },
        },
        orderBy: [{ date: "asc" }, { slot: "asc" }],
      },
    },
  });

  if (existing) return existing;

  // Generate new week from templates
  const templates = await prisma.workoutTemplate.findMany({
    orderBy: [{ dayOfWeek: "asc" }, { slot: "asc" }],
  });

  const week = await prisma.trainingWeek.create({
    data: {
      userId,
      weekStart,
      weekEnd,
      sessions: {
        create: templates.map((template) => {
          const sessionDate = addDays(weekStart, template.dayOfWeek);
          return {
            templateId: template.id,
            date: sessionDate,
            slot: template.slot,
            title: template.title,
            type: template.type,
            isAnchor: template.isAnchor,
            status: "planned",
          };
        }),
      },
    },
    include: {
      sessions: {
        include: {
          template: { include: { exercises: true } },
          runLog: true,
          strengthLog: { include: { exercises: { include: { sets: true } } } },
        },
        orderBy: [{ date: "asc" }, { slot: "asc" }],
      },
    },
  });

  return week;
}

export async function getWeekStats(userId: string, weekStart: Date) {
  const week = await prisma.trainingWeek.findUnique({
    where: { userId_weekStart: { userId, weekStart } },
    include: {
      sessions: {
        include: { runLog: true },
      },
    },
  });

  if (!week) return null;

  const totalSessions = week.sessions.length;
  const completedSessions = week.sessions.filter((s) => s.status === "completed").length;
  const skippedSessions = week.sessions.filter((s) => s.status === "skipped").length;

  const runKm = week.sessions
    .filter((s) => s.runLog)
    .reduce((sum, s) => sum + (s.runLog?.distanceKm ?? 0), 0);

  const longRun = week.sessions.find((s) => s.isAnchor);

  return {
    totalSessions,
    completedSessions,
    skippedSessions,
    completionRate: totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0,
    runKm: Math.round(runKm * 10) / 10,
    longRunStatus: longRun?.status ?? "planned",
    longRunKm: longRun?.runLog?.distanceKm ?? null,
    anchorMissed: longRun?.status === "skipped",
  };
}

export async function getRecentRunVolume(userId: string, weeks = 8) {
  const weeks8 = [];
  const now = new Date();

  for (let i = weeks - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i * 7);
    const ws = startOfWeek(d, { weekStartsOn: 1 });
    ws.setHours(0, 0, 0, 0);
    weeks8.push(ws);
  }

  const data = await Promise.all(
    weeks8.map(async (ws) => {
      const stats = await getWeekStats(userId, ws);
      return {
        weekStart: ws,
        runKm: stats?.runKm ?? 0,
        completionRate: stats?.completionRate ?? 0,
      };
    })
  );

  return data;
}
