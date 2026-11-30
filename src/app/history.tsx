import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Text, Pressable, View } from "react-native";
import { AppShell } from "@/components/AppShell";
import { AppointmentCard, EmptyState } from "@/components/ui";
import { SPECIALTIES } from "@/features/appointments/appointment.types";
import { useAppointmentStore } from "@/features/appointments/appointment.store";
export default function History(){const router=useRouter();const {appointments,load}=useAppointmentStore();const [specialty,setSpecialty]=useState("Todas");useEffect(()=>{void load()},[load]);const records=useMemo(()=>appointments.filter(a=>a.status==="completed"&&(specialty==="Todas"||a.specialty===specialty)).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)),[appointments,specialty]);return <AppShell title="Historial" subtitle="Solo citas realizadas, ordenadas desde la más reciente"><View className="gap-4"><View className="flex-row flex-wrap gap-2">{["Todas",...SPECIALTIES].map(s=><Pressable key={s} onPress={()=>setSpecialty(s)} className={`rounded-lg px-3 py-2 ${specialty===s?"bg-[#E5F5F2]":"bg-white"}`}><Text className={`text-xs ${specialty===s?"font-bold text-[#0F766E]":"text-[#667975]"}`}>{s}</Text></Pressable>)}</View>{records.length?records.map(item=><AppointmentCard key={item.id} item={item} onPress={()=>router.push({ pathname: "/appointments/[id]", params: { id: item.id } })}/>):<EmptyState title="Aún no hay atenciones" body="Las citas marcadas como realizadas aparecerán aquí."/>}</View></AppShell>}
