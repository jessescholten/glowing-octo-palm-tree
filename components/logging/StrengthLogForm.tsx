"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { ExerciseTemplateItem } from "@/types";

interface ExerciseEntry {
  name: string;
  sets: { setNumber: number; reps: string; weightKg: string; isBodyweight: boolean }[];
}

interface StrengthLogFormProps {
  sessionId: string;
  templateExercises?: ExerciseTemplateItem[];
}

const rpeOptions = Array.from({ length: 10 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1}/10`,
}));

export function StrengthLogForm({ sessionId, templateExercises = [] }: StrengthLogFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [rpe, setRpe] = useState("");
  const [notes, setNotes] = useState("");

  // Initialize from template
  const initExercises = (): ExerciseEntry[] => {
    if (templateExercises.length === 0) {
      return [{ name: "", sets: [{ setNumber: 1, reps: "", weightKg: "", isBodyweight: false }] }];
    }
    return templateExercises.map((ex) => ({
      name: ex.name,
      sets: Array.from({ length: ex.sets ?? 3 }, (_, i) => ({
        setNumber: i + 1,
        reps: ex.reps === "max" ? "" : ex.reps ?? "",
        weightKg: "",
        isBodyweight: ex.reps === "max" || ex.name.toLowerCase().includes("pull-up") || ex.name.toLowerCase().includes("dip"),
      })),
    }));
  };

  const [exercises, setExercises] = useState<ExerciseEntry[]>(initExercises);

  function updateSet(
    exIdx: number,
    setIdx: number,
    field: string,
    value: string | boolean
  ) {
    setExercises((prev) => {
      const next = [...prev];
      next[exIdx] = {
        ...next[exIdx],
        sets: next[exIdx].sets.map((s, i) =>
          i === setIdx ? { ...s, [field]: value } : s
        ),
      };
      return next;
    });
  }

  function addSet(exIdx: number) {
    setExercises((prev) => {
      const next = [...prev];
      const ex = next[exIdx];
      next[exIdx] = {
        ...ex,
        sets: [
          ...ex.sets,
          {
            setNumber: ex.sets.length + 1,
            reps: "",
            weightKg: "",
            isBodyweight: ex.sets[0]?.isBodyweight ?? false,
          },
        ],
      };
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      rpe: rpe ? parseInt(rpe) : undefined,
      notes: notes || undefined,
      exercises: exercises
        .filter((ex) => ex.name)
        .map((ex, i) => ({
          name: ex.name,
          order: i,
          sets: ex.sets
            .filter((s) => s.reps)
            .map((s) => ({
              setNumber: s.setNumber,
              reps: parseInt(s.reps),
              weightKg: s.weightKg ? parseFloat(s.weightKg) : undefined,
              isBodyweight: s.isBodyweight,
            })),
        })),
    };

    const res = await fetch(`/api/sessions/${sessionId}/log/strength`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error?.message ?? "Failed to save");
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
        <p className="text-green-400 font-semibold">Strength session logged!</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {exercises.map((ex, exIdx) => (
        <div key={exIdx} className="rounded-xl border border-gray-800/60 bg-gray-900/50 p-4">
          {/* Exercise name */}
          <Input
            label={`Exercise ${exIdx + 1}`}
            value={ex.name}
            onChange={(e) =>
              setExercises((prev) => {
                const next = [...prev];
                next[exIdx] = { ...next[exIdx], name: e.target.value };
                return next;
              })
            }
            placeholder="e.g. Bench Press"
            className="mb-3"
          />

          {/* Sets */}
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-4 gap-2 text-xs text-gray-600 uppercase tracking-wider px-1">
              <span>Set</span>
              <span>Reps</span>
              <span>Weight kg</span>
              <span>BW?</span>
            </div>
            {ex.sets.map((s, setIdx) => (
              <div key={setIdx} className="grid grid-cols-4 gap-2 items-center">
                <span className="text-xs text-gray-600 text-center">{s.setNumber}</span>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={s.reps}
                  onChange={(e) => updateSet(exIdx, setIdx, "reps", e.target.value)}
                  placeholder="10"
                  className="h-9 rounded-lg border border-gray-700 bg-gray-900 px-2 text-sm text-gray-100 focus:border-orange-500 focus:outline-none text-center"
                />
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={s.weightKg}
                  onChange={(e) => updateSet(exIdx, setIdx, "weightKg", e.target.value)}
                  placeholder={s.isBodyweight ? "—" : "80"}
                  disabled={s.isBodyweight}
                  className="h-9 rounded-lg border border-gray-700 bg-gray-900 px-2 text-sm text-gray-100 focus:border-orange-500 focus:outline-none text-center disabled:opacity-40"
                />
                <label className="flex items-center justify-center">
                  <input
                    type="checkbox"
                    checked={s.isBodyweight}
                    onChange={(e) => updateSet(exIdx, setIdx, "isBodyweight", e.target.checked)}
                    className="accent-orange-500"
                  />
                </label>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => addSet(exIdx)}
            className="mt-3 text-xs text-gray-600 hover:text-gray-400 transition-colors"
          >
            + Add set
          </button>
        </div>
      ))}

      {/* Session-level */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Select
            label="Session RPE"
            value={rpe}
            onChange={(e) => setRpe(e.target.value)}
            options={rpeOptions}
            placeholder="Overall effort"
          />
        </div>
      </div>

      <Textarea
        label="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="How did it feel? PRs? Issues?"
      />

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <Button type="submit" loading={loading} size="lg" className="w-full">
        Save strength log
      </Button>
    </form>
  );
}
