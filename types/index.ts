// App-level TypeScript types that extend Prisma models with relations

export type SessionStatus = "planned" | "completed" | "skipped" | "rescheduled";
export type SessionSlot = "morning" | "evening";
export type SessionCategory = "run" | "strength" | "murph" | "mobility" | "rest";

export interface WorkoutSessionWithRelations {
  id: string;
  trainingWeekId: string;
  templateId: string | null;
  date: Date;
  slot: string;
  title: string;
  type: string;
  status: string;
  isAnchor: boolean;
  completedAt: Date | null;
  notes: string | null;
  template?: {
    id: string;
    dayOfWeek: number;
    slot: string;
    title: string;
    type: string;
    goal: string;
    description: string | null;
    isAnchor: boolean;
    warningTags: string | null;
    targetDistanceMinKm: number | null;
    targetDistanceMaxKm: number | null;
    targetDurationMins: number | null;
    exercises: ExerciseTemplateItem[];
  } | null;
  runLog?: RunLogItem | null;
  strengthLog?: StrengthLogItem | null;
}

export interface ExerciseTemplateItem {
  id: string;
  name: string;
  sets: number | null;
  reps: string | null;
  notes: string | null;
  order: number;
}

export interface RunLogItem {
  id: string;
  distanceKm: number;
  durationMins: number;
  avgPaceSecPerKm: number | null;
  avgHrBpm: number | null;
  maxHrBpm: number | null;
  elevationM: number | null;
  rpe: number | null;
  notes: string | null;
  stravaActivityId: string | null;
  date: Date;
}

export interface StrengthLogItem {
  id: string;
  rpe: number | null;
  notes: string | null;
  date: Date;
  exercises: ExerciseLogItem[];
}

export interface ExerciseLogItem {
  id: string;
  name: string;
  order: number;
  notes: string | null;
  sets: SetLogItem[];
}

export interface SetLogItem {
  id: string;
  setNumber: number;
  reps: number;
  weightKg: number | null;
  isBodyweight: boolean;
  rpe: number | null;
}

export interface TrainingWeekWithSessions {
  id: string;
  userId: string;
  weekStart: Date;
  weekEnd: Date;
  notes: string | null;
  sessions: WorkoutSessionWithRelations[];
}

export interface RecoveryLogItem {
  id: string;
  date: Date;
  sleepHours: number | null;
  sleepQuality: number | null;
  fatigue: number | null;
  soreness: number | null;
  motivation: number | null;
  elbowPain: number | null;
  shoulderPain: number | null;
  kneePain: number | null;
  notes: string | null;
}

export interface BodyweightLogItem {
  id: string;
  date: Date;
  weightKg: number;
  notes: string | null;
}

export interface WeekStats {
  totalSessions: number;
  completedSessions: number;
  skippedSessions: number;
  completionRate: number;
  runKm: number;
  longRunStatus: string;
  longRunKm: number | null;
  anchorMissed: boolean;
}

// Form types
export interface RunLogFormData {
  distanceKm: number;
  durationMins: number;
  avgPaceSecPerKm?: number;
  avgHrBpm?: number;
  maxHrBpm?: number;
  elevationM?: number;
  rpe?: number;
  notes?: string;
}

export interface StrengthLogFormData {
  rpe?: number;
  notes?: string;
  exercises: {
    name: string;
    sets: {
      setNumber: number;
      reps: number;
      weightKg?: number;
      isBodyweight?: boolean;
      rpe?: number;
    }[];
  }[];
}

export interface RecoveryLogFormData {
  sleepHours?: number;
  sleepQuality?: number;
  fatigue?: number;
  soreness?: number;
  motivation?: number;
  elbowPain?: number;
  shoulderPain?: number;
  kneePain?: number;
  notes?: string;
}
