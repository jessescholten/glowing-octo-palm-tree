import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

  const updated = await prisma.workoutSession.update({
    where: { id: params.id },
    data: {
      status: "completed",
      completedAt: new Date(),
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const updated = await prisma.workoutSession.update({
    where: { id: params.id },
    data: {
      status: "planned",
      completedAt: null,
    },
  });

  return NextResponse.json(updated);
}
