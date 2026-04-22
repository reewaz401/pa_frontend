import { useMemo } from "react";
import {
  Text,
  View,
  ScrollView,
  Pressable,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ApiExercise, AddExerciseStep } from "../types";
import { calcExerciseCalories } from "../helpers";

type Props = {
  visible: boolean;
  step: AddExerciseStep;
  apiExercises: ApiExercise[];
  exercisesLoading: boolean;
  exerciseSearch: string;
  selectedApiExercise: ApiExercise | null;
  exerciseSets: string;
  exerciseReps: string;
  exerciseWeight: string;
  canAddExercise: boolean;
  onClose: () => void;
  onSetStep: (step: AddExerciseStep) => void;
  onSetSearch: (search: string) => void;
  onSelectExercise: (ex: ApiExercise) => void;
  onSetSets: (sets: string) => void;
  onSetReps: (reps: string) => void;
  onSetWeight: (weight: string) => void;
  onAddExercise: () => void;
  onRetryFetch: () => void;
};

export function AddExerciseModal({
  visible,
  step,
  apiExercises,
  exercisesLoading,
  exerciseSearch,
  selectedApiExercise,
  exerciseSets,
  exerciseReps,
  exerciseWeight,
  canAddExercise,
  onClose,
  onSetStep,
  onSetSearch,
  onSelectExercise,
  onSetSets,
  onSetReps,
  onSetWeight,
  onAddExercise,
  onRetryFetch,
}: Props) {
  const groupedExercises = useMemo(() => {
    const query = exerciseSearch.toLowerCase().trim();
    const filtered = query
      ? apiExercises.filter(
          (e) =>
            e.name.toLowerCase().includes(query) ||
            (e.muscle_group?.toLowerCase().includes(query) ?? false) ||
            (e.equipment?.toLowerCase().includes(query) ?? false),
        )
      : apiExercises;

    const groups: Record<string, ApiExercise[]> = {};
    for (const ex of filtered) {
      const group = ex.muscle_group || "Other";
      if (!groups[group]) groups[group] = [];
      groups[group].push(ex);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [apiExercises, exerciseSearch]);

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
          <View className="bg-white dark:bg-zinc-900 rounded-t-3xl px-5 pb-10 pt-4 min-h-[350px] max-h-[80%]">
            <View className="w-10 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full self-center mb-4" />

            {step === "form" && (
              <>
                <View className="flex-row justify-between items-center mb-4">
                  <Text className="text-lg font-bold text-zinc-900 dark:text-white">
                    Add Exercise
                  </Text>
                  <Pressable onPress={onClose}>
                    <Ionicons name="close" size={24} color="#a1a1aa" />
                  </Pressable>
                </View>

                {/* Exercise picker button */}
                <Pressable
                  onPress={() => {
                    onSetSearch("");
                    onSetStep("pickExercise");
                  }}
                  className="bg-zinc-100 dark:bg-zinc-800 rounded-xl px-4 py-3.5 mb-3 flex-row items-center justify-between"
                >
                  <Text
                    className={`text-sm ${
                      selectedApiExercise
                        ? "text-zinc-900 dark:text-white"
                        : "text-zinc-500"
                    }`}
                  >
                    {selectedApiExercise?.name || "Choose exercise..."}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#a1a1aa" />
                </Pressable>

                <View className="flex-row gap-2 mb-4">
                  <TextInput
                    value={exerciseSets}
                    onChangeText={onSetSets}
                    placeholder="Sets"
                    placeholderTextColor="#71717a"
                    keyboardType="number-pad"
                    className="flex-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl px-4 py-3.5 text-sm text-zinc-900 dark:text-white"
                  />
                  <TextInput
                    value={exerciseReps}
                    onChangeText={onSetReps}
                    placeholder="Reps"
                    placeholderTextColor="#71717a"
                    keyboardType="number-pad"
                    className="flex-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl px-4 py-3.5 text-sm text-zinc-900 dark:text-white"
                  />
                  <TextInput
                    value={exerciseWeight}
                    onChangeText={onSetWeight}
                    placeholder="Weight"
                    placeholderTextColor="#71717a"
                    className="flex-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl px-4 py-3.5 text-sm text-zinc-900 dark:text-white"
                  />
                </View>

                {/* Live calorie estimate */}
                {(() => {
                  const s = parseInt(exerciseSets) || 0;
                  const r = parseInt(exerciseReps) || 0;
                  const wRate = selectedApiExercise?.calorie_weight_rate ?? null;
                  const bRate = selectedApiExercise?.calorie_bodyweight_rate ?? null;
                  if (wRate == null || bRate == null) return null;
                  if (s <= 0 || r <= 0) return null;
                  const cal = calcExerciseCalories(s, r, exerciseWeight.trim() || "0", wRate, bRate);
                  if (cal == null || cal === 0) return null;
                  return (
                    <View className="flex-row items-center justify-center mb-3 bg-orange-50 dark:bg-orange-950 rounded-xl py-2.5 px-4">
                      <Ionicons name="flame-outline" size={16} color="#f97316" />
                      <Text className="text-sm font-semibold text-orange-600 dark:text-orange-400 ml-1.5">
                        ~{cal} cal
                      </Text>
                    </View>
                  );
                })()}

                <Pressable
                  onPress={onAddExercise}
                  disabled={!canAddExercise}
                  className={`rounded-xl py-3.5 items-center ${
                    canAddExercise
                      ? "bg-emerald-500"
                      : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                >
                  <Text
                    className={`text-base font-semibold ${
                      canAddExercise
                        ? "text-white"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    Add Exercise
                  </Text>
                </Pressable>
              </>
            )}

            {step === "pickExercise" && (
              <>
                <View className="flex-row justify-between items-center mb-3">
                  <Pressable
                    onPress={() => onSetStep("form")}
                    className="flex-row items-center"
                  >
                    <Ionicons name="chevron-back" size={22} color="#10b981" />
                    <Text className="text-emerald-500 text-sm ml-1">Back</Text>
                  </Pressable>
                  <Text className="text-lg font-bold text-zinc-900 dark:text-white">
                    Choose Exercise
                  </Text>
                  <Pressable onPress={() => onSetStep("form")}>
                    <Ionicons name="close" size={24} color="#a1a1aa" />
                  </Pressable>
                </View>

                <View className="flex-row items-center bg-zinc-100 dark:bg-zinc-800 rounded-xl px-3 mb-3">
                  <Ionicons name="search" size={18} color="#71717a" />
                  <TextInput
                    value={exerciseSearch}
                    onChangeText={onSetSearch}
                    placeholder="Search exercises..."
                    placeholderTextColor="#71717a"
                    autoFocus
                    className="flex-1 py-3 px-2 text-sm text-zinc-900 dark:text-white"
                  />
                  {exerciseSearch ? (
                    <Pressable onPress={() => onSetSearch("")}>
                      <Ionicons name="close-circle" size={18} color="#71717a" />
                    </Pressable>
                  ) : null}
                </View>

                {exercisesLoading ? (
                  <View className="items-center py-10">
                    <ActivityIndicator color="#10b981" />
                    <Text className="text-sm text-zinc-400 mt-2">
                      Loading exercises...
                    </Text>
                  </View>
                ) : apiExercises.length === 0 ? (
                  <View className="items-center py-10">
                    <Ionicons name="cloud-offline-outline" size={32} color="#71717a" />
                    <Text className="text-sm text-zinc-400 mt-2">
                      Could not load exercises
                    </Text>
                    <Pressable
                      onPress={onRetryFetch}
                      className="mt-3 bg-emerald-500 rounded-xl px-4 py-2"
                    >
                      <Text className="text-sm font-medium text-white">Retry</Text>
                    </Pressable>
                  </View>
                ) : (
                  <ScrollView className="max-h-72" showsVerticalScrollIndicator={false}>
                    {groupedExercises.map(([group, exercises]) => (
                      <View key={group} className="mb-3">
                        <Text className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase mb-1 px-1">
                          {group}
                        </Text>
                        {exercises.map((ex) => (
                          <Pressable
                            key={ex.id}
                            onPress={() => onSelectExercise(ex)}
                            className="flex-row items-center bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-3 mb-1"
                          >
                            <View className="flex-1">
                              <Text className="text-sm text-zinc-800 dark:text-zinc-100">
                                {ex.name}
                              </Text>
                              {ex.equipment && (
                                <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                                  {ex.equipment}
                                </Text>
                              )}
                            </View>
                            <Ionicons name="add-circle-outline" size={20} color="#10b981" />
                          </Pressable>
                        ))}
                      </View>
                    ))}
                    {groupedExercises.length === 0 && exerciseSearch && (
                      <View className="items-center py-6">
                        <Text className="text-sm text-zinc-400">
                          No exercises match "{exerciseSearch}"
                        </Text>
                      </View>
                    )}
                  </ScrollView>
                )}
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
