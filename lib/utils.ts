import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, startOfWeek, endOfWeek, addDays, isSameDay } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPace(secPerKm: number): string {
  const mins = Math.floor(secPerKm / 60);
  const secs = secPerKm % 60;
  return `${mins}:${secs.toString().padStart(2, "0")} /km`;
}

export function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}min`;
  return `${h}h ${m}min`;
}

export function formatMarathonTime(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function getWeekBounds(date: Date = new Date()) {
  const start = startOfWeek(date, { weekStartsOn: 1 }); // Monday
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return { start, end };
}

export function getWeekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

export function getDayLabel(date: Date): string {
  return format(date, "EEE d MMM");
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

export function formatDate(date: Date | string, fmt = "d MMM yyyy"): string {
  return format(new Date(date), fmt);
}

export function formatShortDate(date: Date | string): string {
  return format(new Date(date), "d MMM");
}

export function getSessionTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    run_intervals: "Interval Run",
    run_zone2: "Zone 2 Run",
    run_tempo: "Tempo Run",
    run_long: "Long Run",
    run_easy: "Easy Run / Incline Walk",
    bike_row: "Bike / Row",
    strength_upper_heavy: "Upper — Heavy",
    strength_upper_hypertrophy: "Upper — Hypertrophy",
    strength_lower: "Lower Strength",
    strength_posterior: "Posterior Chain",
    murph_circuit: "Murph Circuit",
    murph_prep: "Murph Prep",
    mobility: "Mobility",
    rest: "Rest",
  };
  return labels[type] ?? type;
}

export function getSessionTypeCategory(type: string): "run" | "strength" | "murph" | "mobility" | "rest" {
  if (type.startsWith("run_") || type === "bike_row") return "run";
  if (type.startsWith("strength_")) return "strength";
  if (type.startsWith("murph_")) return "murph";
  if (type === "mobility") return "mobility";
  return "rest";
}

export function getSessionColor(type: string): string {
  const cat = getSessionTypeCategory(type);
  const colors: Record<string, string> = {
    run: "text-orange-400",
    strength: "text-blue-400",
    murph: "text-purple-400",
    mobility: "text-green-400",
    rest: "text-gray-500",
  };
  return colors[cat] ?? "text-gray-400";
}

export function getSessionBg(type: string): string {
  const cat = getSessionTypeCategory(type);
  const colors: Record<string, string> = {
    run: "bg-orange-500/10 border-orange-500/20",
    strength: "bg-blue-500/10 border-blue-500/20",
    murph: "bg-purple-500/10 border-purple-500/20",
    mobility: "bg-green-500/10 border-green-500/20",
    rest: "bg-gray-800/50 border-gray-700/30",
  };
  return colors[cat] ?? "bg-gray-800/50 border-gray-700/30";
}

export function getRpeLabel(rpe: number): string {
  if (rpe <= 3) return "Easy";
  if (rpe <= 5) return "Moderate";
  if (rpe <= 7) return "Hard";
  if (rpe <= 9) return "Very Hard";
  return "Max";
}

export function getDayOfWeekName(dayOfWeek: number): string {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  return days[dayOfWeek] ?? "Unknown";
}

export function roundTo(value: number, decimals = 1): number {
  return Math.round(value * 10 ** decimals) / 10 ** decimals;
}
