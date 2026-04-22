import {
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { ApiExercise, AddExerciseStep, Exercise, Workout } from "../types";
import { formatTimer } from "../helpers";
import { ExerciseRow } from "./ExerciseRow";
import { RestButton } from "./RestButton";
import { AddExerciseModal } from "./AddExerciseModal";

type Props = {
  workout: Workout;
  saving: boolean;
  workoutStarted: boolean;
  elapsedSeconds: number;
  completedCount: number;
  restActive: boolean;
  restSource: 60 | 120 | null;
  restSeconds: number;
  // Add exercise modal state
  addExerciseVisible: boolean;
  addExerciseStep: AddExerciseStep;
  apiExercises: ApiExercise[];
  exercisesLoading: boolean;
  exerciseSearch: string;
  selectedApiExercise: ApiExercise | null;
  exerciseSets: string;
  exerciseReps: string;
  exerciseWeight: string;
  canAddExercise: boolean;
  // Callbacks
  onClose: () => void;
  onSave: () => void;
  onStartWorkout: () => void;
  onStopWorkout: () => void;
  onFinishWorkout: () => void;
  onStartRestTimer: (seconds: 60 | 120) => void;
  onToggleExerciseCheck: (exercise: Exercise) => void;
  onRemoveExercise: (exercise: Exercise) => void;
  onOpenAddExercise: () => void;
  onCloseAddExercise: () => void;
  onSetAddExerciseStep: (step: AddExerciseStep) => void;
  onSetExerciseSearch: (search: string) => void;
  onSelectApiExercise: (ex: ApiExercise) => void;
  onSetExerciseSets: (sets: string) => void;
  onSetExerciseReps: (reps: string) => void;
  onSetExerciseWeight: (weight: string) => void;
  onAddExercise: () => void;
  onRetryFetchExercises: () => void;
};

export function WorkoutDetailView({
  workout,
  saving,
  workoutStarted,
  elapsedSeconds,
  completedCount,
  restActive,
  restSource,
  restSeconds,
  addExerciseVisible,
  addExerciseStep,
  apiExercises,
  exercisesLoading,
  exerciseSearch,
  selectedApiExercise,
  exerciseSets,
  exerciseReps,
  exerciseWeight,
  canAddExercise,
  onClose,
  onSave,
  onStartWorkout,
  onStopWorkout,
  onFinishWorkout,
  onStartRestTimer,
  onToggleExerciseCheck,
  onRemoveExercise,
  onOpenAddExercise,
  onCloseAddExercise,
  onSetAddExerciseStep,
  onSetExerciseSearch,
  onSelectApiExercise,
  onSetExerciseSets,
  onSetExerciseReps,
  onSetExerciseWeight,
  onAddExercise,
  onRetryFetchExercises,
}: Props) {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-zinc-900" edges={["top"]}>
      {/* Header */}
      <View className="px-5 pt-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <View className="flex-row items-center justify-between">
          <Pressable onPress={onClose} className="flex-row items-center">
            <Ionicons
              name={Platform.OS === "ios" ? "chevron-back" : "arrow-back"}
              size={24}
              color="#10b981"
            />
            {Platform.OS === "ios" && (
              <Text className="text-emerald-500 text-base ml-1">Back</Text>
            )}
          </Pressable>
          <View className="flex-row items-center gap-3">
            {!workout.apiId && (
              <Pressable
                onPress={onSave}
                disabled={saving}
                className="bg-emerald-500 rounded-xl px-4 py-2"
              >
                {saving ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text className="text-sm font-semibold text-white">Save</Text>
                )}
              </Pressable>
            )}
            {!workoutStarted && (
              <Pressable onPress={onOpenAddExercise} className="p-1">
                <Ionicons name="add-circle" size={28} color="#10b981" />
              </Pressable>
            )}
          </View>
        </View>
        <Text className="text-2xl font-bold text-zinc-900 dark:text-white mt-3">
          {workout.name}
        </Text>
        <View className="flex-row items-center mt-1 flex-wrap gap-y-1">
          <Text className="text-sm text-zinc-500 dark:text-zinc-400">
            {workout.day} · {workout.exercises.length} exercises
          </Text>
          {(() => {
            const total = workout.exercises.reduce((sum, e) => sum + (e.calories ?? 0), 0);
            if (total <= 0) return null;
            return (
              <View className="bg-orange-50 dark:bg-orange-950 rounded-lg px-2 py-0.5 ml-2 flex-row items-center">
                <Ionicons name="flame-outline" size={12} color="#f97316" />
                <Text className="text-xs font-semibold text-orange-600 dark:text-orange-400 ml-0.5">
                  {Math.round(total * 100) / 100} cal
                </Text>
              </View>
            );
          })()}
          {workoutStarted && (
            <View className="bg-orange-100 dark:bg-orange-950 rounded-lg px-2 py-0.5 ml-2">
              <Text className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                {completedCount}/{workout.exercises.length} done
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Exercise List */}
      <ScrollView className="flex-1 px-5 pt-4">
        {workout.exercises.length === 0 ? (
          <View className="items-center py-16">
            <Ionicons name="barbell-outline" size={48} color="#71717a" />
            <Text className="text-base text-zinc-400 dark:text-zinc-500 mt-3">
              No exercises yet
            </Text>
            <Text className="text-sm text-zinc-400 dark:text-zinc-600 mt-1">
              Tap + to add your first exercise
            </Text>
          </View>
        ) : (
          workout.exercises.map((exercise, index) => (
            <ExerciseRow
              key={exercise.id}
              exercise={exercise}
              index={index}
              workoutStarted={workoutStarted}
              onToggleCheck={onToggleExerciseCheck}
              onRemove={onRemoveExercise}
            />
          ))
        )}
        <View className="h-24" />
      </ScrollView>

      {/* Bottom buttons */}
      {!workoutStarted && workout.exercises.length > 0 && (
        <View className="absolute bottom-8 left-5 right-5 items-center">
          <Pressable
            onPress={onStartWorkout}
            className="bg-emerald-500 rounded-full px-10 py-4 flex-row items-center"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 4,
              elevation: 5,
            }}
          >
            <Ionicons name="play" size={20} color="white" />
            <Text className="text-base font-bold text-white ml-2">Start</Text>
          </Pressable>
        </View>
      )}

      {/* Rest Timer Buttons */}
      {workoutStarted && (
        <View
          className="absolute bottom-32 right-5 items-center"
          style={{ zIndex: 10 }}
        >
          <RestButton seconds={60} color="bg-orange-500" onPress={onStartRestTimer} restActive={restActive} restSource={restSource} restSeconds={restSeconds} />
          <RestButton seconds={120} color="bg-red-500" onPress={onStartRestTimer} restActive={restActive} restSource={restSource} restSeconds={restSeconds} />
        </View>
      )}

      {workoutStarted && (
        <View className="absolute bottom-8 left-5 right-5">
          {/* Timer */}
          <View className="items-center mb-3">
            <Text className="text-2xl font-bold text-zinc-900 dark:text-white">
              {formatTimer(elapsedSeconds)}
            </Text>
          </View>
          {/* Finish + Stop */}
          <View className="flex-row items-center justify-center gap-3">
            <Pressable
              onPress={onStopWorkout}
              className="bg-red-500 rounded-full px-6 py-4 flex-row items-center"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 4,
                elevation: 5,
              }}
            >
              <Ionicons name="stop" size={20} color="white" />
              <Text className="text-base font-bold text-white ml-2">Stop</Text>
            </Pressable>
            <Pressable
              onPress={onFinishWorkout}
              className="bg-emerald-500 rounded-full px-8 py-4 flex-row items-center"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 4,
                elevation: 5,
              }}
            >
              <Ionicons name="checkmark-done" size={20} color="white" />
              <Text className="text-base font-bold text-white ml-2">Finish</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Add Exercise Bottom Sheet */}
      <AddExerciseModal
        visible={addExerciseVisible}
        step={addExerciseStep}
        apiExercises={apiExercises}
        exercisesLoading={exercisesLoading}
        exerciseSearch={exerciseSearch}
        selectedApiExercise={selectedApiExercise}
        exerciseSets={exerciseSets}
        exerciseReps={exerciseReps}
        exerciseWeight={exerciseWeight}
        canAddExercise={canAddExercise}
        onClose={onCloseAddExercise}
        onSetStep={onSetAddExerciseStep}
        onSetSearch={onSetExerciseSearch}
        onSelectExercise={onSelectApiExercise}
        onSetSets={onSetExerciseSets}
        onSetReps={onSetExerciseReps}
        onSetWeight={onSetExerciseWeight}
        onAddExercise={onAddExercise}
        onRetryFetch={onRetryFetchExercises}
      />
    </SafeAreaView>
  );
}
