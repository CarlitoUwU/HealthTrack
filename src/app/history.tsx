//fuente:chatgpt
import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Text, Pressable, TextInput, View } from "react-native";
import { AppShell } from "@/components/AppShell";
import { AppointmentCard, Card, EmptyState, PrimaryButton } from "@/components/ui";
import { SPECIALTIES } from "@/features/appointments/appointment.types";
import { filterAppointments, type Period } from "@/features/appointments/appointment.rules";
import { useAppointmentStore } from "@/features/appointments/appointment.store";
import { useClock } from "@/hooks/useClock";
export default function History(){
  const router=useRouter();const {appointments,loading,error,load}=useAppointmentStore();
  const [specialty,setSpecialty]=useState("Todas");const [query,setQuery]=useState("");const [period,setPeriod]=useState<Period>("all");const now=useClock();
  const records=useMemo(()=>filterAppointments(appointments,{status:"completed",query,specialty,period,descending:true},now),[appointments,query,specialty,period,now]);
  return <AppShell title="Historial" subtitle="Consulta tus atenciones realizadas"><View className="gap-4">
    <TextInput accessibilityLabel="Buscar en el historial" placeholder="Profesional, lugar o notas" value={query} onChangeText={setQuery} className="min-h-12 rounded-xl border border-[#DCE6E3] bg-white px-4 text-base text-[#173431]"/>
    <View className="flex-row flex-wrap gap-2">{["Todas",...SPECIALTIES].map(value=><Pressable key={value} accessibilityRole="button" accessibilityState={{selected:specialty===value}} onPress={()=>setSpecialty(value)} className={`rounded-lg px-3 py-3 ${specialty===value?"bg-[#E5F5F2]":"bg-white"}`}><Text className="text-sm text-[#29413D]">{value}</Text></Pressable>)}</View>
    <View className="flex-row flex-wrap gap-2">{([["Todo el período","all"],["Este mes","month"],["Esta semana","week"]] as const).map(([label,value])=><Pressable key={value} accessibilityRole="button" accessibilityState={{selected:period===value}} onPress={()=>setPeriod(value)} className={`rounded-lg px-3 py-3 ${period===value?"bg-[#E5F5F2]":"bg-white"}`}><Text className="text-sm text-[#29413D]">{label}</Text></Pressable>)}<PrimaryButton label="Limpiar filtros" onPress={()=>{setSpecialty("Todas");setQuery("");setPeriod("all");}}/></View>
    {loading?<Card><Text>Cargando historial…</Text></Card>:error?<Card><Text accessibilityRole="alert">{error}</Text><PrimaryButton label="Reintentar" onPress={()=>void load()}/></Card>:<><Text accessibilityLiveRegion="polite" className="text-sm text-[#667975]">{records.length} atenciones encontradas</Text>{records.length?records.map(item=><AppointmentCard key={item.id} item={item} onPress={()=>router.push({pathname:"/appointments/[id]",params:{id:item.id}})}/>):<EmptyState title="Sin atenciones en esta búsqueda" body="Las citas marcadas como realizadas aparecerán aquí. También puedes cambiar los filtros."/>}</>}
  </View></AppShell>;
}
