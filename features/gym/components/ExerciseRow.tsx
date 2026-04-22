import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Exercise } from "../types";

type Props = {
  exercise: Exercise;
  index: number;
  workoutStarted: boolean;
  onToggleCheck: (exercise: Exercise) => void;
  onRemove: (exercise: Exercise) => void;
};

export function ExerciseRow({
  exercise,
  index,
  workoutStarted,
  onToggleCheck,
  onRemove,
}: Props) {
  return (
    <View
      className={`flex-row items-center rounded-xl p-4 mb-2 ${
        workoutStarted && exercise.completed
          ? "bg-emerald-50 dark:bg-emerald-950"
          : "bg-zinc-50 dark:bg-zinc-800"
      }`}
    >
      <View
        className={`rounded-lg w-8 h-8 items-center justify-center mr-3 ${
          workoutStarted && exercise.completed
            ? "bg-emerald-500"
            : "bg-emerald-100 dark:bg-emerald-900"
        }`}
      >
        {workoutStarted && exercise.completed ? (
          <Ionicons name="checkmark" size={18} color="#fff" />
        ) : (
          <Text className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
            {index + 1}
          </Text>
        )}
      </View>
      <View className="flex-1">
        <Text
          className={`text-base font-medium ${
            workoutStarted && exercise.completed
              ? "text-emerald-700 dark:text-emerald-300 line-through"
              : "text-zinc-800 dark:text-zinc-100"
          }`}
        >
          {exercise.name}
        </Text>
        <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          {exercise.sets} sets × {exercise.reps} reps · {exercise.weight}
        </Text>
        {exercise.calories != null && exercise.calories > 0 && (
          <View className="flex-row items-center mt-1">
            <Ionicons name="flame" size={12} color="#f97316" />
            <Text className="text-[11px] font-medium text-orange-500 dark:text-orange-400 ml-0.5">
              {exercise.calories} cal
            </Text>
          </View>
        )}
      </View>
      {exercise.muscleGroup ? (
        <View className="bg-emerald-50 dark:bg-emerald-950 rounded-lg px-2 py-1 mr-2">
          <Text className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
            {exercise.muscleGroup}
          </Text>
        </View>
      ) : null}
      {workoutStarted ? (
        <Pressable onPress={() => onToggleCheck(exercise)} className="p-2">
          <Ionicons
            name={exercise.completed ? "checkmark-circle" : "ellipse-outline"}
            size={24}
            color={exercise.completed ? "#10b981" : "#a1a1aa"}
          />
        </Pressable>
      ) : (
        <Pressable onPress={() => onRemove(exercise)} className="p-2">
          <Ionicons name="trash-outline" size={18} color="#ef4444" />
        </Pressable>
      )}
    </View>
  );
}
