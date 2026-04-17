import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number; // 0-100
  max?: number;
  label?: string;
  sublabel?: string;
  color?: "orange" | "blue" | "green" | "red" | "amber";
  size?: "sm" | "md";
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  sublabel,
  color = "orange",
  size = "md",
  className,
}: ProgressBarProps) {
  const pct = Math.min(100, (value / max) * 100);

  const trackColors = {
    orange: "bg-orange-500",
    blue: "bg-blue-500",
    green: "bg-green-500",
    red: "bg-red-500",
    amber: "bg-amber-500",
  };

  const heights = { sm: "h-1.5", md: "h-2" };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {(label || sublabel) && (
        <div className="flex items-center justify-between">
          {label && <span className="text-xs text-gray-400">{label}</span>}
          {sublabel && <span className="text-xs font-medium text-gray-200">{sublabel}</span>}
        </div>
      )}
      <div className={cn("w-full bg-gray-800 rounded-full overflow-hidden", heights[size])}>
        <div
          className={cn("h-full rounded-full transition-all duration-500", trackColors[color])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
