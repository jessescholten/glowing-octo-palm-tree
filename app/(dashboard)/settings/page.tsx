import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StravaConnectButton } from "./StravaConnectButton";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const [user, integrations] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
        weightKg: true,
        heightCm: true,
        goalWeightKg: true,
        marathonPrSecs: true,
      },
    }),
    prisma.integrationAccount.findMany({
      where: { userId: session.user.id },
    }),
  ]);

  const strava = integrations.find((i) => i.provider === "strava");
  const garmin = integrations.find((i) => i.provider === "garmin");

  const hasStravaClientId = !!process.env.STRAVA_CLIENT_ID;

  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Profile and integrations</p>
      </div>

      {/* Athlete Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Athlete Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            <ProfileRow label="Name" value={user?.name ?? "—"} />
            <ProfileRow label="Email" value={user?.email ?? "—"} />
            <ProfileRow
              label="Weight"
              value={user?.weightKg ? `${user.weightKg} kg` : "—"}
            />
            <ProfileRow
              label="Height"
              value={user?.heightCm ? `${user.heightCm} cm` : "—"}
            />
            <ProfileRow
              label="Goal weight"
              value={user?.goalWeightKg ? `${user.goalWeightKg} kg` : "—"}
            />
            <ProfileRow
              label="Marathon PR"
              value={
                user?.marathonPrSecs
                  ? formatMarathon(user.marathonPrSecs)
                  : "—"
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Strava */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Strava</CardTitle>
            <Badge variant={strava?.status === "active" ? "success" : "default"}>
              {strava?.status === "active" ? "Connected" : "Not connected"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-400 mb-4">
            Connect Strava to automatically import your activities and match them to training sessions.
          </p>

          {strava?.status === "active" ? (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-green-400">
                ✓ Connected — activities will be imported on sync
              </p>
              <p className="text-xs text-gray-600">
                Athlete ID: {strava.externalId ?? "unknown"}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {hasStravaClientId ? (
                <StravaConnectButton />
              ) : (
                <div className="rounded-lg bg-gray-800/50 border border-gray-700 p-3">
                  <p className="text-xs text-amber-400 font-medium mb-1">Configuration required</p>
                  <p className="text-xs text-gray-500">
                    Set{" "}
                    <code className="bg-gray-900 px-1 rounded text-gray-400">STRAVA_CLIENT_ID</code> and{" "}
                    <code className="bg-gray-900 px-1 rounded text-gray-400">STRAVA_CLIENT_SECRET</code> in{" "}
                    <code className="bg-gray-900 px-1 rounded text-gray-400">.env</code> to enable Strava
                    integration.
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Garmin */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Garmin</CardTitle>
            <Badge variant="warning">Access restricted</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-4">
            <p className="text-xs font-semibold text-amber-400 mb-2">
              ⚠ Garmin Connect API — Official Developer Access Required
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              Garmin Connect&apos;s Health API is not publicly available. Integration requires
              official Garmin Developer Program approval and a business developer account.
              This is not available for self-hosted or personal apps without going through
              their approval process.
            </p>
            <p className="text-xs text-gray-500 mt-2">
              The app architecture is ready for Garmin integration once developer access is
              granted. The <code className="bg-gray-900 px-1 rounded text-gray-600">IntegrationAccount</code>{" "}
              and <code className="bg-gray-900 px-1 rounded text-gray-600">SyncActivity</code> models
              are already in place.
            </p>
          </div>
          {garmin?.statusNote && (
            <p className="text-xs text-gray-600 mt-2">{garmin.statusNote}</p>
          )}
        </CardContent>
      </Card>

      {/* Data */}
      <Card>
        <CardHeader>
          <CardTitle>Data & Privacy</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">
            All training data is stored locally in your database. No data is sent to third parties
            unless you connect an integration.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-800/60 last:border-0">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-sm text-gray-300">{value}</span>
    </div>
  );
}

function formatMarathon(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}
