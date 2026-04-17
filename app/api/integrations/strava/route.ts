import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// Strava OAuth flow — step 1: redirect to Strava authorization
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const clientId = process.env.STRAVA_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: "Strava integration not configured. Set STRAVA_CLIENT_ID in .env" },
      { status: 503 }
    );
  }

  const redirectUri = process.env.STRAVA_REDIRECT_URI ?? "http://localhost:3000/api/integrations/strava/callback";
  const scope = "read,activity:read_all";
  const state = session.user.id; // pass userId as state for callback verification

  const authUrl = new URL("https://www.strava.com/oauth/authorize");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("approval_prompt", "auto");
  authUrl.searchParams.set("scope", scope);
  authUrl.searchParams.set("state", state);

  return NextResponse.redirect(authUrl.toString());
}
