"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

interface SliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  low?: string;
  high?: string;
  hint?: string;
  highlightHigh?: boolean; // true = high values are bad
}

function Slider({ label, value, onChange, min = 1, max = 10, low, high, hint, highlightHigh = true }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  const isHigh = value >= 7;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</label>
        <span className={`text-sm font-bold tabular-nums ${highlightHigh && isHigh ? "text-red-400" : !highlightHigh && isHigh ? "text-green-400" : "text-gray-300"}`}>
          {value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full accent-orange-500 cursor-pointer"
      />
      <div className="flex justify-between text-xs text-gray-600">
        {low && <span>{low}</span>}
        {high && <span>{high}</span>}
      </div>
      {hint && <p className="text-xs text-gray-600">{hint}</p>}
    </div>
  );
}

interface RecoveryLogFormProps {
  initial?: {
    sleepHours?: number;
    sleepQuality?: number;
    fatigue?: number;
    soreness?: number;
    motivation?: number;
    elbowPain?: number;
    shoulderPain?: number;
    kneePain?: number;
    notes?: string;
  };
}

export function RecoveryLogForm({ initial }: RecoveryLogFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [sleepHours, setSleepHours] = useState(initial?.sleepHours ?? 7.5);
  const [sleepQuality, setSleepQuality] = useState(initial?.sleepQuality ?? 3);
  const [fatigue, setFatigue] = useState(initial?.fatigue ?? 4);
  const [soreness, setSoreness] = useState(initial?.soreness ?? 3);
  const [motivation, setMotivation] = useState(initial?.motivation ?? 7);
  const [elbowPain, setElbowPain] = useState(initial?.elbowPain ?? 0);
  const [shoulderPain, setShoulderPain] = useState(initial?.shoulderPain ?? 0);
  const [kneePain, setKneePain] = useState(initial?.kneePain ?? 0);
  const [notes, setNotes] = useState(initial?.notes ?? "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/recovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sleepHours,
        sleepQuality,
        fatigue,
        soreness,
        motivation,
        elbowPain,
        shoulderPain,
        kneePain,
        notes: notes || undefined,
      }),
    });

    setLoading(false);

    if (!res.ok) {
      setError("Failed to save recovery log");
      return;
    }

    setSuccess(true);
    router.refresh();
  }

  if (success) {
    return (
      <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-6 text-center">
        <p className="text-2xl mb-2">✓</p>
        <p className="text-green-400 font-semibold">Recovery logged!</p>
        <button
          onClick={() => setSuccess(false)}
          className="text-xs text-gray-500 mt-2 hover:text-gray-400"
        >
          Edit
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Sleep */}
      <div className="rounded-xl border border-gray-800/60 bg-gray-900/50 p-4 flex flex-col gap-4">
        <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold">Sleep</h3>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Hours slept</label>
            <span className={`text-sm font-bold ${sleepHours >= 7.5 ? "text-green-400" : sleepHours >= 6 ? "text-amber-400" : "text-red-400"}`}>
              {sleepHours.toFixed(1)}h
            </span>
          </div>
          <input
            type="range"
            min={3}
            max={12}
            step={0.5}
            value={sleepHours}
            onChange={(e) => setSleepHours(parseFloat(e.target.value))}
            className="w-full accent-orange-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-600">
            <span>3h</span>
            <span className="text-green-600">Target: 7.5–9h</span>
            <span>12h</span>
          </div>
        </div>

        <Slider
          label="Sleep quality"
          value={sleepQuality}
          onChange={setSleepQuality}
          min={1}
          max={5}
          low="Poor"
          high="Excellent"
          highlightHigh={false}
        />
      </div>

      {/* Recovery metrics */}
      <div className="rounded-xl border border-gray-800/60 bg-gray-900/50 p-4 flex flex-col gap-4">
        <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold">Recovery</h3>

        <Slider
          label="Fatigue"
          value={fatigue}
          onChange={setFatigue}
          low="Fresh"
          high="Exhausted"
          hint="Overall energy and CNS fatigue"
        />
        <Slider
          label="Soreness"
          value={soreness}
          onChange={setSoreness}
          low="None"
          high="Very sore"
          hint="Muscle soreness"
        />
        <Slider
          label="Motivation"
          value={motivation}
          onChange={setMotivation}
          low="None"
          high="High"
          highlightHigh={false}
        />
      </div>

      {/* Pain flags — critical for injury management */}
      <div className="rounded-xl border border-gray-800/60 bg-gray-900/50 p-4 flex flex-col gap-4">
        <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
          Joint Status <span className="text-red-400">— important</span>
        </h3>
        <p className="text-xs text-gray-600">
          0 = no pain. Log honestly — this drives pull-up/shoulder session warnings.
        </p>

        <Slider
          label="Elbow pain"
          value={elbowPain}
          onChange={setElbowPain}
          min={0}
          max={10}
          low="None"
          high="Severe"
          hint="Both elbows — critical for pull-up/dip management"
        />
        <Slider
          label="Shoulder pain"
          value={shoulderPain}
          onChange={setShoulderPain}
          min={0}
          max={10}
          low="None"
          high="Severe"
          hint="Rotator cuff and shoulder girdle"
        />
        <Slider
          label="Knee pain"
          value={kneePain}
          onChange={setKneePain}
          min={0}
          max={10}
          low="None"
          high="Severe"
        />
      </div>

      <Textarea
        label="Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Anything notable about today's recovery?"
      />

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <Button type="submit" loading={loading} size="lg" className="w-full">
        Save recovery log
      </Button>
    </form>
  );
}
