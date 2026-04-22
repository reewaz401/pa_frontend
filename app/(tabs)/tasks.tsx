import { Text, View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const TASKS = [
  { id: 1, title: "Buy groceries", done: false, category: "Personal" },
  { id: 2, title: "Review PR #42", done: true, category: "Work" },
  { id: 3, title: "Call dentist", done: false, category: "Health" },
  { id: 4, title: "Prepare presentation", done: false, category: "Work" },
  { id: 5, title: "Pay electricity bill", done: true, category: "Personal" },
];

export default function TasksScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-zinc-900" edges={["top"]}>
      <ScrollView className="flex-1 px-5 pt-4">
        <View className="flex-row justify-between items-center">
          <Text className="text-3xl font-bold text-zinc-900 dark:text-white">
            Tasks
          </Text>
          <Pressable className="bg-blue-500 rounded-full w-10 h-10 items-center justify-center">
            <Ionicons name="add" size={24} color="white" />
          </Pressable>
        </View>
        <Text className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          {TASKS.filter((t) => !t.done).length} remaining
        </Text>

        <View className="mt-6">
          {TASKS.map((task) => (
            <View
              key={task.id}
              className="flex-row items-center bg-zinc-50 dark:bg-zinc-800 rounded-xl p-4 mb-2"
            >
              <View
                className={`w-6 h-6 rounded-full border-2 mr-3 items-center justify-center ${
                  task.done
                    ? "bg-blue-500 border-blue-500"
                    : "border-zinc-300 dark:border-zinc-600"
                }`}
              >
                {task.done && (
                  <Ionicons name="checkmark" size={14} color="white" />
                )}
              </View>
              <View className="flex-1">
                <Text
                  className={`text-sm font-medium ${
                    task.done
                      ? "text-zinc-400 dark:text-zinc-500 line-through"
                      : "text-zinc-800 dark:text-zinc-100"
                  }`}
                >
                  {task.title}
                </Text>
                <Text className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                  {task.category}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
