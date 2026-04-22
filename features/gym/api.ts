import { httpClient } from "@/lib/httpClient";
import type {
  ApiExercise,
  ApiWorkout,
  ApiWorkoutExercise,
  ApiWorkoutLog,
} from "./types";

export async function fetchExercisesApi(): Promise<ApiExercise[]> {
  return httpClient.get<ApiExercise[]>("/exercises/");
}

export async function fetchWorkoutsApi(): Promise<ApiWorkout[]> {
  return httpClient.get<ApiWorkout[]>("/workouts/");
}

export async function fetchWeeklyCaloriesApi(
  dateFrom: string,
  dateTo: string,
): Promise<ApiWorkoutLog[]> {
  return httpClient.get<ApiWorkoutLog[]>("/workout-logs", {
    params: { date_from: dateFrom, date_to: dateTo },
  });
}

export async function fetchLatestLogsApi(): Promise<ApiWorkoutLog[]> {
  return httpClient.get<ApiWorkoutLog[]>("/workout-logs/latest");
}

export async function fetchHistoryApi(date: string): Promise<ApiWorkoutLog[]> {
  return httpClient.get<ApiWorkoutLog[]>("/workout-logs", {
    params: { date_from: date, date_to: date },
  });
}

export async function createWorkoutApi(body: {
  workout_date: string;
  title: string;
  notes: string;
  exercises: {
    exercise_id: string;
    order_index: number;
    sets: { set_index: number; reps: number; weight: number | null; unit: string }[];
  }[];
}): Promise<ApiWorkout> {
  return httpClient.post<ApiWorkout>("/workouts/", body);
}

export async function addExerciseToWorkoutApi(
  workoutId: string,
  body: {
    exercise_id: string;
    order_index: number;
    sets: { set_index: number; reps: number; weight: number | null; unit: string }[];
  },
): Promise<ApiWorkoutExercise> {
  return httpClient.post<ApiWorkoutExercise>(
    `/workouts/${workoutId}/exercises`,
    body,
  );
}

export async function removeExerciseApi(
  workoutId: string,
  workoutExerciseId: string,
): Promise<void> {
  await httpClient.delete(`/workouts/${workoutId}/exercises/${workoutExerciseId}`);
}

export async function logExerciseApi(
  workoutExerciseId: string,
): Promise<ApiWorkoutLog> {
  return httpClient.post<ApiWorkoutLog>("/workout-logs", {
    workout_exercise_id: workoutExerciseId,
  });
}

export async function deleteLogApi(logId: string): Promise<void> {
  await httpClient.delete(`/workout-logs/${logId}`);
}

export async function patchWorkoutApi(
  workoutId: string,
  body: Record<string, unknown>,
): Promise<void> {
  await httpClient.patch(`/workouts/${workoutId}`, body);
}
