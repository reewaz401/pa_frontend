import { Text, View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const NOTES = [
  {
    id: 1,
    title: "Meeting Notes",
    preview: "Discussed Q1 goals and roadmap priorities...",
    date: "Today",
    color: "bg-blue-100 dark:bg-blue-900",
  },
  {
    id: 2,
    title: "Recipe Ideas",
    preview: "Pasta carbonara, chicken stir-fry, salmon bowl...",
    date: "Yesterday",
    color: "bg-amber-100 dark:bg-amber-900",
  },
  {
    id: 3,
    title: "Book List",
    preview: "Atomic Habits, Deep Work, The Pragmatic Programmer...",
    date: "3 days ago",
    color: "bg-emerald-100 dark:bg-emerald-900",
  },
];

export default function NotesScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-zinc-900" edges={["top"]}>
      <ScrollView className="flex-1 px-5 pt-4">
        <View className="flex-row justify-between items-center">
          <Text className="text-3xl font-bold text-zinc-900 dark:text-white">
            Notes
          </Text>
          <Pressable className="bg-blue-500 rounded-full w-10 h-10 items-center justify-center">
            <Ionicons name="add" size={24} color="white" />
          </Pressable>
        </View>
        <Text className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          {NOTES.length} notes
        </Text>

        <View className="mt-6">
          {NOTES.map((note) => (
            <View
              key={note.id}
              className={`${note.color} rounded-2xl p-4 mb-3`}
            >
              <Text className="text-base font-semibold text-zinc-800 dark:text-zinc-100">
                {note.title}
              </Text>
              <Text
                className="text-sm text-zinc-600 dark:text-zinc-300 mt-1"
                numberOfLines={2}
              >
                {note.preview}
              </Text>
              <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                {note.date}
              </Text>
            </View>
          ))}
        </View>

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
