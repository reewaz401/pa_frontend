import { useState, useRef } from "react";
import { Alert } from "react-native";
import { formatTimer } from "./helpers";
import { patchWorkoutApi } from "./api";
import type { Workout } from "./types";

export function useWorkoutSession(
  activeWorkout: Workout | null,
  completedCount: number,
  onCloseDetail: () => void,
) {
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [restSeconds, setRestSeconds] = useState(0);
  const [restSource, setRestSource] = useState<60 | 120 | null>(null);
  const restTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const restActive = restSeconds > 0;

  const startWorkout = async () => {
    setWorkoutStarted(true);
    setElapsedSeconds(0);
    timerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    if (activeWorkout?.apiId) {
      try {
        await patchWorkoutApi(activeWorkout.apiId, {
          started_at: new Date().toISOString(),
        });
      } catch {
        // silent
      }
    }
  };

  const startRestTimer = (seconds: 60 | 120) => {
    if (restTimerRef.current) clearInterval(restTimerRef.current);
    setRestSeconds(seconds);
    setRestSource(seconds);
    restTimerRef.current = setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          if (restTimerRef.current) clearInterval(restTimerRef.current);
          restTimerRef.current = null;
          setRestSource(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopWorkout = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    if (restTimerRef.current) clearInterval(restTimerRef.current);
    restTimerRef.current = null;
    setRestSeconds(0);
    setRestSource(null);
    setWorkoutStarted(false);
    setElapsedSeconds(0);
  };

  const finishWorkout = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    if (restTimerRef.current) clearInterval(restTimerRef.current);
    restTimerRef.current = null;
    setRestSeconds(0);
    setRestSource(null);
    const duration = formatTimer(elapsedSeconds);
    if (activeWorkout?.apiId) {
      try {
        await patchWorkoutApi(activeWorkout.apiId, {
          ended_at: new Date().toISOString(),
        });
      } catch {
        // silent
      }
    }
    Alert.alert(
      "Workout Complete",
      `You completed ${completedCount} of ${activeWorkout?.exercises.length ?? 0} exercises in ${duration}!`,
      [{ text: "OK", onPress: () => { closeWorkoutDetail(); } }],
    );
  };

  const closeWorkoutDetail = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setWorkoutStarted(false);
    setElapsedSeconds(0);
    onCloseDetail();
  };

  return {
    workoutStarted,
    elapsedSeconds,
    restSeconds,
    restSource,
    restActive,
    startWorkout,
    startRestTimer,
    stopWorkout,
    finishWorkout,
    closeWorkoutDetail,
  };
}
