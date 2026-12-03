//fuente:
import type { ReactNode } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useAppointmentStore } from "@/features/appointments/appointment.store";
import { Card, PrimaryButton } from "./ui";
export function DataBoundary({children}:{children:ReactNode}) {
  const {loading,error,load}=useAppointmentStore();const router=useRouter();
  if(loading)return <Card><View className="flex-row items-center gap-3"><ActivityIndicator color="#0F766E"/><Text className="text-[#667975]">Recuperando tu agenda…</Text></View></Card>;
  if(error)return <Card><Text accessibilityRole="alert" className="mb-4 text-red-600">{error}</Text><View className="flex-row flex-wrap gap-3"><PrimaryButton label="Reintentar" onPress={()=>void load()}/><PrimaryButton label="Datos y respaldo" onPress={()=>router.push("/data")}/></View></Card>;
  return <>{children}</>;
}
