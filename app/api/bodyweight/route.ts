import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const bodyweightSchema = z.object({
  weightKg: z.number().positive(),
  date: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = bodyweightSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const date = parsed.data.date ? new Date(parsed.data.date) : new Date();
  date.setHours(0, 0, 0, 0);

  const log = await prisma.bodyweightLog.upsert({
    where: { userId_date: { userId: session.user.id, date } },
    update: {
      weightKg: parsed.data.weightKg,
      notes: parsed.data.notes,
    },
    create: {
      userId: session.user.id,
      date,
      weightKg: parsed.data.weightKg,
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
  const limit = parseInt(searchParams.get("limit") ?? "60");

  const logs = await prisma.bodyweightLog.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
    take: limit,
  });

  return NextResponse.json(logs);
}
