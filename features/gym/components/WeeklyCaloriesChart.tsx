import { Text, View, useColorScheme } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BarChart } from "react-native-gifted-charts";

type Props = {
  weeklyCalories: { label: string; value: number }[];
};

export function WeeklyCaloriesChart({ weeklyCalories }: Props) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  if (weeklyCalories.length === 0) return null;

  return (
    <>
      <Text className="text-lg font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
        Calories Burned (Last 7 Days)
      </Text>
      <View className="bg-zinc-50 dark:bg-zinc-800 rounded-2xl p-4">
        <BarChart
          data={weeklyCalories.map((d) => ({
            value: d.value,
            label: d.label,
            frontColor: d.value > 0 ? "#f97316" : "#d4d4d8",
            gradientColor: d.value > 0 ? "#fb923c" : "#e4e4e7",
            topLabelComponent: () => (
              <View style={{ marginBottom: 14, alignItems: "center" }}>
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "600",
                    color: isDark ? "#a1a1aa" : "#71717a",
                  }}
                >
                  {d.value > 0 ? d.value : ""}
                </Text>
              </View>
            ),
          }))}
          barWidth={28}
          spacing={14}
          noOfSections={4}
          yAxisThickness={0}
          xAxisThickness={0}
          xAxisLabelTextStyle={{
            fontSize: 11,
            color: isDark ? "#a1a1aa" : "#71717a",
          }}
          hideRules
          barBorderRadius={3}
          isAnimated
          animationDuration={600}
          maxValue={Math.max(...weeklyCalories.map((d) => d.value), 50) * 1.3}
          height={180}
          hideYAxisText
        />
        <View className="flex-row items-center justify-center mt-2">
          <Ionicons name="flame" size={14} color="#f97316" />
          <Text className="text-xs font-semibold text-orange-600 dark:text-orange-400 ml-1">
            Total: {weeklyCalories.reduce((sum, d) => sum + d.value, 0)} cal
          </Text>
        </View>
      </View>
    </>
  );
}
