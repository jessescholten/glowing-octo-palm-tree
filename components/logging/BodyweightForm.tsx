"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface BodyweightFormProps {
  goalKg?: number;
  latestKg?: number;
}

export function BodyweightForm({ goalKg = 85, latestKg }: BodyweightFormProps) {
  const router = useRouter();
  const [weight, setWeight] = useState(latestKg?.toString() ?? "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!weight) return;
    setLoading(true);

    await fetch("/api/bodyweight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weightKg: parseFloat(weight) }),
    });

    setLoading(false);
    setSuccess(true);
    router.refresh();
    setTimeout(() => setSuccess(false), 2000);
  }

  const diff = weight && latestKg ? parseFloat(weight) - latestKg : null;
  const toGoal = weight ? goalKg - parseFloat(weight) : null;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Input
        label="Body weight (kg)"
        type="number"
        step="0.1"
        min="40"
        max="200"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
        placeholder="83.0"
        required
      />

      {weight && (
        <div className="flex gap-4 text-xs">
          {toGoal !== null && toGoal !== 0 && (
            <span className={toGoal > 0 ? "text-amber-400" : "text-green-400"}>
              {toGoal > 0 ? `${toGoal.toFixed(1)} kg to goal` : `${Math.abs(toGoal).toFixed(1)} kg above goal`}
            </span>
          )}
          {diff !== null && diff !== 0 && (
            <span className="text-gray-500">
              {diff > 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1)} vs yesterday
            </span>
          )}
        </div>
      )}

      <Button type="submit" loading={loading} variant={success ? "success" : "primary"}>
        {success ? "✓ Saved" : "Log weight"}
      </Button>
    </form>
  );
}
