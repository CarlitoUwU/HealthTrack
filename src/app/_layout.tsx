//fuente:chatgpt
import "../../global.css";

import { SafeAreaProvider } from "react-native-safe-area-context";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useAppointmentStore } from "@/features/appointments/appointment.store";

export default function RootLayout() {
  const load = useAppointmentStore((state) => state.load);
  useEffect(() => { void load(); }, [load]);
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  );
}
