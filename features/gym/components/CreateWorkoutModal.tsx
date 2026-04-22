import {
  Text,
  View,
  Pressable,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ModalStep, Workout } from "../types";
import { DAYS } from "../helpers";

type Props = {
  visible: boolean;
  step: ModalStep;
  selectedDay: string;
  workoutName: string;
  workouts: Workout[];
  onClose: () => void;
  onPickDay: (day: string) => void;
  onGoBackToPickDay: () => void;
  onSetWorkoutName: (name: string) => void;
  onCreateWorkout: () => void;
  onOpenWorkoutDetail: (workout: Workout) => void;
};

export function CreateWorkoutModal({
  visible,
  step,
  selectedDay,
  workoutName,
  workouts,
  onClose,
  onPickDay,
  onGoBackToPickDay,
  onSetWorkoutName,
  onCreateWorkout,
  onOpenWorkoutDetail,
}: Props) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View className="bg-white dark:bg-zinc-900 rounded-t-3xl px-5 pb-10 pt-4 min-h-[420px] max-h-[85%]">
            <View className="w-10 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full self-center mb-4" />

            {step === "pickDay" && (
              <>
                <View className="flex-row justify-between items-center mb-6">
                  <Text className="text-xl font-bold text-zinc-900 dark:text-white">
                    Pick a Day
                  </Text>
                  <Pressable onPress={onClose}>
                    <Ionicons name="close" size={24} color="#a1a1aa" />
                  </Pressable>
                </View>

                <View className="flex-row flex-wrap gap-3">
                  {DAYS.map((day) => {
                    const existing = workouts.find((w) => w.day === day);
                    if (existing) {
                      return (
                        <Pressable
                          key={day}
                          onPress={() => onOpenWorkoutDetail(existing)}
                          className="bg-emerald-50 dark:bg-emerald-950 rounded-xl px-5 py-4 items-center"
                          style={{ width: "47%" }}
                        >
                          <Ionicons name="checkmark-circle" size={22} color="#10b981" />
                          <Text className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                            {day}
                          </Text>
                          <Text
                            className="text-sm font-semibold text-emerald-700 dark:text-emerald-300 mt-0.5 text-center"
                            numberOfLines={1}
                          >
                            {existing.name}
                          </Text>
                          <Text className="text-[10px] text-emerald-600/70 dark:text-emerald-400/70 mt-0.5">
                            {existing.exercises.length} exercises
                          </Text>
                        </Pressable>
                      );
                    }
                    return (
                      <Pressable
                        key={day}
                        onPress={() => onPickDay(day)}
                        className="bg-zinc-100 dark:bg-zinc-800 rounded-xl px-5 py-4 items-center"
                        style={{ width: "47%" }}
                      >
                        <Ionicons name="add-circle-outline" size={22} color="#a1a1aa" />
                        <Text className="text-sm font-medium text-zinc-800 dark:text-zinc-100 mt-2">
                          {day}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}

            {step === "nameWorkout" && (
              <>
                <View className="flex-row justify-between items-center mb-2">
                  <Pressable onPress={onGoBackToPickDay} className="flex-row items-center">
                    <Ionicons name="chevron-back" size={22} color="#10b981" />
                    <Text className="text-emerald-500 text-sm ml-1">Back</Text>
                  </Pressable>
                  <Pressable onPress={onClose}>
                    <Ionicons name="close" size={24} color="#a1a1aa" />
                  </Pressable>
                </View>

                <Text className="text-xl font-bold text-zinc-900 dark:text-white mt-4">
                  Name Your Workout
                </Text>
                <Text className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 mb-6">
                  {selectedDay}
                </Text>

                <TextInput
                  value={workoutName}
                  onChangeText={onSetWorkoutName}
                  placeholder="e.g. Upper Body Strength"
                  placeholderTextColor="#71717a"
                  autoFocus
                  className="bg-zinc-100 dark:bg-zinc-800 rounded-xl px-4 py-3.5 text-base text-zinc-900 dark:text-white mb-4"
                />

                <Pressable
                  onPress={onCreateWorkout}
                  disabled={!workoutName.trim()}
                  className={`rounded-xl py-3.5 items-center mt-2 ${
                    workoutName.trim()
                      ? "bg-emerald-500"
                      : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                >
                  <Text
                    className={`text-base font-semibold ${
                      workoutName.trim()
                        ? "text-white"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    Create Workout
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
