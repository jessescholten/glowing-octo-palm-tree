import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Strava OAuth callback — exchange code for tokens
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state"); // userId
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(new URL("/settings?strava=denied", req.url));
  }

  if (!code || !state) {
    return NextResponse.redirect(new URL("/settings?strava=error", req.url));
  }

  const clientId = process.env.STRAVA_CLIENT_ID;
  const clientSecret = process.env.STRAVA_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/settings?strava=not_configured", req.url));
  }

  try {
    const tokenRes = await fetch("https://www.strava.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();

    if (!tokenRes.ok) {
      console.error("Strava token exchange failed:", tokenData);
      return NextResponse.redirect(new URL("/settings?strava=token_error", req.url));
    }

    await prisma.integrationAccount.upsert({
      where: { userId_provider: { userId: state, provider: "strava" } },
      update: {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt: new Date(tokenData.expires_at * 1000),
        externalId: String(tokenData.athlete?.id ?? ""),
        scope: tokenData.scope,
        status: "active",
        statusNote: null,
      },
      create: {
        userId: state,
        provider: "strava",
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt: new Date(tokenData.expires_at * 1000),
        externalId: String(tokenData.athlete?.id ?? ""),
        scope: tokenData.scope,
        status: "active",
      },
    });

    return NextResponse.redirect(new URL("/settings?strava=connected", req.url));
  } catch (err) {
    console.error("Strava callback error:", err);
    return NextResponse.redirect(new URL("/settings?strava=error", req.url));
  }
}
