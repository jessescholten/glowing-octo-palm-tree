"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { format } from "date-fns";

interface AdherenceChartProps {
  data: { weekStart: Date | string; completionRate: number; runKm: number }[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-xl">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-bold text-green-400">
        {Math.round(payload[0]?.value ?? 0)}% compliance
      </p>
    </div>
  );
};

export function AdherenceChart({ data }: AdherenceChartProps) {
  const chartData = data.map((d) => ({
    week: format(new Date(d.weekStart), "d MMM"),
    rate: d.completionRate,
  }));

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="week" tick={{ fontSize: 10, fill: "#6b7280" }} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#6b7280" }} unit="%" />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="rate" radius={[3, 3, 0, 0]}>
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.rate >= 85 ? "#22c55e" : entry.rate >= 60 ? "#f59e0b" : "#ef4444"}
              fillOpacity={0.8}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
