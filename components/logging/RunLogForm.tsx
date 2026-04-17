"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface RunLogFormProps {
  sessionId: string;
  initial?: {
    distanceKm?: number;
    durationMins?: number;
    avgHrBpm?: number;
    rpe?: number;
    notes?: string;
  };
}

const rpeOptions = Array.from({ length: 10 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1} — ${getRpeLabel(i + 1)}`,
}));

function getRpeLabel(rpe: number): string {
  if (rpe <= 3) return "Easy";
  if (rpe <= 5) return "Moderate";
  if (rpe <= 7) return "Hard";
  if (rpe <= 9) return "Very Hard";
  return "Max";
}

export function RunLogForm({ sessionId, initial }: RunLogFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [distanceKm, setDistanceKm] = useState(initial?.distanceKm?.toString() ?? "");
  const [durationH, setDurationH] = useState("");
  const [durationMin, setDurationMin] = useState(
    initial?.durationMins?.toString() ?? ""
  );
  const [avgHr, setAvgHr] = useState(initial?.avgHrBpm?.toString() ?? "");
  const [rpe, setRpe] = useState(initial?.rpe?.toString() ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const totalMins =
      parseInt(durationH || "0") * 60 + parseInt(durationMin || "0");

    if (!distanceKm || totalMins === 0) {
      setError("Distance and duration are required.");
      setLoading(false);
      return;
    }

    const res = await fetch(`/api/sessions/${sessionId}/log/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        distanceKm: parseFloat(distanceKm),
        durationMins: totalMins,
        avgHrBpm: avgHr ? parseInt(avgHr) : undefined,
        rpe: rpe ? parseInt(rpe) : undefined,
        notes: notes || undefined,
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error?.message ?? "Failed to save log");
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push(`/session/${sessionId}`), 800);
    router.refresh();
  }

  if (success) {
    return (
      <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-6 text-center">
        <p className="text-2xl mb-2">✓</p>
        <p className="text-green-400 font-semibold">Run logged!</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Distance (km)"
        type="number"
        step="0.1"
        min="0"
        value={distanceKm}
        onChange={(e) => setDistanceKm(e.target.value)}
        placeholder="12.0"
        required
      />

      <div className="flex gap-3">
        <Input
          label="Duration — hours"
          type="number"
          min="0"
          max="24"
          value={durationH}
          onChange={(e) => setDurationH(e.target.value)}
          placeholder="0"
          className="flex-1"
        />
        <Input
          label="— minutes"
          type="number"
          min="0"
          max="59"
          value={durationMin}
          onChange={(e) => setDurationMin(e.target.value)}
          placeholder="45"
          required
          className="flex-1"
        />
      </div>

      <Input
        label="Avg HR (bpm, optional)"
        type="number"
        min="60"
        max="220"
        value={avgHr}
        onChange={(e) => setAvgHr(e.target.value)}
        placeholder="142"
      />

      <Select
        label="RPE (1–10)"
        value={rpe}
        onChange={(e) => setRpe(e.target.value)}
        options={rpeOptions}
        placeholder="Select effort level"
      />

      <Textarea
        label="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="How did it feel? Splits? Conditions?"
      />

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <Button type="submit" loading={loading} size="lg" className="w-full">
        Save run log
      </Button>
    </form>
  );
}
