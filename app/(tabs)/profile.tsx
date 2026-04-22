import { useState } from "react";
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
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useColorScheme } from "@/lib/useColorScheme";
import { useAuth } from "@/lib/AuthContext";
import { httpClient } from "@/lib/httpClient";

type Profile = {
  weight_kg: number | null;
  height_cm: number | null;
  gender: string | null;
};

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const { signOut } = useAuth();

  const [infoVisible, setInfoVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [weightKg, setWeightKg] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [gender, setGender] = useState("");
  const [genderDropdownOpen, setGenderDropdownOpen] = useState(false);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await httpClient.get<Profile>("/users/me/profile");
      setWeightKg(data.weight_kg != null ? String(data.weight_kg) : "");
      setHeightCm(data.height_cm != null ? String(data.height_cm) : "");
      setGender(data.gender || "");
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      await httpClient.put<Profile>("/users/me/profile", {
        weight_kg: weightKg ? parseFloat(weightKg) : null,
        height_cm: heightCm ? parseFloat(heightCm) : null,
        gender: gender || null,
      });
      Alert.alert("Saved", "Profile updated successfully");
      setInfoVisible(false);
    } catch (err: any) {
      Alert.alert("Save failed", err?.message || "Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  const openInfo = () => {
    fetchProfile();
    setInfoVisible(true);
  };

  const settingsItems = [
    { icon: "person-circle" as const, label: "Information", value: "", onPress: openInfo },
    { icon: "moon" as const, label: "Appearance", value: colorScheme === "dark" ? "Dark" : "Light" },
    { icon: "notifications" as const, label: "Notifications", value: "On" },
    { icon: "cloud-upload" as const, label: "Backup & Sync", value: "Off" },
    { icon: "shield-checkmark" as const, label: "Privacy", value: "" },
    { icon: "information-circle" as const, label: "About", value: "v1.0.0" },
  ];

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-zinc-900" edges={["top"]}>
      <ScrollView className="flex-1 px-5 pt-4">
        <Text className="text-3xl font-bold text-zinc-900 dark:text-white">
          Profile
        </Text>

        {/* Avatar & Info */}
        <View className="items-center mt-8">
          <View className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900 items-center justify-center">
            <Ionicons
              name="person"
              size={40}
              color={colorScheme === "dark" ? "#93c5fd" : "#2563eb"}
            />
          </View>
          <Text className="text-xl font-semibold text-zinc-900 dark:text-white mt-3">
            User
          </Text>
          <Text className="text-sm text-zinc-500 dark:text-zinc-400">
            Personal Assistant
          </Text>
        </View>

        {/* Settings */}
        <Text className="text-lg font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
          Settings
        </Text>
        <View className="bg-zinc-50 dark:bg-zinc-800 rounded-2xl overflow-hidden">
          {settingsItems.map((item, i) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              className={`flex-row items-center px-4 py-3.5 ${
                i < settingsItems.length - 1
                  ? "border-b border-zinc-100 dark:border-zinc-700"
                  : ""
              }`}
            >
              <Ionicons
                name={item.icon}
                size={20}
                color={colorScheme === "dark" ? "#a1a1aa" : "#71717a"}
              />
              <Text className="text-sm text-zinc-800 dark:text-zinc-200 flex-1 ml-3">
                {item.label}
              </Text>
              {item.value ? (
                <Text className="text-sm text-zinc-400 dark:text-zinc-500 mr-1">
                  {item.value}
                </Text>
              ) : null}
              <Ionicons name="chevron-forward" size={16} color="#a1a1aa" />
            </Pressable>
          ))}
        </View>

        {/* Sign Out */}
        <Pressable
          className="mt-6 bg-red-50 dark:bg-red-900/20 rounded-2xl py-3.5 items-center"
          onPress={signOut}
        >
          <Text className="text-red-600 dark:text-red-400 font-semibold text-sm">
            Sign Out
          </Text>
        </Pressable>

        <View className="h-8" />
      </ScrollView>

      {/* Information Modal */}
      <Modal
        visible={infoVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setInfoVisible(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <View className="bg-white dark:bg-zinc-900 rounded-t-3xl px-5 pb-10 pt-4">
              <View className="w-10 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full self-center mb-4" />

              <View className="flex-row justify-between items-center mb-6">
                <Text className="text-xl font-bold text-zinc-900 dark:text-white">
                  Information
                </Text>
                <Pressable onPress={() => setInfoVisible(false)}>
                  <Ionicons name="close" size={24} color="#a1a1aa" />
                </Pressable>
              </View>

              {loading ? (
                <View className="items-center py-10">
                  <ActivityIndicator color="#2563eb" />
                </View>
              ) : (
                <>
                  {/* Gender */}
                  <Text className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase mb-1.5">
                    Gender
                  </Text>
                  <Pressable
                    onPress={() => setGenderDropdownOpen(!genderDropdownOpen)}
                    className="bg-zinc-100 dark:bg-zinc-800 rounded-xl px-4 py-3.5 mb-1 flex-row items-center justify-between"
                  >
                    <Text
                      className={`text-sm ${
                        gender
                          ? "text-zinc-900 dark:text-white"
                          : "text-zinc-500"
                      }`}
                    >
                      {gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : "Select gender..."}
                    </Text>
                    <Ionicons
                      name={genderDropdownOpen ? "chevron-up" : "chevron-down"}
                      size={16}
                      color="#a1a1aa"
                    />
                  </Pressable>
                  {genderDropdownOpen && (
                    <View className="bg-zinc-100 dark:bg-zinc-800 rounded-xl overflow-hidden mb-4">
                      {["male", "female", "other"].map((g, i) => (
                        <Pressable
                          key={g}
                          onPress={() => {
                            setGender(g);
                            setGenderDropdownOpen(false);
                          }}
                          className={`flex-row items-center px-4 py-3 ${
                            i < 2 ? "border-b border-zinc-200 dark:border-zinc-700" : ""
                          }`}
                        >
                          <Text className="text-sm text-zinc-800 dark:text-zinc-100 flex-1">
                            {g.charAt(0).toUpperCase() + g.slice(1)}
                          </Text>
                          {gender === g && (
                            <Ionicons name="checkmark" size={18} color="#2563eb" />
                          )}
                        </Pressable>
                      ))}
                    </View>
                  )}
                  {!genderDropdownOpen && <View className="mb-3" />}

                  {/* Height */}
                  <Text className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase mb-1.5">
                    Height (cm)
                  </Text>
                  <TextInput
                    value={heightCm}
                    onChangeText={setHeightCm}
                    placeholder="e.g. 175.5"
                    placeholderTextColor="#71717a"
                    keyboardType="numeric"
                    className="bg-zinc-100 dark:bg-zinc-800 rounded-xl px-4 py-3.5 text-sm text-zinc-900 dark:text-white mb-4"
                  />

                  {/* Weight */}
                  <Text className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase mb-1.5">
                    Weight (kg)
                  </Text>
                  <TextInput
                    value={weightKg}
                    onChangeText={setWeightKg}
                    placeholder="e.g. 80"
                    placeholderTextColor="#71717a"
                    keyboardType="numeric"
                    className="bg-zinc-100 dark:bg-zinc-800 rounded-xl px-4 py-3.5 text-sm text-zinc-900 dark:text-white mb-6"
                  />

                  {/* Save */}
                  <Pressable
                    onPress={saveProfile}
                    disabled={saving}
                    className="bg-blue-500 rounded-xl py-3.5 items-center"
                  >
                    {saving ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text className="text-base font-semibold text-white">
                        Save
                      </Text>
                    )}
                  </Pressable>
                </>
              )}
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
