import {
  Text,
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useGymData } from "@/features/gym/useGymData";
import { useWorkoutSession } from "@/features/gym/useWorkoutSession";
import { HistoryView } from "@/features/gym/components/HistoryView";
import { WorkoutDetailView } from "@/features/gym/components/WorkoutDetailView";
import { CreateWorkoutModal } from "@/features/gym/components/CreateWorkoutModal";
import { WorkoutCard } from "@/features/gym/components/WorkoutCard";
import { WeeklyCaloriesChart } from "@/features/gym/components/WeeklyCaloriesChart";

export default function GymScreen() {
  const data = useGymData();
  const completedCount = data.activeWorkout?.exercises.filter((e) => e.completed).length ?? 0;
  const session = useWorkoutSession(data.activeWorkout, completedCount, data.closeWorkoutDetail);

  // ========== HISTORY VIEW ==========
  if (data.historyOpen) {
    return (
      <HistoryView
        historyDate={data.historyDate}
        historyLogs={data.historyLogs}
        historyLoading={data.historyLoading}
        expandedLogs={data.expandedLogs}
        onClose={() => data.setHistoryOpen(false)}
        onChangeDate={data.changeHistoryDate}
        onToggleExpand={data.toggleLogExpand}
      />
    );
  }

  // ========== FULL-SCREEN WORKOUT DETAIL ==========
  if (data.activeWorkout) {
    return (
      <WorkoutDetailView
        workout={data.activeWorkout}
        saving={data.saving}
        workoutStarted={session.workoutStarted}
        elapsedSeconds={session.elapsedSeconds}
        completedCount={completedCount}
        restActive={session.restActive}
        restSource={session.restSource}
        restSeconds={session.restSeconds}
        addExerciseVisible={data.addExerciseVisible}
        addExerciseStep={data.addExerciseStep}
        apiExercises={data.apiExercises}
        exercisesLoading={data.exercisesLoading}
        exerciseSearch={data.exerciseSearch}
        selectedApiExercise={data.selectedApiExercise}
        exerciseSets={data.exerciseSets}
        exerciseReps={data.exerciseReps}
        exerciseWeight={data.exerciseWeight}
        canAddExercise={data.canAddExercise}
        onClose={session.closeWorkoutDetail}
        onSave={data.saveWorkoutToApi}
        onStartWorkout={session.startWorkout}
        onStopWorkout={session.stopWorkout}
        onFinishWorkout={session.finishWorkout}
        onStartRestTimer={session.startRestTimer}
        onToggleExerciseCheck={data.toggleExerciseCheck}
        onRemoveExercise={data.removeExercise}
        onOpenAddExercise={data.openAddExercise}
        onCloseAddExercise={data.closeAddExercise}
        onSetAddExerciseStep={data.setAddExerciseStep}
        onSetExerciseSearch={data.setExerciseSearch}
        onSelectApiExercise={data.selectApiExercise}
        onSetExerciseSets={data.setExerciseSets}
        onSetExerciseReps={data.setExerciseReps}
        onSetExerciseWeight={data.setExerciseWeight}
        onAddExercise={data.addExercise}
        onRetryFetchExercises={data.fetchExercises}
      />
    );
  }

  // ========== MAIN GYM SCREEN ==========
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-zinc-900" edges={["top"]}>
      <ScrollView className="flex-1 px-5 pt-4">
        <View className="flex-row justify-between items-center">
          <Text className="text-3xl font-bold text-zinc-900 dark:text-white">
            Gym
          </Text>
          <Pressable
            onPress={data.openCreateModal}
            className="bg-emerald-500 rounded-full w-10 h-10 items-center justify-center"
          >
            <Ionicons name="add" size={24} color="white" />
          </Pressable>
        </View>
        <Text className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Track your workouts
        </Text>

        {/* Weekly Stats */}
        <View className="flex-row gap-3 mt-6">
          <View className="flex-1 bg-emerald-50 dark:bg-emerald-950 rounded-2xl p-4 items-center">
            <Text className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
              {data.workouts.length}
            </Text>
            <Text className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
              Workouts
            </Text>
          </View>
          <View className="flex-1 bg-violet-50 dark:bg-violet-950 rounded-2xl p-4 items-center">
            <Text className="text-2xl font-bold text-violet-700 dark:text-violet-300">
              {data.workouts.reduce((sum, w) => sum + w.exercises.length, 0)}
            </Text>
            <Text className="text-xs text-violet-600 dark:text-violet-400 mt-1">
              Exercises
            </Text>
          </View>
          <View className="flex-1 bg-orange-50 dark:bg-orange-950 rounded-2xl p-4 items-center">
            <Text className="text-2xl font-bold text-orange-700 dark:text-orange-300">
              {data.apiExercises.length}
            </Text>
            <Text className="text-xs text-orange-600 dark:text-orange-400 mt-1">
              Available
            </Text>
          </View>
        </View>

        {/* Workout Plans */}
        <Text className="text-lg font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
          Workout Plans
        </Text>

        {data.workoutsLoading ? (
          <View className="items-center py-8">
            <ActivityIndicator color="#10b981" />
          </View>
        ) : data.workouts.length === 0 ? (
          <View className="items-center py-8 bg-zinc-50 dark:bg-zinc-800 rounded-xl">
            <Ionicons name="barbell-outline" size={32} color="#71717a" />
            <Text className="text-sm text-zinc-400 mt-2">
              No workouts yet — tap + to create one
            </Text>
          </View>
        ) : (
          data.workouts.map((workout) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              onPress={data.openWorkoutDetail}
            />
          ))
        )}

        {/* Weekly Calories Chart */}
        <WeeklyCaloriesChart weeklyCalories={data.weeklyCalories} />

        {/* Last Workout */}
        {data.lastWorkout && data.lastWorkout.exercises.length > 0 && (
          <>
            <Text className="text-lg font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
              Last Workout — {data.lastWorkout.name}
            </Text>
            {data.lastWorkout.exercises.slice(0, 5).map((exercise) => (
              <View
                key={exercise.id}
                className="flex-row items-center justify-between bg-zinc-50 dark:bg-zinc-800 rounded-xl p-3 mb-2"
              >
                <Text className="text-sm text-zinc-700 dark:text-zinc-200 flex-1">
                  {exercise.name}
                </Text>
                <Text className="text-xs text-zinc-500 dark:text-zinc-400 mr-3">
                  {exercise.sets}x{exercise.reps}
                </Text>
                <Text className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {exercise.weight}
                </Text>
              </View>
            ))}
          </>
        )}

        {/* History Button */}
        <Pressable
          onPress={data.openHistory}
          className="mt-6 bg-zinc-100 dark:bg-zinc-800 rounded-xl py-3.5 flex-row items-center justify-center"
        >
          <Ionicons name="time-outline" size={18} color="#10b981" />
          <Text className="text-sm font-semibold text-zinc-700 dark:text-zinc-200 ml-2">
            View History
          </Text>
        </Pressable>

        <View className="h-8" />
      </ScrollView>

      {/* Create Workout Modal */}
      <CreateWorkoutModal
        visible={data.modalVisible}
        step={data.step}
        selectedDay={data.selectedDay}
        workoutName={data.workoutName}
        workouts={data.workouts}
        onClose={data.closeCreateModal}
        onPickDay={data.pickDay}
        onGoBackToPickDay={data.goBackToPickDay}
        onSetWorkoutName={data.setWorkoutName}
        onCreateWorkout={data.createWorkout}
        onOpenWorkoutDetail={data.openWorkoutDetail}
      />
    </SafeAreaView>
  );
}
