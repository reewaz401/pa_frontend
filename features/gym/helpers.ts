import type { ApiExercise, ApiWorkout, Workout } from "./types";

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function calcExerciseCalories(
  sets: number,
  reps: number,
  weightStr: string,
  weightRate: number | null,
  bodyweightRate: number | null,
): number | null {
  if (weightRate == null || bodyweightRate == null) return null;
  const match = weightStr.match(/^([\d.]+)/);
  const weight = match ? parseFloat(match[1]) : 0;
  let total = 0;
  for (let i = 0; i < sets; i++) {
    total += reps * weight * weightRate + reps * bodyweightRate;
  }
  return Math.round(total * 100) / 100;
}

export function toLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function nextDateForDay(dayName: string): string {
  const targetIndex = DAYS.indexOf(dayName);
  if (targetIndex === -1) return toLocalDateStr(new Date());
  const now = new Date();
  const todayIndex = (now.getDay() + 6) % 7;
  let diff = targetIndex - todayIndex;
  if (diff < 0) diff += 7;
  const target = new Date(now);
  target.setDate(target.getDate() + diff);
  return toLocalDateStr(target);
}

export function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}

export function formatTimer(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function mapApiWorkout(w: ApiWorkout, catalogue?: ApiExercise[]): Workout {
  let dayName = "";
  if (w.notes && DAYS.includes(w.notes)) {
    dayName = w.notes;
  } else {
    const [y, m, d] = w.workout_date.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    dayName = DAYS[((date.getDay() + 6) % 7)];
  }

  return {
    id: w.id,
    apiId: w.id,
    name: w.title || "Workout",
    day: dayName,
    exercises: w.workout_exercises.map((we, i) => {
      const totalSets = we.sets.length;
      const firstSet = we.sets[0];
      const weightStr = firstSet?.weight != null ? `${firstSet.weight}${firstSet.unit}` : "—";
      const catEx = catalogue?.find((e) => e.id === we.exercise_id);
      const wRate = catEx?.calorie_weight_rate ?? we.exercise.calorie_weight_rate ?? null;
      const bRate = catEx?.calorie_bodyweight_rate ?? we.exercise.calorie_bodyweight_rate ?? null;
      return {
        id: i + 1,
        exerciseApiId: we.exercise_id,
        workoutExerciseId: we.id,
        setIds: we.sets.map((s) => s.id),
        logId: null,
        name: we.exercise.name,
        muscleGroup: we.exercise.muscle_group || "",
        sets: totalSets,
        reps: firstSet?.reps ?? 0,
        weight: weightStr,
        completed: false,
        calorieWeightRate: wRate,
        calorieBodyweightRate: bRate,
        calories: calcExerciseCalories(totalSets, firstSet?.reps ?? 0, weightStr, wRate, bRate),
      };
    }),
    lastDone: formatRelativeDate(w.workout_date),
    icon: "barbell",
  };
}

export function parseWeight(w: string): { weight: number | null; unit: string } {
  const match = w.match(/^([\d.]+)\s*(kg|lbs|lb)?$/i);
  if (match) {
    return {
      weight: parseFloat(match[1]),
      unit: (match[2] || "kg").toLowerCase().replace("lbs", "lb") === "lb" ? "lbs" : "kg",
    };
  }
  return { weight: null, unit: "kg" };
}
