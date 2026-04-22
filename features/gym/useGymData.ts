import { useState, useEffect, useCallback } from "react";
import { Alert } from "react-native";
import type {
  ApiExercise,
  ApiWorkoutLog,
  AddExerciseStep,
  Exercise,
  ModalStep,
  Workout,
} from "./types";
import {
  calcExerciseCalories,
  mapApiWorkout,
  nextDateForDay,
  parseWeight,
  toLocalDateStr,
} from "./helpers";
import {
  fetchExercisesApi,
  fetchWorkoutsApi,
  fetchWeeklyCaloriesApi,
  fetchLatestLogsApi,
  fetchHistoryApi,
  createWorkoutApi,
  addExerciseToWorkoutApi,
  removeExerciseApi,
  logExerciseApi,
  deleteLogApi,
} from "./api";

export function useGymData() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [workoutsLoading, setWorkoutsLoading] = useState(true);

  // Create modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [step, setStep] = useState<ModalStep>("pickDay");
  const [selectedDay, setSelectedDay] = useState("");
  const [workoutName, setWorkoutName] = useState("");

  // Active workout
  const [activeWorkoutId, setActiveWorkoutId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Weekly calories
  const [weeklyCalories, setWeeklyCalories] = useState<{ label: string; value: number }[]>([]);

  // History
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyDate, setHistoryDate] = useState(toLocalDateStr(new Date()));
  const [historyLogs, setHistoryLogs] = useState<ApiWorkoutLog[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());

  // Exercise catalogue + add-exercise form
  const [apiExercises, setApiExercises] = useState<ApiExercise[]>([]);
  const [exercisesLoading, setExercisesLoading] = useState(false);
  const [addExerciseVisible, setAddExerciseVisible] = useState(false);
  const [addExerciseStep, setAddExerciseStep] = useState<AddExerciseStep>("form");
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [selectedApiExercise, setSelectedApiExercise] = useState<ApiExercise | null>(null);
  const [exerciseSets, setExerciseSets] = useState("");
  const [exerciseReps, setExerciseReps] = useState("");
  const [exerciseWeight, setExerciseWeight] = useState("");

  const [lastLoggedWorkoutId, setLastLoggedWorkoutId] = useState<string | null>(null);

  const activeWorkout = workouts.find((w) => w.id === activeWorkoutId) ?? null;
  const lastWorkout = (lastLoggedWorkoutId
    ? workouts.find((w) => w.apiId === lastLoggedWorkoutId)
    : null) ?? workouts.find((w) => w.exercises.length > 0) ?? null;

  const canAddExercise =
    selectedApiExercise != null &&
    parseInt(exerciseSets) > 0 &&
    parseInt(exerciseReps) > 0;

  // --- Data fetching ---

  const fetchExercises = async (): Promise<ApiExercise[]> => {
    setExercisesLoading(true);
    try {
      const data = await fetchExercisesApi();
      setApiExercises(data);
      return data;
    } catch {
      return [];
    } finally {
      setExercisesLoading(false);
    }
  };

  const fetchWorkouts = async (catalogue?: ApiExercise[]) => {
    setWorkoutsLoading(true);
    try {
      const data = await fetchWorkoutsApi();
      setWorkouts(data.map((w) => mapApiWorkout(w, catalogue ?? apiExercises)));
    } catch {
      // silent
    } finally {
      setWorkoutsLoading(false);
    }
  };

  const fetchWeeklyCalories = async () => {
    try {
      const today = new Date();
      const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const from = new Date(today);
      from.setDate(from.getDate() - 6);

      const data = await fetchWeeklyCaloriesApi(toLocalDateStr(from), toLocalDateStr(today));

      const calByDate: Record<string, number> = {};
      for (let i = 0; i < 7; i++) {
        const d = new Date(from);
        d.setDate(d.getDate() + i);
        calByDate[toLocalDateStr(d)] = 0;
      }
      for (const log of data) {
        const date = log.workout_date;
        if (calByDate[date] !== undefined) {
          calByDate[date] += Number(log.total_calories ?? 0);
        }
      }

      const days: { label: string; value: number }[] = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(from);
        d.setDate(d.getDate() + i);
        const key = toLocalDateStr(d);
        const dayIndex = (d.getDay() + 6) % 7;
        days.push({ label: dayLabels[dayIndex], value: Math.round(calByDate[key]) });
      }

      setWeeklyCalories(days);
    } catch {
      // silent
    }
  };

  const fetchLastLoggedWorkout = async () => {
    try {
      const data = await fetchLatestLogsApi();
      if (data.length > 0 && data[0].workout_id) {
        setLastLoggedWorkoutId(data[0].workout_id);
      }
    } catch {
      // silent
    }
  };

  useEffect(() => {
    (async () => {
      const cat = await fetchExercises();
      fetchWorkouts(cat);
      fetchWeeklyCalories();
      fetchLastLoggedWorkout();
    })();
  }, []);

  // --- History ---

  const fetchHistory = async (date: string) => {
    setHistoryLoading(true);
    setExpandedLogs(new Set());
    try {
      const data = await fetchHistoryApi(date);
      setHistoryLogs(data);
    } catch {
      // silent
    } finally {
      setHistoryLoading(false);
    }
  };

  const toggleLogExpand = (logId: string) => {
    setExpandedLogs((prev) => {
      const next = new Set(prev);
      if (next.has(logId)) next.delete(logId);
      else next.add(logId);
      return next;
    });
  };

  const openHistory = () => {
    const today = toLocalDateStr(new Date());
    setHistoryDate(today);
    setHistoryOpen(true);
    fetchHistory(today);
  };

  const changeHistoryDate = (delta: number) => {
    const [y, m, d] = historyDate.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() + delta);
    const newDate = toLocalDateStr(date);
    setHistoryDate(newDate);
    fetchHistory(newDate);
  };

  // --- Form helpers ---

  const resetExerciseForm = () => {
    setSelectedApiExercise(null);
    setExerciseSets("");
    setExerciseReps("");
    setExerciseWeight("");
    setExerciseSearch("");
  };

  const openCreateModal = () => {
    setStep("pickDay");
    setSelectedDay("");
    setWorkoutName("");
    setModalVisible(true);
  };

  const closeCreateModal = () => {
    setModalVisible(false);
  };

  const openWorkoutDetail = (workout: Workout) => {
    setActiveWorkoutId(workout.id);
    resetExerciseForm();
    setAddExerciseVisible(false);
    setModalVisible(false);
  };

  const closeWorkoutDetail = () => {
    setActiveWorkoutId(null);
  };

  const pickDay = (day: string) => {
    setSelectedDay(day);
    setStep("nameWorkout");
  };

  const goBackToPickDay = () => {
    setStep("pickDay");
    setWorkoutName("");
  };

  const createWorkout = () => {
    if (!workoutName.trim()) return;
    const tempId = `temp_${Date.now()}`;
    const newWorkout: Workout = {
      id: tempId,
      apiId: null,
      name: workoutName.trim(),
      day: selectedDay,
      exercises: [],
      lastDone: "Never",
      icon: "barbell",
    };
    setWorkouts((prev) => [...prev, newWorkout]);
    closeCreateModal();
    setActiveWorkoutId(tempId);
    resetExerciseForm();
    setAddExerciseVisible(false);
  };

  const openAddExercise = () => {
    resetExerciseForm();
    setAddExerciseStep("form");
    setAddExerciseVisible(true);
  };

  const closeAddExercise = () => {
    setAddExerciseVisible(false);
    resetExerciseForm();
  };

  const selectApiExercise = (ex: ApiExercise) => {
    setSelectedApiExercise(ex);
    setExerciseSearch("");
    setAddExerciseStep("form");
  };

  // --- CRUD ---

  const toggleExerciseCheck = async (exercise: Exercise) => {
    const nowDone = !exercise.completed;

    if (nowDone && exercise.workoutExerciseId) {
      try {
        const log = await logExerciseApi(exercise.workoutExerciseId);
        setWorkouts((prev) =>
          prev.map((w) =>
            w.id === activeWorkoutId
              ? {
                  ...w,
                  exercises: w.exercises.map((e) =>
                    e.id === exercise.id
                      ? { ...e, completed: true, logId: log.id }
                      : e,
                  ),
                }
              : w,
          ),
        );
      } catch (err: any) {
        Alert.alert("Error", err?.message || "Could not log exercise");
      }
    } else if (!nowDone && exercise.logId) {
      try {
        await deleteLogApi(exercise.logId);
        setWorkouts((prev) =>
          prev.map((w) =>
            w.id === activeWorkoutId
              ? {
                  ...w,
                  exercises: w.exercises.map((e) =>
                    e.id === exercise.id
                      ? { ...e, completed: false, logId: null }
                      : e,
                  ),
                }
              : w,
          ),
        );
      } catch {
        Alert.alert("Error", "Could not remove exercise log");
      }
    } else {
      setWorkouts((prev) =>
        prev.map((w) =>
          w.id === activeWorkoutId
            ? {
                ...w,
                exercises: w.exercises.map((e) =>
                  e.id === exercise.id ? { ...e, completed: nowDone } : e,
                ),
              }
            : w,
        ),
      );
    }
  };

  const addExercise = async () => {
    if (!selectedApiExercise || !activeWorkoutId || !activeWorkout) return;
    const setsCount = parseInt(exerciseSets) || 0;
    const repsCount = parseInt(exerciseReps) || 0;
    if (setsCount <= 0 || repsCount <= 0) return;

    const weightStr = exerciseWeight.trim() || "—";

    if (activeWorkout.apiId) {
      const { weight, unit } = parseWeight(weightStr);
      const setsPayload = Array.from({ length: setsCount }, (_, i) => ({
        set_index: i,
        reps: repsCount,
        weight,
        unit,
      }));

      try {
        const created = await addExerciseToWorkoutApi(activeWorkout.apiId, {
          exercise_id: selectedApiExercise.id,
          order_index: activeWorkout.exercises.length,
          sets: setsPayload,
        });

        const createdWeight = created.sets[0]?.weight != null
          ? `${created.sets[0].weight}${created.sets[0].unit}`
          : weightStr;
        const wRate = selectedApiExercise.calorie_weight_rate;
        const bRate = selectedApiExercise.calorie_bodyweight_rate;
        const newExercise: Exercise = {
          id: Date.now(),
          exerciseApiId: selectedApiExercise.id,
          workoutExerciseId: created.id,
          setIds: created.sets.map((s) => s.id),
          logId: null,
          name: created.exercise.name,
          muscleGroup: created.exercise.muscle_group || "",
          sets: created.sets.length,
          reps: created.sets[0]?.reps ?? repsCount,
          weight: createdWeight,
          completed: false,
          calorieWeightRate: wRate ?? null,
          calorieBodyweightRate: bRate ?? null,
          calories: calcExerciseCalories(created.sets.length, created.sets[0]?.reps ?? repsCount, createdWeight, wRate ?? null, bRate ?? null),
        };

        setWorkouts((prev) =>
          prev.map((w) =>
            w.id === activeWorkoutId
              ? { ...w, exercises: [...w.exercises, newExercise] }
              : w,
          ),
        );
      } catch (err: any) {
        Alert.alert("Error", err?.message || "Could not add exercise");
      }
    } else {
      const wRate = selectedApiExercise.calorie_weight_rate;
      const bRate = selectedApiExercise.calorie_bodyweight_rate;
      const newExercise: Exercise = {
        id: Date.now(),
        exerciseApiId: selectedApiExercise.id,
        workoutExerciseId: null,
        setIds: [],
        logId: null,
        name: selectedApiExercise.name,
        muscleGroup: selectedApiExercise.muscle_group || "",
        sets: setsCount,
        reps: repsCount,
        weight: weightStr,
        completed: false,
        calorieWeightRate: wRate ?? null,
        calorieBodyweightRate: bRate ?? null,
        calories: calcExerciseCalories(setsCount, repsCount, weightStr, wRate ?? null, bRate ?? null),
      };

      setWorkouts((prev) =>
        prev.map((w) =>
          w.id === activeWorkoutId
            ? { ...w, exercises: [...w.exercises, newExercise] }
            : w,
        ),
      );
    }

    closeAddExercise();
  };

  const removeExercise = async (exercise: Exercise) => {
    if (!activeWorkoutId || !activeWorkout) return;

    if (activeWorkout.apiId && exercise.workoutExerciseId) {
      try {
        await removeExerciseApi(activeWorkout.apiId, exercise.workoutExerciseId);
      } catch (err: any) {
        Alert.alert("Delete failed", err?.message || "Could not remove exercise");
        return;
      }
    }

    setWorkouts((prev) =>
      prev.map((w) =>
        w.id === activeWorkoutId
          ? { ...w, exercises: w.exercises.filter((e) => e.id !== exercise.id) }
          : w,
      ),
    );
  };

  const saveWorkoutToApi = useCallback(async () => {
    if (!activeWorkout) return;

    if (activeWorkout.apiId !== null) {
      closeWorkoutDetail();
      return;
    }

    if (activeWorkout.exercises.length === 0) {
      closeWorkoutDetail();
      return;
    }

    setSaving(true);
    try {
      const body = {
        workout_date: nextDateForDay(activeWorkout.day),
        title: activeWorkout.name,
        notes: activeWorkout.day,
        exercises: activeWorkout.exercises.map((ex, index) => {
          const { weight, unit } = parseWeight(ex.weight);
          const sets = Array.from({ length: ex.sets }, (_, i) => ({
            set_index: i,
            reps: ex.reps,
            weight,
            unit,
          }));
          return {
            exercise_id: ex.exerciseApiId,
            order_index: index,
            sets,
          };
        }),
      };

      const created = await createWorkoutApi(body);

      setWorkouts((prev) =>
        prev.map((w) => (w.id === activeWorkout.id ? mapApiWorkout(created, apiExercises) : w)),
      );

      closeWorkoutDetail();
    } catch (err: any) {
      Alert.alert("Save failed", err?.message || "Could not save workout");
    } finally {
      setSaving(false);
    }
  }, [activeWorkout, apiExercises]);

  return {
    // State
    workouts,
    workoutsLoading,
    modalVisible,
    step,
    selectedDay,
    workoutName,
    activeWorkoutId,
    activeWorkout,
    saving,
    weeklyCalories,
    historyOpen,
    historyDate,
    historyLogs,
    historyLoading,
    expandedLogs,
    apiExercises,
    exercisesLoading,
    addExerciseVisible,
    addExerciseStep,
    exerciseSearch,
    selectedApiExercise,
    exerciseSets,
    exerciseReps,
    exerciseWeight,
    canAddExercise,
    lastWorkout,
    // Actions
    fetchExercises,
    openCreateModal,
    closeCreateModal,
    openWorkoutDetail,
    closeWorkoutDetail,
    pickDay,
    goBackToPickDay,
    setWorkoutName,
    createWorkout,
    openAddExercise,
    closeAddExercise,
    setAddExerciseStep,
    setExerciseSearch,
    selectApiExercise,
    setExerciseSets,
    setExerciseReps,
    setExerciseWeight,
    addExercise,
    removeExercise,
    toggleExerciseCheck,
    saveWorkoutToApi,
    openHistory,
    setHistoryOpen,
    changeHistoryDate,
    toggleLogExpand,
  };
}
