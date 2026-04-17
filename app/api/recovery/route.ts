import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const recoverySchema = z.object({
  date: z.string().optional(),
  sleepHours: z.number().min(0).max(24).optional(),
  sleepQuality: z.number().min(1).max(5).optional(),
  fatigue: z.number().min(1).max(10).optional(),
  soreness: z.number().min(1).max(10).optional(),
  motivation: z.number().min(1).max(10).optional(),
  elbowPain: z.number().min(0).max(10).optional(),
  shoulderPain: z.number().min(0).max(10).optional(),
  kneePain: z.number().min(0).max(10).optional(),
  notes: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = recoverySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const date = parsed.data.date ? new Date(parsed.data.date) : new Date();
  date.setHours(0, 0, 0, 0);

  const log = await prisma.recoveryLog.upsert({
    where: { userId_date: { userId: session.user.id, date } },
    update: {
      sleepHours: parsed.data.sleepHours,
      sleepQuality: parsed.data.sleepQuality,
      fatigue: parsed.data.fatigue,
      soreness: parsed.data.soreness,
      motivation: parsed.data.motivation,
      elbowPain: parsed.data.elbowPain,
      shoulderPain: parsed.data.shoulderPain,
      kneePain: parsed.data.kneePain,
      notes: parsed.data.notes,
    },
    create: {
      userId: session.user.id,
      date,
      sleepHours: parsed.data.sleepHours,
      sleepQuality: parsed.data.sleepQuality,
      fatigue: parsed.data.fatigue,
      soreness: parsed.data.soreness,
      motivation: parsed.data.motivation,
      elbowPain: parsed.data.elbowPain,
      shoulderPain: parsed.data.shoulderPain,
      kneePain: parsed.data.kneePain,
      notes: parsed.data.notes,
    },
  });

  return NextResponse.json(log);
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get("limit") ?? "30");

  const logs = await prisma.recoveryLog.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
    take: limit,
  });

  return NextResponse.json(logs);
}
