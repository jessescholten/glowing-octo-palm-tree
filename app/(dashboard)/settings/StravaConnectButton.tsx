"use client";

import { Button } from "@/components/ui/button";

export function StravaConnectButton() {
  return (
    <Button
      onClick={() => (window.location.href = "/api/integrations/strava")}
      className="bg-[#FC4C02] hover:bg-[#e04402] text-white border-none"
    >
      Connect with Strava
    </Button>
  );
}
