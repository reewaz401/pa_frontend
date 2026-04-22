import { Pressable, Text } from "react-native";

type Props = {
  seconds: 60 | 120;
  color: string;
  onPress: (s: 60 | 120) => void;
  restActive: boolean;
  restSource: 60 | 120 | null;
  restSeconds: number;
};

export function RestButton({
  seconds,
  color,
  onPress,
  restActive,
  restSource,
  restSeconds,
}: Props) {
  const isThisActive = restActive && restSource === seconds;
  const label = isThisActive ? `${restSeconds}s` : `${seconds}s`;

  return (
    <Pressable
      onPress={() => onPress(seconds)}
      disabled={restActive}
      className={`w-14 h-14 rounded-full items-center justify-center mb-3 ${
        restActive ? "bg-zinc-300 dark:bg-zinc-700" : color
      }`}
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 4,
      }}
    >
      <Text
        className={`text-xs font-bold ${
          restActive ? "text-zinc-500 dark:text-zinc-400" : "text-white"
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
