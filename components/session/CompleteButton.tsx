"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface CompleteButtonProps {
  sessionId: string;
  isCompleted: boolean;
}

export function CompleteButton({ sessionId, isCompleted }: CompleteButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    const url = `/api/sessions/${sessionId}/complete`;
    const method = isCompleted ? "DELETE" : "POST";
    await fetch(url, { method });
    setLoading(false);
    router.refresh();
  }

  return (
    <Button
      onClick={toggle}
      loading={loading}
      variant={isCompleted ? "secondary" : "success"}
      size="lg"
      className="w-full"
    >
      {isCompleted ? "Mark as not completed" : "✓ Mark as Completed"}
    </Button>
  );
}
