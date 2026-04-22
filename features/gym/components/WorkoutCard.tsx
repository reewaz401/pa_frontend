import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Workout } from "../types";

type Props = {
  workout: Workout;
  onPress: (workout: Workout) => void;
};

export function WorkoutCard({ workout, onPress }: Props) {
  return (
    <Pressable
      onPress={() => onPress(workout)}
      className="flex-row items-center bg-zinc-50 dark:bg-zinc-800 rounded-xl p-4 mb-2"
    >
      <View className="bg-emerald-100 dark:bg-emerald-900 rounded-xl w-12 h-12 items-center justify-center mr-3">
        <Ionicons name={workout.icon} size={24} color="#10b981" />
      </View>
      <View className="flex-1">
        <Text className="text-base font-medium text-zinc-800 dark:text-zinc-100">
          {workout.name}
        </Text>
        <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          {workout.day} · {workout.exercises.length} exercises
        </Text>
      </View>
      <Text className="text-xs text-zinc-400 dark:text-zinc-500 mr-2">
        {workout.lastDone}
      </Text>
      <Ionicons name="chevron-forward" size={18} color="#a1a1aa" />
    </Pressable>
  );
}
