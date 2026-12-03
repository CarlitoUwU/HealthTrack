//fuente:chatgpt
import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, Text, TextInput, View, useWindowDimensions } from "react-native";
import { Search, Plus } from "lucide-react-native";
import { AppShell } from "@/components/AppShell";
import { AppointmentCard, EmptyState, PrimaryButton, Card } from "@/components/ui";
import { SPECIALTIES, type AppointmentStatus } from "@/features/appointments/appointment.types";
import { useAppointmentStore } from "@/features/appointments/appointment.store";
import { filterAppointments, type Period } from "@/features/appointments/appointment.rules";

import { useClock } from "@/hooks/useClock";
import { format } from "date-fns";
const filters: [string, AppointmentStatus | "all" | "overdue"][] = [
  ["Todas", "all"], ["Pendientes", "pending"], ["Vencidas", "overdue"],
  ["Realizadas", "completed"], ["Canceladas", "cancelled"],
];
const periods: [string, Period][] = [["Todo el período", "all"], ["Este mes", "month"], ["Esta semana", "week"]];
export default function Appointments() {
  const router = useRouter();
  const { appointments, loading, error, load } = useAppointmentStore();
  const {width}=useWindowDimensions();
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<AppointmentStatus | "all" | "overdue">("all");
  const [specialty, setSpecialty] = useState("Todas");
  const [period, setPeriod] = useState<Period>("all");
  const [descending, setDescending] = useState(false);
  const clock=useClock();
  const now = clock.getTime();
  const result = useMemo(() => filterAppointments(appointments, { query, status, specialty, period, descending }, new Date(now)), [appointments, query, status, specialty, period, descending, now]);
  const selected=result.find(item=>item.id===selectedId)??result[0];
  const clear = () => { setQuery(""); setStatus("all"); setSpecialty("Todas"); setPeriod("all"); setDescending(false); };
  const active = !!query || status !== "all" || specialty !== "Todas" || period !== "all" || descending;
  return <AppShell title="Mis citas" subtitle="Busca, filtra y organiza tus controles" action={<PrimaryButton label="Nueva cita" disabled={loading || !!error} icon={<Plus size={16} color="white" />} onPress={() => router.push("/appointments/new")} />}>
    <View className="gap-4">
      <View className="flex-row items-center gap-2 rounded-xl border border-[#E8EEED] bg-white px-3">
        <Search size={18} color="#8A9A97" />
        <TextInput accessibilityLabel="Buscar citas" value={query} onChangeText={setQuery} placeholder="Profesional, especialidad, lugar o notas" placeholderTextColor="#9AA8A5" className="h-12 flex-1 text-sm text-[#173431]" />
      </View>
      <View className="flex-row flex-wrap gap-2">{filters.map(([label, value]) => <Pressable accessibilityRole="button" accessibilityState={{ selected: status === value }} key={value} onPress={() => setStatus(value)} className={`rounded-full px-4 py-3 ${status === value ? "bg-[#0F766E]" : "border border-[#E3EAE8] bg-white"}`}><Text className={`text-xs font-bold ${status === value ? "text-white" : "text-[#667975]"}`}>{label}</Text></Pressable>)}</View>
      <View className="flex-row flex-wrap gap-2">{["Todas", ...SPECIALTIES].map(value => <Pressable accessibilityRole="button" accessibilityState={{ selected: specialty === value }} key={value} onPress={() => setSpecialty(value)} className={`rounded-lg px-3 py-3 ${specialty === value ? "bg-[#E5F5F2]" : "bg-white"}`}><Text className="text-xs text-[#29413D]">{value}</Text></Pressable>)}</View>
      <View className="flex-row flex-wrap gap-2">{periods.map(([label, value]) => <Pressable accessibilityRole="button" accessibilityState={{ selected: period === value }} key={value} onPress={() => setPeriod(value)} className={`rounded-lg px-3 py-3 ${period === value ? "bg-[#E5F5F2]" : "bg-white"}`}><Text className="text-xs text-[#29413D]">{label}</Text></Pressable>)}<PrimaryButton label={descending ? "Más recientes primero" : "Más antiguas primero"} onPress={() => setDescending(!descending)} /></View>
      {active && <PrimaryButton label="Limpiar filtros" onPress={clear} />}
      {loading ? <Card><Text>Cargando citas…</Text></Card> : error ? <Card><Text accessibilityRole="alert">{error}</Text><PrimaryButton label="Reintentar" onPress={() => void load()} /></Card> : <>
        <Text accessibilityLiveRegion="polite" className="text-sm text-[#667975]">{result.length} de {appointments.length} citas</Text>
        {result.length ? <View className={width>=1100?"flex-row gap-5":""}><View className="flex-1">{result.map(item => <AppointmentCard key={item.id} item={item} onPress={() => width>=1100?setSelectedId(item.id):router.push({ pathname: "/appointments/[id]", params: { id: item.id } })} />)}</View>{width>=1100&&selected&&<View className="w-[340px]"><Card><Text className="text-lg font-bold text-[#173431]">{selected.doctorName}</Text><Text className="mt-2 text-sm text-[#667975]">{selected.specialty} · {selected.appointmentType}</Text><Text className="mt-4 text-base text-[#173431]">{format(new Date(selected.date),"dd/MM/yyyy HH:mm")}</Text><Text className="mt-2 text-sm text-[#667975]">{selected.location}</Text><Text className="my-4 text-sm text-[#667975]">{selected.notes||"Sin notas adicionales."}</Text><PrimaryButton label="Abrir detalles y acciones" onPress={()=>router.push({pathname:"/appointments/[id]",params:{id:selected.id}})}/></Card></View>}</View> : <EmptyState title={appointments.length ? "No encontramos coincidencias" : "Aún no tienes citas"} body={appointments.length ? "Prueba con otra búsqueda o limpia los filtros." : "Registra tu primera cita para organizar tus controles."} action={appointments.length ? <PrimaryButton label="Limpiar filtros" onPress={clear} /> : <PrimaryButton label="Crear cita" onPress={() => router.push("/appointments/new")} />} />}
      </>}
    </View>
  </AppShell>;
}
