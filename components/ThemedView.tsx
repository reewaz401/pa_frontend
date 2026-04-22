import { View } from "react-native";

export function ThemedView({
  className = "",
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <View className={`flex-1 bg-white dark:bg-zinc-900 ${className}`}>
      {children}
    </View>
  );
}
