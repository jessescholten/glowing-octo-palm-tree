import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding hybrid trainer database...");

  // ============================================================
  // DEMO USER
  // ============================================================
  const hashedPassword = await bcrypt.hash("password123", 10);
  const user = await prisma.user.upsert({
    where: { email: "athlete@hybrid.dev" },
    update: {},
    create: {
      email: "athlete@hybrid.dev",
      password: hashedPassword,
      name: "Hybrid Athlete",
      weightKg: 83,
      heightCm: 189,
      goalWeightKg: 85,
      marathonPrSecs: 14280, // 3:58:00
    },
  });
  console.log(`✅ User: ${user.email}`);

  // ============================================================
  // MONDAY MORNING — Interval Run
  // ============================================================
  const monMorning = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-mon-morning" },
    update: {},
    create: {
      id: "tmpl-mon-morning",
      dayOfWeek: 0,
      slot: "morning",
      title: "Interval Run",
      type: "run_intervals",
      goal: "VO2max / speed development",
      description:
        "6–10 × 400 m at 5K pace with 90 sec rest between reps. Focus on consistent splits — not faster on early reps.",
      warningTags: JSON.stringify(["high_cns"]),
      targetDistanceMinKm: 5,
      targetDistanceMaxKm: 8,
    },
  });

  // ============================================================
  // MONDAY EVENING — Upper Strength (Heavy)
  // Pull-ups intentionally excluded — CNS load + elbow management
  // ============================================================
  const monEvening = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-mon-evening" },
    update: {},
    create: {
      id: "tmpl-mon-evening",
      dayOfWeek: 0,
      slot: "evening",
      title: "Upper Strength — Heavy",
      type: "strength_upper_heavy",
      goal: "Maximal strength — bench, dips, row. No pull-ups today (CNS + elbow management).",
      description:
        "Progressive overload focus. Track weights carefully. Pull-ups are intentionally excluded on Monday — CNS load after intervals and elbow recovery strategy.",
      warningTags: JSON.stringify(["high_cns"]),
      exercises: {
        create: [
          { name: "Bench Press", sets: 4, reps: "5", notes: "Progressive overload — log every session", order: 1 },
          { name: "Weighted Dips", sets: 4, reps: "6-8", notes: "Add weight when hitting 8 on all sets", order: 2 },
          { name: "Barbell Row", sets: 4, reps: "8", notes: "Strict form, controlled eccentric", order: 3 },
          { name: "Hanging Leg Raises", sets: 3, reps: "12", notes: "Core control, no swinging", order: 4 },
        ],
      },
    },
  });

  // ============================================================
  // TUESDAY MORNING — Zone 2 Run
  // ============================================================
  const tueMorning = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-tue-morning" },
    update: {},
    create: {
      id: "tmpl-tue-morning",
      dayOfWeek: 1,
      slot: "morning",
      title: "Zone 2 Run",
      type: "run_zone2",
      goal: "Aerobic base building — conversational pace throughout",
      description:
        "10–14 km easy, conversational pace. If you can't hold a full sentence, slow down. Heart rate should stay in Zone 2 (roughly 130–150 bpm depending on your max).",
      targetDistanceMinKm: 10,
      targetDistanceMaxKm: 14,
    },
  });

  // ============================================================
  // TUESDAY EVENING — Lower Strength
  // ============================================================
  const tueEvening = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-tue-evening" },
    update: {},
    create: {
      id: "tmpl-tue-evening",
      dayOfWeek: 1,
      slot: "evening",
      title: "Lower Strength",
      type: "strength_lower",
      goal: "Squat strength and lower body hypertrophy",
      description: "Squat-focused lower day. Progressive overload on squats.",
      exercises: {
        create: [
          { name: "Back Squat", sets: 5, reps: "5", notes: "Progressive overload — track weekly", order: 1 },
          { name: "Romanian Deadlift", sets: 4, reps: "8", notes: "Feel the hamstring stretch, controlled", order: 2 },
          { name: "Walking Lunges", sets: 3, reps: "20", notes: "10 each leg, bodyweight or light DB", order: 3 },
          { name: "Calf Raises", sets: 4, reps: "15", notes: "Slow eccentric for tendon health", order: 4 },
          { name: "Plank / Ab Circuit", sets: 3, reps: "60s", notes: "Core stability", order: 5 },
        ],
      },
    },
  });

  // ============================================================
  // WEDNESDAY MORNING — Easy Run OR Incline Walk
  // ============================================================
  const wedMorning = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-wed-morning" },
    update: {},
    create: {
      id: "tmpl-wed-morning",
      dayOfWeek: 2,
      slot: "morning",
      title: "Easy Run / Incline Walk",
      type: "run_easy",
      goal: "Active recovery aerobic work OR ultra-prep incline adaptation",
      description:
        "Option A: Easy run 10–14 km at conversational pace.\nOption B: Incline walk 30–45 min at 10–15% gradient. Important for ultra-marathon preparation — trains posterior chain endurance and saves legs vs running.",
      targetDistanceMinKm: 10,
      targetDistanceMaxKm: 14,
      targetDurationMins: 45,
    },
  });

  // ============================================================
  // WEDNESDAY EVENING — Murph Circuit (3 rounds)
  // Reduced from 5 rounds — weekly elbow volume management
  // ============================================================
  const wedEvening = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-wed-evening" },
    update: {},
    create: {
      id: "tmpl-wed-evening",
      dayOfWeek: 2,
      slot: "evening",
      title: "Murph Circuit",
      type: "murph_circuit",
      goal: "Murph preparation — calisthenics volume and conditioning",
      description:
        "3 rounds of: 20 pull-ups, 40 push-ups, 60 air squats.\nReduced from 5 rounds to manage weekly elbow/shoulder volume.\nRest as needed between rounds. Can partition reps (e.g. 5×4 pull-ups, 10×4 push-ups, 15×4 squats per round).",
      warningTags: JSON.stringify(["elbow_risk", "shoulder_risk"]),
      exercises: {
        create: [
          { name: "Pull-ups", sets: 3, reps: "20", notes: "Partition if needed — protect elbows", order: 1 },
          { name: "Push-ups", sets: 3, reps: "40", notes: "Full range of motion", order: 2 },
          { name: "Air Squats", sets: 3, reps: "60", notes: "Bodyweight — consistent depth", order: 3 },
        ],
      },
    },
  });

  // ============================================================
  // THURSDAY MORNING — Tempo Run
  // ============================================================
  const thuMorning = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-thu-morning" },
    update: {},
    create: {
      id: "tmpl-thu-morning",
      dayOfWeek: 3,
      slot: "morning",
      title: "Tempo Run",
      type: "run_tempo",
      goal: "Improve lactate threshold — comfortably hard effort",
      description:
        "6–10 km at tempo/threshold pace — just below the point where you can't hold a conversation. RPE 7–8/10. Can do as continuous tempo or cruise intervals (e.g. 3×2 km with short recovery).",
      targetDistanceMinKm: 6,
      targetDistanceMaxKm: 10,
    },
  });

  // ============================================================
  // THURSDAY EVENING — Upper Hypertrophy
  // Pull-ups return here (Thu + Sun distribution)
  // ============================================================
  const thuEvening = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-thu-evening" },
    update: {},
    create: {
      id: "tmpl-thu-evening",
      dayOfWeek: 3,
      slot: "evening",
      title: "Upper Hypertrophy",
      type: "strength_upper_hypertrophy",
      goal: "Upper body muscle development — volume-based, include pull-ups",
      description:
        "Hypertrophy rep ranges. Pull-ups return on Thursday (distributed away from Monday to protect elbows/rotator cuff). Log max reps on pull-ups and dips.",
      warningTags: JSON.stringify(["elbow_risk", "shoulder_risk"]),
      exercises: {
        create: [
          { name: "Incline Bench Press", sets: 4, reps: "10", notes: "Upper chest emphasis", order: 1 },
          { name: "Pull-ups", sets: 4, reps: "max", notes: "Log max reps per set — track weekly volume", order: 2 },
          { name: "Dips", sets: 4, reps: "max", notes: "Body weight, full range", order: 3 },
          { name: "Lateral Raises", sets: 3, reps: "15", notes: "Controlled, avoid momentum", order: 4 },
          { name: "Tricep Extensions", sets: 3, reps: "12", notes: "Cable or DB", order: 5 },
          { name: "Bicep Curls", sets: 3, reps: "12", notes: "Supinating curl", order: 6 },
        ],
      },
    },
  });

  // ============================================================
  // FRIDAY MORNING — Zone 2 Low Impact + Optional Incline Walk
  // ============================================================
  const friMorning = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-fri-morning" },
    update: {},
    create: {
      id: "tmpl-fri-morning",
      dayOfWeek: 4,
      slot: "morning",
      title: "Zone 2 Low Impact + Optional Incline Walk",
      type: "bike_row",
      goal: "Low-impact aerobic work — save legs for Saturday long run",
      description:
        "Bike or rowing machine 45–60 min in Zone 2.\nOptional: 30 min incline walk after for ultra prep.\nKey: this is leg-preservation day before the Saturday anchor. Keep it easy.",
      targetDurationMins: 60,
    },
  });

  // ============================================================
  // FRIDAY EVENING — Lower + Posterior Chain
  // ============================================================
  const friEvening = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-fri-evening" },
    update: {},
    create: {
      id: "tmpl-fri-evening",
      dayOfWeek: 4,
      slot: "evening",
      title: "Lower + Posterior Chain",
      type: "strength_posterior",
      goal: "Deadlift strength + posterior chain development",
      description:
        "Deadlift focus evening. Note: doing this the evening before the Saturday long run — keep it controlled, avoid grinding heavy reps that will impact Saturday.",
      exercises: {
        create: [
          { name: "Conventional Deadlift", sets: 4, reps: "5", notes: "Progressive overload — log every session", order: 1 },
          { name: "Hip Thrust", sets: 4, reps: "10", notes: "Barbell or machine — glute focus", order: 2 },
          { name: "Hamstring Curls", sets: 3, reps: "12", notes: "Machine, controlled eccentric", order: 3 },
          { name: "Core Circuit", sets: 3, reps: "varies", notes: "Pallof press / dead bug / hollow hold", order: 4 },
        ],
      },
    },
  });

  // ============================================================
  // SATURDAY MORNING — Long Run (ANCHOR SESSION)
  // ============================================================
  const satMorning = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-sat-morning" },
    update: {},
    create: {
      id: "tmpl-sat-morning",
      dayOfWeek: 5,
      slot: "morning",
      title: "Long Run — Anchor Session",
      type: "run_long",
      goal: "Aerobic endurance — marathon/ultra base. This session anchors the week.",
      description:
        "16–28 km at easy aerobic pace (Zone 2). Build distance progressively toward marathon and ultra distances.\nThis is THE anchor session of the week — every other session exists to support this one.\nNEVER casually cut this session. If fatigued, slow down but keep the distance.",
      warningTags: JSON.stringify(["anchor"]),
      isAnchor: true,
      targetDistanceMinKm: 16,
      targetDistanceMaxKm: 28,
    },
  });

  // ============================================================
  // SATURDAY EVENING — Mobility / Foam Rolling
  // ============================================================
  const satEvening = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-sat-evening" },
    update: {},
    create: {
      id: "tmpl-sat-evening",
      dayOfWeek: 5,
      slot: "evening",
      title: "Mobility + Foam Rolling",
      type: "mobility",
      goal: "Recovery — reduce soreness, maintain flexibility",
      description:
        "Minimum 20 min foam rolling after the long run. Focus: calves, quads, IT band, glutes, hip flexors.\nAdd stretching and mobility work. This is recovery investment for next week.",
      targetDurationMins: 20,
    },
  });

  // ============================================================
  // SUNDAY — Rest or Light Murph Prep
  // ============================================================
  const sunMorning = await prisma.workoutTemplate.upsert({
    where: { id: "tmpl-sun-morning" },
    update: {},
    create: {
      id: "tmpl-sun-morning",
      dayOfWeek: 6,
      slot: "morning",
      title: "Rest / Light Murph Prep",
      type: "murph_prep",
      goal: "Recovery-first day. Optional light Murph volume if feeling good.",
      description:
        "Option A (preferred if fatigued): Full rest + easy walking only.\n\nOption B (if feeling genuinely good — not just motivated): Distribute throughout the day:\n• 200–400 pull-ups spread across the day\n• 200 push-ups spread across the day\n• 300 squats spread across the day\n\nIMPORTANT: This is a recovery day after the Saturday long run. Do not push hard. If in doubt, rest.",
      warningTags: JSON.stringify(["elbow_risk", "shoulder_risk"]),
      exercises: {
        create: [
          { name: "Pull-ups (distributed)", sets: 1, reps: "200-400 total", notes: "Spread across the day — never to failure", order: 1 },
          { name: "Push-ups (distributed)", sets: 1, reps: "200 total", notes: "Throughout the day", order: 2 },
          { name: "Air Squats (distributed)", sets: 1, reps: "300 total", notes: "Throughout the day", order: 3 },
        ],
      },
    },
  });

  console.log("✅ Workout templates seeded");

  // ============================================================
  // GENERATE CURRENT WEEK + PAST 4 WEEKS FOR DEMO
  // ============================================================
  const now = new Date();
  const currentMonday = getMonday(now);

  // Generate 5 weeks: 4 past + current
  for (let weekOffset = -4; weekOffset <= 0; weekOffset++) {
    const weekStart = new Date(currentMonday);
    weekStart.setDate(weekStart.getDate() + weekOffset * 7);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const week = await prisma.trainingWeek.upsert({
      where: { userId_weekStart: { userId: user.id, weekStart } },
      update: {},
      create: {
        userId: user.id,
        weekStart,
        weekEnd,
      },
    });

    const templates = [
      monMorning, monEvening,
      tueMorning, tueEvening,
      wedMorning, wedEvening,
      thuMorning, thuEvening,
      friMorning, friEvening,
      satMorning, satEvening,
      sunMorning,
    ];

    for (const template of templates) {
      const sessionDate = new Date(weekStart);
      sessionDate.setDate(sessionDate.getDate() + template.dayOfWeek);

      await prisma.workoutSession.upsert({
        where: {
          id: `session-${week.id}-${template.id}`,
        },
        update: {},
        create: {
          id: `session-${week.id}-${template.id}`,
          trainingWeekId: week.id,
          templateId: template.id,
          date: sessionDate,
          slot: template.slot,
          title: template.title,
          type: template.type,
          isAnchor: template.isAnchor,
          // Mark past weeks as completed with sample data
          status: weekOffset < 0 ? "completed" : "planned",
          completedAt: weekOffset < 0 ? sessionDate : null,
        },
      });
    }
  }

  console.log("✅ Training weeks and sessions generated (4 past + current)");

  // ============================================================
  // SAMPLE RUN LOGS (past 4 weeks demo data)
  // ============================================================
  const pastWeekSessions = await prisma.workoutSession.findMany({
    where: {
      trainingWeek: { userId: user.id },
      status: "completed",
      type: { in: ["run_intervals", "run_zone2", "run_tempo", "run_long", "run_easy"] },
    },
    include: { trainingWeek: true },
    orderBy: { date: "asc" },
  });

  const sampleRunData: Record<string, { distanceKm: number; durationMins: number; rpe: number }> = {
    run_intervals: { distanceKm: 6.5, durationMins: 38, rpe: 8 },
    run_zone2: { distanceKm: 12, durationMins: 72, rpe: 5 },
    run_tempo: { distanceKm: 8, durationMins: 44, rpe: 7 },
    run_long: { distanceKm: 18, durationMins: 115, rpe: 6 },
    run_easy: { distanceKm: 10, durationMins: 62, rpe: 4 },
  };

  let longRunKm = 18;
  for (const session of pastWeekSessions) {
    const base = sampleRunData[session.type];
    if (!base) continue;

    // Progressively increase long run distance
    let distanceKm = base.distanceKm;
    if (session.type === "run_long") {
      distanceKm = longRunKm;
      longRunKm = Math.min(longRunKm + 2, 28);
    }

    const paceSecPerKm = Math.round((base.durationMins * 60) / distanceKm);

    await prisma.runLog.upsert({
      where: { sessionId: session.id },
      update: {},
      create: {
        sessionId: session.id,
        userId: user.id,
        date: session.date,
        distanceKm,
        durationMins: base.durationMins,
        avgPaceSecPerKm: paceSecPerKm,
        avgHrBpm: session.type === "run_long" ? 142 : session.type === "run_intervals" ? 168 : 155,
        rpe: base.rpe,
      },
    });
  }

  console.log("✅ Sample run logs created");

  // ============================================================
  // SAMPLE STRENGTH LOGS — Bench/Squat/Deadlift progression
  // ============================================================
  const pastStrengthSessions = await prisma.workoutSession.findMany({
    where: {
      trainingWeek: { userId: user.id },
      status: "completed",
      type: { in: ["strength_upper_heavy", "strength_lower", "strength_posterior"] },
    },
    include: { trainingWeek: true, template: { include: { exercises: true } } },
    orderBy: { date: "asc" },
  });

  // Starting weights with weekly progression
  const prMap: Record<string, number> = {
    "Bench Press": 90,
    "Back Squat": 110,
    "Conventional Deadlift": 130,
    "Weighted Dips": 20,
    "Barbell Row": 80,
    "Romanian Deadlift": 80,
    "Hip Thrust": 100,
  };

  const weekProgressionMap = new Map<string, number>();

  for (const session of pastStrengthSessions) {
    const exercises = session.template?.exercises ?? [];
    if (exercises.length === 0) continue;

    const weekKey = session.trainingWeekId;
    if (!weekProgressionMap.has(weekKey)) {
      weekProgressionMap.set(weekKey, weekProgressionMap.size);
    }
    const weekIndex = weekProgressionMap.get(weekKey)!;

    const strengthLog = await prisma.strengthLog.upsert({
      where: { sessionId: session.id },
      update: {},
      create: {
        sessionId: session.id,
        userId: user.id,
        date: session.date,
        rpe: 7,
      },
    });

    for (const exercise of exercises) {
      if (!exercise.sets) continue;

      const baseWeight = prMap[exercise.name];
      if (!baseWeight) continue;

      const progressionWeight = baseWeight + weekIndex * 2.5;

      const exerciseLog = await prisma.exerciseLog.create({
        data: {
          strengthLogId: strengthLog.id,
          name: exercise.name,
          order: exercise.order,
        },
      });

      const repsParsed = parseInt(exercise.reps ?? "5");
      const repsCount = isNaN(repsParsed) ? 5 : repsParsed;

      for (let setNum = 1; setNum <= exercise.sets; setNum++) {
        await prisma.setLog.create({
          data: {
            exerciseLogId: exerciseLog.id,
            setNumber: setNum,
            reps: repsCount,
            weightKg: progressionWeight,
          },
        });
      }
    }
  }

  console.log("✅ Sample strength logs created");

  // ============================================================
  // SAMPLE RECOVERY LOGS (past 28 days)
  // ============================================================
  for (let daysAgo = 28; daysAgo >= 1; daysAgo--) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    date.setHours(0, 0, 0, 0);

    await prisma.recoveryLog.upsert({
      where: { userId_date: { userId: user.id, date } },
      update: {},
      create: {
        userId: user.id,
        date,
        sleepHours: 7 + Math.random() * 1.5,
        sleepQuality: Math.floor(3 + Math.random() * 2),
        fatigue: Math.floor(3 + Math.random() * 4),
        soreness: Math.floor(2 + Math.random() * 4),
        motivation: Math.floor(5 + Math.random() * 4),
        elbowPain: Math.random() > 0.8 ? Math.floor(1 + Math.random() * 3) : 0,
        shoulderPain: Math.random() > 0.9 ? Math.floor(1 + Math.random() * 2) : 0,
      },
    });
  }

  console.log("✅ Sample recovery logs created");

  // ============================================================
  // SAMPLE BODYWEIGHT LOGS (past 28 days)
  // ============================================================
  for (let daysAgo = 28; daysAgo >= 1; daysAgo--) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    date.setHours(0, 0, 0, 0);

    const weight = 83 + (28 - daysAgo) * 0.03 + (Math.random() - 0.5) * 0.4;

    await prisma.bodyweightLog.upsert({
      where: { userId_date: { userId: user.id, date } },
      update: {},
      create: {
        userId: user.id,
        date,
        weightKg: Math.round(weight * 10) / 10,
      },
    });
  }

  console.log("✅ Sample bodyweight logs created");

  // Stub integration accounts
  await prisma.integrationAccount.upsert({
    where: { userId_provider: { userId: user.id, provider: "strava" } },
    update: {},
    create: {
      userId: user.id,
      provider: "strava",
      status: "inactive",
      statusNote: "Connect via Settings to import Strava activities",
    },
  });

  await prisma.integrationAccount.upsert({
    where: { userId_provider: { userId: user.id, provider: "garmin" } },
    update: {},
    create: {
      userId: user.id,
      provider: "garmin",
      status: "pending_approval",
      statusNote:
        "Garmin Connect API requires official Garmin developer access. Not available without business approval. Structure is in place for future integration.",
    },
  });

  console.log("✅ Integration account stubs created");
  console.log("\n🎉 Seed complete!");
  console.log("   Login: athlete@hybrid.dev / password123");
}

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
