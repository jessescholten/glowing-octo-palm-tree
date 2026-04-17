import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CompleteButton } from "@/components/session/CompleteButton";
import { SkipButton } from "@/components/session/SkipButton";
import {
  cn,
  formatDate,
  formatDuration,
  formatPace,
  getSessionBg,
  getSessionColor,
  getSessionTypeCategory,
  getRpeLabel,
} from "@/lib/utils";
import { assessReadiness } from "@/lib/readiness";

export const dynamic = "force-dynamic";

export default async function SessionPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const workout = await prisma.workoutSession.findFirst({
    where: {
      id: params.id,
      trainingWeek: { userId: session.user.id },
    },
    include: {
      template: { include: { exercises: { orderBy: { order: "asc" } } } },
      runLog: true,
      strengthLog: {
        include: {
          exercises: {
            include: { sets: { orderBy: { setNumber: "asc" } } },
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  if (!workout) notFound();

  const cat = getSessionTypeCategory(workout.type);
  const warningTags: string[] = workout.template?.warningTags
    ? JSON.parse(workout.template.warningTags)
    : [];

  // Check today's readiness
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const recoveryLog = await prisma.recoveryLog.findUnique({
    where: { userId_date: { userId: session.user.id, date: today } },
  });

  const readiness = recoveryLog ? assessReadiness(recoveryLog) : null;
  const relevantWarnings = readiness?.warnings.filter(
    (w) => !w.affectedSessionTypes || w.affectedSessionTypes.includes(workout.type)
  ) ?? [];

  const logUrl = cat === "run" || cat === "murph"
    ? `/session/${workout.id}/log/run`
    : cat === "strength"
    ? `/session/${workout.id}/log/strength`
    : null;

  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col gap-4">
      {/* Back */}
      <Link href="/week" className="text-sm text-gray-500 hover:text-gray-300 flex items-center gap-1">
        ← Back to week
      </Link>

      {/* Header */}
      <div className={cn("rounded-xl border p-4", getSessionBg(workout.type))}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <p className="text-xs uppercase tracking-wider text-gray-500">
                {formatDate(workout.date, "EEEE, d MMM")} · {workout.slot}
              </p>
              {workout.isAnchor && <Badge variant="anchor">⚓ Anchor</Badge>}
              {workout.status === "completed" && <Badge variant="success">Completed</Badge>}
              {workout.status === "skipped" && <Badge variant="danger">Skipped</Badge>}
            </div>
            <h1 className="text-xl font-bold text-white">{workout.title}</h1>
            {workout.template?.goal && (
              <p className="text-sm text-gray-400 mt-1">{workout.template.goal}</p>
            )}
          </div>
        </div>

        {/* Distance target */}
        {workout.template?.targetDistanceMinKm && (
          <div className="mt-3 flex gap-4">
            <div>
              <p className="text-xs text-gray-600">Target distance</p>
              <p className="text-sm font-semibold text-gray-300">
                {workout.template.targetDistanceMinKm}–{workout.template.targetDistanceMaxKm} km
              </p>
            </div>
            {workout.template.targetDurationMins && (
              <div>
                <p className="text-xs text-gray-600">Target duration</p>
                <p className="text-sm font-semibold text-gray-300">
                  {formatDuration(workout.template.targetDurationMins)}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Readiness warnings */}
      {relevantWarnings.length > 0 && (
        <div className="flex flex-col gap-2">
          {relevantWarnings.map((w) => (
            <Alert
              key={w.code}
              variant={w.level === "danger" ? "danger" : w.level === "warning" ? "warning" : "info"}
              title={w.title}
            >
              {w.message}
            </Alert>
          ))}
        </div>
      )}

      {/* Warning tags */}
      {warningTags.length > 0 && !readiness && (
        <Alert variant="info" title="Session notes">
          {warningTags.includes("elbow_risk") &&
            "This session has pull-up or dip volume. Check elbow and shoulder status before starting."}
          {warningTags.includes("high_cns") &&
            " High CNS demand session. Requires full recovery from previous days."}
        </Alert>
      )}

      {/* Session description */}
      {workout.template?.description && (
        <Card>
          <CardHeader>
            <CardTitle>Session Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-400 whitespace-pre-line">{workout.template.description}</p>
          </CardContent>
        </Card>
      )}

      {/* Exercise plan */}
      {workout.template?.exercises && workout.template.exercises.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Exercise Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col divide-y divide-gray-800/60">
              {workout.template.exercises.map((ex) => (
                <div key={ex.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-gray-200">{ex.name}</p>
                    <span className="text-sm text-gray-400 font-mono whitespace-nowrap">
                      {ex.sets ? `${ex.sets}×${ex.reps ?? "?"}` : ex.reps ?? ""}
                    </span>
                  </div>
                  {ex.notes && (
                    <p className="text-xs text-gray-600 mt-0.5">{ex.notes}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Run log */}
      {workout.runLog && (
        <Card>
          <CardHeader>
            <CardTitle>Run Log</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <LogStat label="Distance" value={`${workout.runLog.distanceKm} km`} />
              <LogStat label="Duration" value={formatDuration(workout.runLog.durationMins)} />
              {workout.runLog.avgPaceSecPerKm && (
                <LogStat label="Avg Pace" value={formatPace(workout.runLog.avgPaceSecPerKm)} />
              )}
              {workout.runLog.avgHrBpm && (
                <LogStat label="Avg HR" value={`${workout.runLog.avgHrBpm} bpm`} />
              )}
              {workout.runLog.rpe && (
                <LogStat label="RPE" value={`${workout.runLog.rpe}/10 — ${getRpeLabel(workout.runLog.rpe)}`} />
              )}
            </div>
            {workout.runLog.notes && (
              <p className="text-xs text-gray-500 mt-3 border-t border-gray-800 pt-3">
                {workout.runLog.notes}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Strength log */}
      {workout.strengthLog && (
        <Card>
          <CardHeader>
            <CardTitle>Strength Log</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              {workout.strengthLog.exercises.map((ex) => (
                <div key={ex.id}>
                  <p className="text-sm font-semibold text-gray-200 mb-2">{ex.name}</p>
                  <div className="flex flex-col gap-1">
                    {ex.sets.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center gap-3 text-xs text-gray-400"
                      >
                        <span className="w-12 text-gray-600">Set {s.setNumber}</span>
                        <span className="font-mono font-medium text-gray-300">
                          {s.reps} reps
                        </span>
                        {s.weightKg && (
                          <span className="font-mono text-orange-300">{s.weightKg} kg</span>
                        )}
                        {s.isBodyweight && <span className="text-gray-600">BW</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {workout.strengthLog.rpe && (
                <p className="text-xs text-gray-500 border-t border-gray-800 pt-3">
                  Session RPE: {workout.strengthLog.rpe}/10 — {getRpeLabel(workout.strengthLog.rpe)}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 pt-2">
        <CompleteButton sessionId={workout.id} isCompleted={workout.status === "completed"} />

        {logUrl && (
          <Link href={logUrl}>
            <button className="w-full h-10 rounded-lg border border-gray-700 bg-gray-800/80 text-gray-300 text-sm font-medium hover:bg-gray-700 transition-colors">
              Log data for this session
            </button>
          </Link>
        )}

        {workout.status !== "skipped" && workout.status !== "completed" && (
          <SkipButton sessionId={workout.id} />
        )}

        {workout.notes && (
          <p className="text-xs text-gray-600 text-center">{workout.notes}</p>
        )}
      </div>
    </div>
  );
}

function LogStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-gray-800/60 p-3">
      <p className="text-xs text-gray-600 mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-gray-200">{value}</p>
    </div>
  );
}
