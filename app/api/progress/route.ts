import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getRecentRunVolume } from "@/lib/week-generator";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") ?? "overview";

  if (type === "run_volume") {
    const data = await getRecentRunVolume(session.user.id, 12);
    return NextResponse.json(data);
  }

  if (type === "strength") {
    // Get bench/squat/deadlift PRs over time
    const lifts = ["Bench Press", "Back Squat", "Conventional Deadlift"];
    const data: Record<string, { date: Date; weightKg: number }[]> = {};

    for (const lift of lifts) {
      const sets = await prisma.setLog.findMany({
        where: {
          exerciseLog: {
            name: lift,
            strengthLog: { userId: session.user.id },
          },
        },
        include: {
          exerciseLog: {
            include: { strengthLog: true },
          },
        },
        orderBy: { exerciseLog: { strengthLog: { date: "asc" } } },
      });

      // Group by session date, take max weight
      const byDate = new Map<string, number>();
      for (const s of sets) {
        const dateStr = s.exerciseLog.strengthLog.date.toISOString().split("T")[0];
        const current = byDate.get(dateStr) ?? 0;
        if ((s.weightKg ?? 0) > current) {
          byDate.set(dateStr, s.weightKg ?? 0);
        }
      }

      data[lift] = Array.from(byDate.entries()).map(([date, weightKg]) => ({
        date: new Date(date),
        weightKg,
      }));
    }

    return NextResponse.json(data);
  }

  if (type === "pullup_volume") {
    // Weekly pull-up volume (from murph + hypertrophy sessions)
    const strengthLogs = await prisma.strengthLog.findMany({
      where: { userId: session.user.id },
      include: {
        exercises: {
          where: { name: { contains: "Pull-up" } },
          include: { sets: true },
        },
      },
      orderBy: { date: "asc" },
    });

    const weeklyVolume: { weekStart: string; totalReps: number }[] = [];
    const weekMap = new Map<string, number>();

    for (const log of strengthLogs) {
      const d = new Date(log.date);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      d.setDate(diff);
      d.setHours(0, 0, 0, 0);
      const weekKey = d.toISOString().split("T")[0];

      const reps = log.exercises.reduce(
        (sum, ex) => sum + ex.sets.reduce((s, set) => s + set.reps, 0),
        0
      );
      weekMap.set(weekKey, (weekMap.get(weekKey) ?? 0) + reps);
    }

    weekMap.forEach((totalReps, weekStart) => {
      weeklyVolume.push({ weekStart, totalReps });
    });

    return NextResponse.json(weeklyVolume.sort((a, b) => a.weekStart.localeCompare(b.weekStart)));
  }

  return NextResponse.json({ error: "Unknown progress type" }, { status: 400 });
}
