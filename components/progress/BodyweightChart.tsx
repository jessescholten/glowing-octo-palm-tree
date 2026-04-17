"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";

interface BodyweightChartProps {
  data: { date: Date | string; weightKg: number }[];
  goalKg?: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-xl">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-bold text-orange-400">{payload[0]?.value?.toFixed(1)} kg</p>
    </div>
  );
};

export function BodyweightChart({ data, goalKg = 85 }: BodyweightChartProps) {
  const chartData = data
    .slice()
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((d) => ({
      date: format(new Date(d.date), "d MMM"),
      weight: d.weightKg,
    }));

  const weights = chartData.map((d) => d.weight);
  const minW = Math.floor(Math.min(...weights) - 1);
  const maxW = Math.ceil(Math.max(Math.max(...weights), goalKg) + 1);

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="bwGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#6b7280" }} />
        <YAxis domain={[minW, maxW]} tick={{ fontSize: 10, fill: "#6b7280" }} unit=" kg" />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine
          y={goalKg}
          stroke="#22c55e"
          strokeDasharray="4 4"
          strokeOpacity={0.6}
          label={{ value: `Goal: ${goalKg}kg`, position: "right", fontSize: 10, fill: "#22c55e" }}
        />
        <Area
          type="monotone"
          dataKey="weight"
          stroke="#f97316"
          strokeWidth={2}
          fill="url(#bwGradient)"
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
