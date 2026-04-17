import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { RecoveryLogForm } from "@/components/logging/RecoveryLogForm";
import { BodyweightForm } from "@/components/logging/BodyweightForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function LogPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [recoveryLog, latestBw, user] = await Promise.all([
    prisma.recoveryLog.findUnique({
      where: { userId_date: { userId: session.user.id, date: today } },
    }),
    prisma.bodyweightLog.findFirst({
      where: { userId: session.user.id },
      orderBy: { date: "desc" },
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { goalWeightKg: true },
    }),
  ]);

  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-white">Daily Log</h1>
        <p className="text-sm text-gray-500 mt-0.5">Log recovery and bodyweight data</p>
      </div>

      {/* Bodyweight */}
      <Card>
        <CardHeader>
          <CardTitle>Body Weight</CardTitle>
        </CardHeader>
        <CardContent>
          <BodyweightForm
            goalKg={user?.goalWeightKg ?? 85}
            latestKg={latestBw?.weightKg}
          />
        </CardContent>
      </Card>

      {/* Recovery */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recovery Log</CardTitle>
            {recoveryLog && (
              <span className="text-xs text-green-400">✓ Logged today</span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <RecoveryLogForm
            initial={
              recoveryLog
                ? {
                    sleepHours: recoveryLog.sleepHours ?? undefined,
                    sleepQuality: recoveryLog.sleepQuality ?? undefined,
                    fatigue: recoveryLog.fatigue ?? undefined,
                    soreness: recoveryLog.soreness ?? undefined,
                    motivation: recoveryLog.motivation ?? undefined,
                    elbowPain: recoveryLog.elbowPain ?? undefined,
                    shoulderPain: recoveryLog.shoulderPain ?? undefined,
                    kneePain: recoveryLog.kneePain ?? undefined,
                    notes: recoveryLog.notes ?? undefined,
                  }
                : undefined
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
