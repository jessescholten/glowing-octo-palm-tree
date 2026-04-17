// Rule-based readiness and recovery logic.
// Designed so AI coaching can be layered on top later without refactoring.

export type ReadinessLevel = "green" | "yellow" | "red";

export interface RecoverySnapshot {
  sleepHours?: number | null;
  sleepQuality?: number | null;
  fatigue?: number | null;      // 1-10
  soreness?: number | null;     // 1-10
  motivation?: number | null;   // 1-10
  elbowPain?: number | null;    // 0-10
  shoulderPain?: number | null; // 0-10
  kneePain?: number | null;
}

export interface ReadinessWarning {
  level: "info" | "warning" | "danger";
  code: string;
  title: string;
  message: string;
  affectedSessionTypes?: string[];
}

export interface ReadinessResult {
  level: ReadinessLevel;
  score: number; // 0-100
  warnings: ReadinessWarning[];
  recommendation: string;
}

// Session types with elbow/shoulder load
const ELBOW_RISK_SESSIONS = ["murph_circuit", "murph_prep", "strength_upper_hypertrophy"];
const SHOULDER_RISK_SESSIONS = ["murph_circuit", "murph_prep", "strength_upper_heavy", "strength_upper_hypertrophy"];
const HIGH_CNS_SESSIONS = ["run_intervals", "run_tempo", "strength_upper_heavy", "strength_posterior"];

export function assessReadiness(snapshot: RecoverySnapshot): ReadinessResult {
  const warnings: ReadinessWarning[] = [];
  let score = 100;

  const fatigue = snapshot.fatigue ?? 5;
  const soreness = snapshot.soreness ?? 5;
  const sleepHours = snapshot.sleepHours ?? 7;
  const elbowPain = snapshot.elbowPain ?? 0;
  const shoulderPain = snapshot.shoulderPain ?? 0;

  // ---- Sleep penalty ----
  if (sleepHours < 6) {
    score -= 25;
    warnings.push({
      level: "danger",
      code: "low_sleep_critical",
      title: "Very low sleep",
      message: `${sleepHours.toFixed(1)}h sleep is too low for training quality. Consider cutting session volume by 30–40% or doing full rest.`,
    });
  } else if (sleepHours < 7) {
    score -= 12;
    warnings.push({
      level: "warning",
      code: "low_sleep",
      title: "Below target sleep",
      message: `${sleepHours.toFixed(1)}h sleep — aim for 7.5–9h for optimal hybrid athlete recovery.`,
    });
  }

  // ---- Fatigue penalty ----
  if (fatigue >= 8) {
    score -= 30;
    warnings.push({
      level: "danger",
      code: "high_fatigue",
      title: "High fatigue",
      message: "Fatigue is very high. Scale down intensity. High-CNS sessions (intervals, heavy lifts) are not advisable today.",
      affectedSessionTypes: HIGH_CNS_SESSIONS,
    });
  } else if (fatigue >= 6) {
    score -= 15;
    warnings.push({
      level: "warning",
      code: "elevated_fatigue",
      title: "Elevated fatigue",
      message: "Fatigue is elevated. Consider reducing intensity or volume by 20%. Keep the run but drop pace targets.",
    });
  }

  // ---- Soreness penalty ----
  if (soreness >= 8) {
    score -= 20;
    warnings.push({
      level: "danger",
      code: "high_soreness",
      title: "High muscle soreness",
      message: "Very high soreness detected. Prioritise light aerobic work and mobility. Heavy lifts risk injury today.",
    });
  } else if (soreness >= 6) {
    score -= 10;
    warnings.push({
      level: "warning",
      code: "elevated_soreness",
      title: "Notable soreness",
      message: "Soreness is notable — ensure warm-up is thorough. Lower strength loads if needed.",
    });
  }

  // ---- Combined fatigue + soreness + sleep overload rule ----
  if (fatigue >= 7 && soreness >= 7 && sleepHours < 6.5) {
    score -= 20;
    warnings.push({
      level: "danger",
      code: "overload_triple",
      title: "Overload pattern detected",
      message:
        "High fatigue + high soreness + poor sleep simultaneously. This pattern signals systemic overload. Strongly recommend rest or light Zone 2 only today. Skipping training today protects performance for the rest of the week.",
    });
  }

  // ---- Elbow pain warnings ----
  if (elbowPain >= 7) {
    score -= 25;
    warnings.push({
      level: "danger",
      code: "elbow_pain_critical",
      title: "Significant elbow pain",
      message:
        "Elbow pain is high. Avoid all pull-up, dip, and pressing movements today. See a physio if this persists. Rotator cuff and elbow injuries take months to recover — do not push through.",
      affectedSessionTypes: [...ELBOW_RISK_SESSIONS, "strength_upper_heavy"],
    });
  } else if (elbowPain >= 4) {
    score -= 12;
    warnings.push({
      level: "warning",
      code: "elbow_pain_moderate",
      title: "Elbow pain — pull-up sessions at risk",
      message:
        "Moderate elbow pain. Be cautious on pull-up-heavy sessions. Reduce volume by 50%, avoid full lock-out. Warm up carefully.",
      affectedSessionTypes: ELBOW_RISK_SESSIONS,
    });
  } else if (elbowPain >= 2) {
    score -= 5;
    warnings.push({
      level: "info",
      code: "elbow_pain_mild",
      title: "Mild elbow discomfort",
      message: "Mild elbow discomfort noted. Monitor during pull-ups and dips. Stop if it escalates.",
      affectedSessionTypes: ELBOW_RISK_SESSIONS,
    });
  }

  // ---- Shoulder pain warnings ----
  if (shoulderPain >= 6) {
    score -= 20;
    warnings.push({
      level: "danger",
      code: "shoulder_pain_critical",
      title: "Significant shoulder pain",
      message:
        "Shoulder pain is high. Avoid overhead pressing, pull-ups, and dips today. Rotator cuff injuries can become chronic — protect this.",
      affectedSessionTypes: SHOULDER_RISK_SESSIONS,
    });
  } else if (shoulderPain >= 3) {
    score -= 8;
    warnings.push({
      level: "warning",
      code: "shoulder_pain_moderate",
      title: "Shoulder discomfort",
      message: "Shoulder pain noted. Warm up rotator cuff carefully before overhead work. Reduce pressing volume.",
      affectedSessionTypes: SHOULDER_RISK_SESSIONS,
    });
  }

  // Clamp score
  score = Math.max(0, Math.min(100, score));

  // Determine level
  let level: ReadinessLevel = "green";
  if (score < 50) level = "red";
  else if (score < 75) level = "yellow";

  // Recommendation
  let recommendation: string;
  if (level === "red") {
    recommendation = "Rest or light recovery work only. Protecting your body today is the best training decision.";
  } else if (level === "yellow") {
    recommendation = "Proceed with reduced intensity. Scale down volume and skip CNS-heavy work if possible.";
  } else {
    recommendation = "Readiness is good. Execute the plan.";
  }

  return { level, score, warnings, recommendation };
}

