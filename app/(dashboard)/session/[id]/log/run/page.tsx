import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { RunLogForm } from "@/components/logging/RunLogForm";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function LogRunPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const workout = await prisma.workoutSession.findFirst({
    where: {
      id: params.id,
      trainingWeek: { userId: session.user.id },
    },
    include: { runLog: true },
  });

  if (!workout) notFound();

  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col gap-4">
      <Link href={`/session/${workout.id}`} className="text-sm text-gray-500 hover:text-gray-300">
        ← Back to session
      </Link>

      <div>
        <h1 className="text-xl font-bold text-white">Log Run</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {workout.title} · {formatDate(workout.date, "EEEE, d MMM")}
        </p>
      </div>

      <RunLogForm
        sessionId={workout.id}
        initial={
          workout.runLog
            ? {
                distanceKm: workout.runLog.distanceKm,
                durationMins: workout.runLog.durationMins,
                avgHrBpm: workout.runLog.avgHrBpm ?? undefined,
                rpe: workout.runLog.rpe ?? undefined,
                notes: workout.runLog.notes ?? undefined,
              }
            : undefined
        }
      />
    </div>
  );
}
