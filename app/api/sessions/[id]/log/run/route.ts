import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const runLogSchema = z.object({
  distanceKm: z.number().positive(),
  durationMins: z.number().positive(),
  avgPaceSecPerKm: z.number().optional(),
  avgHrBpm: z.number().optional(),
  maxHrBpm: z.number().optional(),
  elevationM: z.number().optional(),
  rpe: z.number().min(1).max(10).optional(),
  notes: z.string().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = runLogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const workoutSession = await prisma.workoutSession.findFirst({
    where: {
      id: params.id,
      trainingWeek: { userId: session.user.id },
    },
  });

  if (!workoutSession) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const data = parsed.data;

  // Auto-compute pace if not provided
  const avgPaceSecPerKm =
    data.avgPaceSecPerKm ??
    Math.round((data.durationMins * 60) / data.distanceKm);

  const log = await prisma.runLog.upsert({
    where: { sessionId: params.id },
    update: {
      ...data,
      avgPaceSecPerKm,
    },
    create: {
      sessionId: params.id,
      userId: session.user.id,
      date: workoutSession.date,
      ...data,
      avgPaceSecPerKm,
    },
  });

  // Mark session as completed when logging
  await prisma.workoutSession.update({
    where: { id: params.id },
    data: {
      status: "completed",
      completedAt: workoutSession.completedAt ?? new Date(),
    },
  });

  return NextResponse.json(log);
}

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const log = await prisma.runLog.findUnique({
    where: { sessionId: params.id },
  });

  return NextResponse.json(log);
}