export interface WeekloadWarning {
  code: string;
  title: string;
  message: string;
}

export function assessWeeklyRunLoad(currentKm: number, previousKm: number): WeekloadWarning[] {
  const warnings: WeekloadWarning[] = [];

  if (previousKm === 0) return warnings;

  const increasePercent = ((currentKm - previousKm) / previousKm) * 100;

  if (increasePercent > 15) {
    warnings.push({
      code: "run_volume_spike",
      title: "Weekly running volume spike",
      message: `Running volume increased ${increasePercent.toFixed(0)}% vs last week. The 10% rule suggests ≤10% weekly increase to reduce injury risk. Monitor for fatigue and shin/joint pain.`,
    });
  }

  if (currentKm > 70) {
    warnings.push({
      code: "run_volume_high",
      title: "High weekly volume",
      message: `${currentKm.toFixed(1)} km is above the upper target (70 km). Ensure recovery is prioritised and consider dropping one easy session.`,
    });
  }

  return warnings;
}

export function assessAnchorDayRisk(satSessionStatus: string | null): WeekloadWarning[] {
  if (satSessionStatus === "skipped") {
    return [
      {
        code: "anchor_missed",
        title: "Anchor session missed",
        message:
          "Saturday long run was skipped. This is the anchor of the week — missing it compromises the marathon training block. Consider a makeup run on Sunday if fatigue allows.",
      },
    ];
  }
  return [];
}

export function getReadinessColor(level: ReadinessLevel): string {
  const colors: Record<ReadinessLevel, string> = {
    green: "text-green-400",
    yellow: "text-amber-400",
    red: "text-red-400",
  };
  return colors[level];
}

export function getReadinessBg(level: ReadinessLevel): string {
  const colors: Record<ReadinessLevel, string> = {
    green: "bg-green-500/10 border-green-500/30",
    yellow: "bg-amber-500/10 border-amber-500/30",
    red: "bg-red-500/10 border-red-500/30",
  };
  return colors[level];
}
