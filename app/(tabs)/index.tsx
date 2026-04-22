import { Text, View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-zinc-900" edges={["top"]}>
      <ScrollView className="flex-1 px-5 pt-4">
        <Text className="text-3xl font-bold text-zinc-900 dark:text-white">
          {greeting} 👋
        </Text>
        <Text className="text-base text-zinc-500 dark:text-zinc-400 mt-1">
          Here's your overview for today
        </Text>

        {/* Quick Stats */}
        <View className="flex-row gap-3 mt-6">
          <View className="flex-1 bg-blue-50 dark:bg-blue-950 rounded-2xl p-4">
            <Text className="text-sm text-blue-600 dark:text-blue-400 font-medium">
              Tasks Due
            </Text>
            <Text className="text-3xl font-bold text-blue-700 dark:text-blue-300 mt-1">
              3
            </Text>
            <Text className="text-xs text-blue-500 dark:text-blue-400 mt-1">
              2 completed today
            </Text>
          </View>
          <View className="flex-1 bg-emerald-50 dark:bg-emerald-950 rounded-2xl p-4">
            <Text className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
              Next Workout
            </Text>
            <Text className="text-lg font-bold text-emerald-700 dark:text-emerald-300 mt-1">
              Push Day
            </Text>
            <Text className="text-xs text-emerald-500 dark:text-emerald-400 mt-1">
              Scheduled for today
            </Text>
          </View>
        </View>

        {/* Recent Notes */}
        <Text className="text-lg font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
          Recent Notes
        </Text>
        <View className="bg-zinc-50 dark:bg-zinc-800 rounded-2xl p-4">
          <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Meeting notes
          </Text>
          <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Updated 2 hours ago
          </Text>
        </View>

        {/* Upcoming Tasks */}
        <Text className="text-lg font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
          Upcoming Tasks
        </Text>
        {["Buy groceries", "Review PR #42", "Call dentist"].map((task, i) => (
          <View
            key={i}
            className="flex-row items-center bg-zinc-50 dark:bg-zinc-800 rounded-xl p-3 mb-2"
          >
            <View className="w-5 h-5 rounded-full border-2 border-zinc-300 dark:border-zinc-600 mr-3" />
            <Text className="text-sm text-zinc-700 dark:text-zinc-200 flex-1">
              {task}
            </Text>
          </View>
        ))}

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
