export type ApiExercise = {
  id: string;
  name: string;
  equipment: string | null;
  muscle_group: string | null;
  calorie_weight_rate: number | null;
  calorie_bodyweight_rate: number | null;
  is_global: boolean;
  created_at: string;
};

export type ApiSet = {
  id: string;
  set_index: number;
  reps: number | null;
  weight: number | null;
  unit: string;
  is_warmup: boolean;
  rpe: number | null;
  rest_seconds: number | null;
  calories_est: number | null;
  completed_at: string | null;
};

export type ApiWorkoutExercise = {
  id: string;
  exercise_id: string;
  exercise: ApiExercise;
  order_index: number;
  notes: string | null;
  sets: ApiSet[];
};

export type ApiWorkout = {
  id: string;
  workout_date: string;
  title: string | null;
  notes: string | null;
  started_at: string | null;
  ended_at: string | null;
  duration_minutes: number | null;
  intensity: number | null;
  calories_est_total: number | null;
  created_at: string;
  workout_exercises: ApiWorkoutExercise[];
};

export type ApiWorkoutLog = {
  id: string;
  user_id: string;
  workout_id: string;
  exercise_id: string;
  exercise_name: string;
  muscle_group: string;
  equipment: string;
  day: number;
  workout_date: string;
  sets_data: {
    set_index: number;
    reps: number;
    weight: number;
    unit: string;
    is_warmup: boolean;
    rpe: number | null;
  }[];
  total_calories: number | null;
  completed_at: string;
  created_at: string;
};

export type Exercise = {
  id: number;
  exerciseApiId: string;
  workoutExerciseId: string | null;
  setIds: string[];
  logId: string | null;
  name: string;
  muscleGroup: string;
  sets: number;
  reps: number;
  weight: string;
  completed: boolean;
  calorieWeightRate: number | null;
  calorieBodyweightRate: number | null;
  calories: number | null;
};

export type Workout = {
  id: string;
  apiId: string | null;
  name: string;
  day: string;
  exercises: Exercise[];
  lastDone: string;
  icon: "fitness" | "body" | "walk" | "barbell";
};

export type ModalStep = "pickDay" | "nameWorkout";
export type AddExerciseStep = "form" | "pickExercise";
