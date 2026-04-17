import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const setSchema = z.object({
  setNumber: z.number().int().positive(),
  reps: z.number().int().positive(),
  weightKg: z.number().optional(),
  isBodyweight: z.boolean().default(false),
  rpe: z.number().min(1).max(10).optional(),
});

const exerciseSchema = z.object({
  name: z.string().min(1),
  order: z.number().int().default(0),
  notes: z.string().optional(),
  sets: z.array(setSchema),
});

const strengthLogSchema = z.object({
  rpe: z.number().min(1).max(10).optional(),
  notes: z.string().optional(),
  exercises: z.array(exerciseSchema),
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
  const parsed = strengthLogSchema.safeParse(body);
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

  // Delete existing log if present (replace on resubmit)
  await prisma.strengthLog.deleteMany({ where: { sessionId: params.id } });

  const log = await prisma.strengthLog.create({
    data: {
      sessionId: params.id,
      userId: session.user.id,
      date: workoutSession.date,
      rpe: parsed.data.rpe,
      notes: parsed.data.notes,
      exercises: {
        create: parsed.data.exercises.map((ex) => ({
          name: ex.name,
          order: ex.order,
          notes: ex.notes,
          sets: {
            create: ex.sets.map((s) => ({
              setNumber: s.setNumber,
              reps: s.reps,
              weightKg: s.weightKg,
              isBodyweight: s.isBodyweight,
              rpe: s.rpe,
            })),
          },
        })),
      },
    },
    include: {
      exercises: { include: { sets: true } },
    },
  });

  await prisma.workoutSession.update({
    where: { id: params.id },
    data: {
      status: "completed",
      completedAt: workoutSession.completedAt ?? new Date(),
    },
  });

  return NextResponse.json(log);
}
