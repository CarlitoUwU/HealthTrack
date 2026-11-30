import "../../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useAppointmentStore } from "@/features/appointments/appointment.store";

export default function RootLayout() {
  const load = useAppointmentStore((state) => state.load);
  useEffect(() => { void load(); }, [load]);
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
