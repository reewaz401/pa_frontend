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
import type { ApiWorkoutLog } from "../types";
import { toLocalDateStr } from "../helpers";

type Props = {
  historyDate: string;
  historyLogs: ApiWorkoutLog[];
  historyLoading: boolean;
  expandedLogs: Set<string>;
  onClose: () => void;
  onChangeDate: (delta: number) => void;
  onToggleExpand: (logId: string) => void;
};

export function HistoryView({
  historyDate,
  historyLogs,
  historyLoading,
  expandedLogs,
  onClose,
  onChangeDate,
  onToggleExpand,
}: Props) {
  const [hy, hm, hd] = historyDate.split("-").map(Number);
  const histDateObj = new Date(hy, hm - 1, hd);
  const histDayName = histDateObj.toLocaleDateString("en-US", { weekday: "long" });
  const histFormatted = histDateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const isToday = historyDate === toLocalDateStr(new Date());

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
          <Text className="text-lg font-bold text-zinc-900 dark:text-white">
            History
          </Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Date picker */}
        <View className="flex-row items-center justify-between mt-4">
          <Pressable onPress={() => onChangeDate(-1)} className="p-2">
            <Ionicons name="chevron-back" size={22} color="#10b981" />
          </Pressable>
          <View className="items-center">
            <Text className="text-base font-semibold text-zinc-900 dark:text-white">
              {histDayName}
            </Text>
            <Text className="text-xs text-zinc-500 dark:text-zinc-400">
              {histFormatted}
            </Text>
          </View>
          <Pressable
            onPress={() => !isToday && onChangeDate(1)}
            className="p-2"
            disabled={isToday}
          >
            <Ionicons
              name="chevron-forward"
              size={22}
              color={isToday ? "#d4d4d8" : "#10b981"}
            />
          </Pressable>
        </View>
      </View>

      {/* Logs for selected date */}
      <ScrollView className="flex-1 px-5 pt-4">
        {historyLoading ? (
          <View className="items-center py-16">
            <ActivityIndicator color="#10b981" />
          </View>
        ) : historyLogs.length === 0 ? (
          <View className="items-center py-16">
            <Ionicons name="calendar-outline" size={48} color="#71717a" />
            <Text className="text-base text-zinc-400 dark:text-zinc-500 mt-3">
              No logs on this day
            </Text>
          </View>
        ) : (
          historyLogs.map((log) => {
            const isExpanded = expandedLogs.has(log.id);
            return (
              <Pressable
                key={log.id}
                onPress={() => onToggleExpand(log.id)}
                className="rounded-xl p-4 mb-2 bg-emerald-50 dark:bg-emerald-950"
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
                      {log.exercise_name}
                    </Text>
                    {log.muscle_group ? (
                      <Text className="text-[10px] text-zinc-400 dark:text-zinc-500">
                        {log.muscle_group}
                      </Text>
                    ) : null}
                  </View>
                  <View className="items-end mr-2">
                    <Text className="text-xs text-zinc-400 dark:text-zinc-500">
                      {log.sets_data.length} sets
                    </Text>
                    {log.total_calories != null && (
                      <Text className="text-[10px] text-orange-500 dark:text-orange-400">
                        {Number(log.total_calories).toFixed(0)} cal
                      </Text>
                    )}
                  </View>
                  <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={16}
                    color="#a1a1aa"
                  />
                </View>
                {isExpanded && (
                  <View className="mt-3 border-t border-emerald-200 dark:border-emerald-800 pt-2">
                    {log.sets_data.map((s, i) => (
                      <View key={i} className="flex-row items-center py-1.5">
                        <Text className="text-xs text-zinc-600 dark:text-zinc-300">
                          Set {s.set_index + 1}
                        </Text>
                        <Text className="text-xs text-zinc-500 dark:text-zinc-400 ml-2">
                          {s.reps} reps
                        </Text>
                        {s.weight != null && (
                          <Text className="text-xs font-medium text-emerald-600 dark:text-emerald-400 ml-2">
                            {s.weight}{s.unit}
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </Pressable>
            );
          })
        )}
        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
