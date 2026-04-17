"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";

interface LiftDataPoint {
  date: Date | string;
  weightKg: number;
}

interface StrengthChartProps {
  data: Record<string, LiftDataPoint[]>;
}

const LIFT_COLORS: Record<string, string> = {
  "Bench Press": "#3b82f6",
  "Back Squat": "#f97316",
  "Conventional Deadlift": "#a855f7",
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-xl">
      <p className="text-xs text-gray-500 mb-2">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="text-sm font-semibold" style={{ color: p.color }}>
          {p.name}: {p.value} kg
        </p>
      ))}
    </div>
  );
};

export function StrengthChart({ data }: StrengthChartProps) {
  // Merge all dates
  const allDates = new Set<string>();
  for (const points of Object.values(data)) {
    for (const p of points) {
      allDates.add(format(new Date(p.date), "d MMM"));
    }
  }

  const sorted = Array.from(allDates).sort();

  const chartData = sorted.map((dateStr) => {
    const entry: Record<string, string | number> = { date: dateStr };
    for (const [lift, points] of Object.entries(data)) {
      const match = points.find((p) => format(new Date(p.date), "d MMM") === dateStr);
      if (match) entry[lift] = match.weightKg;
    }
    return entry;
  });

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#6b7280" }} />
        <YAxis tick={{ fontSize: 10, fill: "#6b7280" }} unit=" kg" />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => <span className="text-xs text-gray-400">{value}</span>}
          wrapperStyle={{ paddingTop: 8 }}
        />
        {Object.keys(data).map((lift) => (
          <Line
            key={lift}
            type="monotone"
            dataKey={lift}
            stroke={LIFT_COLORS[lift] ?? "#6b7280"}
            strokeWidth={2}
            dot={{ fill: LIFT_COLORS[lift] ?? "#6b7280", r: 3 }}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
