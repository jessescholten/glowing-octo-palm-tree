import { cn } from "@/lib/utils";

interface StatProps {
  label: string;
  value: string | number;
  sublabel?: string;
  highlight?: boolean;
  className?: string;
}

export function Stat({ label, value, sublabel, highlight, className }: StatProps) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <p className="text-xs uppercase tracking-wider text-gray-500">{label}</p>
      <p className={cn("text-2xl font-bold tabular-nums", highlight ? "text-orange-400" : "text-gray-100")}>
        {value}
      </p>
      {sublabel && <p className="text-xs text-gray-500">{sublabel}</p>}
    </div>
  );
}
