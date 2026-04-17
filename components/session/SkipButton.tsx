"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function SkipButton({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function skip() {
    setLoading(true);
    await fetch(`/api/sessions/${sessionId}/skip`, { method: "POST" });
    setLoading(false);
    router.refresh();
  }

  return (
    <Button onClick={skip} loading={loading} variant="ghost" size="md">
      Skip session
    </Button>
  );
}
