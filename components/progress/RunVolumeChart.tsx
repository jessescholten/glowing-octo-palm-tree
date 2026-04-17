"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { format } from "date-fns";

interface RunVolumeData {
  weekStart: Date | string;
  runKm: number;
  completionRate: number;
}

interface RunVolumeChartProps {
  data: RunVolumeData[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-xl">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-bold text-orange-400">{payload[0]?.value?.toFixed(1)} km</p>
      {payload[0]?.payload?.completionRate !== undefined && (
        <p className="text-xs text-gray-400">
          Compliance: {Math.round(payload[0].payload.completionRate)}%
        </p>
      )}
    </div>
  );
};

export function RunVolumeChart({ data }: RunVolumeChartProps) {
  const chartData = data.map((d) => ({
    week: format(new Date(d.weekStart), "d MMM"),
    km: d.runKm,
    completionRate: d.completionRate,
    overTarget: d.runKm > 70,
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="week" tick={{ fontSize: 11, fill: "#6b7280" }} />
        <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} unit=" km" />
        <Tooltip content={<CustomTooltip />} />
        {/* Target range bands */}
        <ReferenceLine y={55} stroke="#22c55e" strokeDasharray="4 4" strokeOpacity={0.4} />
        <ReferenceLine y={70} stroke="#f59e0b" strokeDasharray="4 4" strokeOpacity={0.4} />
        <Bar
          dataKey="km"
          fill="#f97316"
          radius={[3, 3, 0, 0]}
          fillOpacity={0.85}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
