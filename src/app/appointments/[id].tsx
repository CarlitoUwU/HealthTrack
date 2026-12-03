//fuente:chatgpt
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Platform, Text, View } from "react-native";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { AppShell } from "@/components/AppShell";
import { Card, PrimaryButton, StatusBadge } from "@/components/ui";
import { useAppointmentStore } from "@/features/appointments/appointment.store";
function ask(title: string, message: string) {
  return Platform.OS === "web" ? Promise.resolve(window.confirm(`${title}\n\n${message}`)) : new Promise<boolean>(resolve => Alert.alert(title, message, [
    { text: "Volver", style: "cancel", onPress: () => resolve(false) },
    { text: "Confirmar", style: "destructive", onPress: () => resolve(true) },
  ], { cancelable: true, onDismiss: () => resolve(false) }));
}
export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { appointments, loading, error, load, setStatus, remove } = useAppointmentStore();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const item = appointments.find(a => a.id === id);
  if (loading) return <AppShell title="Detalle de cita"><Card><Text>Cargando cita…</Text></Card></AppShell>;
  if (!item) return <AppShell title="Detalle de cita"><Card><Text>{error || "No encontramos esta cita."}</Text>{error && <PrimaryButton label="Reintentar" onPress={() => void load()} />}<PrimaryButton label="Volver a las citas" onPress={() => router.replace("/appointments")} /></Card></AppShell>;
  const act = async (action: "completed" | "cancelled" | "delete") => {
    if (busy) return;
    setBusy(true);
    setActionError(null);
    try {
      const title = action === "delete" ? "Eliminar cita" : action === "completed" ? "Marcar realizada" : "Cancelar cita";
      if (!await ask(title, action === "delete" ? "Esta acción no se puede deshacer. ¿Eliminar la cita?" : "¿Confirmas este cambio de estado?")) return;
      if (action === "delete") { await remove(item.id); router.replace("/appointments"); }
      else await setStatus(item.id, action);
    } catch { setActionError("No se pudo guardar el cambio. Vuelve a intentarlo."); }
    finally { setBusy(false); }
  };
  return <AppShell title="Detalle de cita" subtitle="Información de tu atención"><Card>
    <View className="flex-row items-start justify-between"><View className="flex-1 pr-3"><Text className="text-xl font-bold text-[#173431]">{item.doctorName}</Text><Text className="mt-1 text-sm text-[#71817E]">{item.specialty} · {item.appointmentType}</Text></View><StatusBadge status={item.status} /></View>
    <View className="my-5 h-px bg-[#E8EEED]" />
    <Text className="mb-2 text-sm font-bold text-[#29413D]">Fecha y hora</Text><Text className="mb-4 text-sm text-[#667975]">{format(new Date(item.date), "EEEE d 'de' MMMM yyyy, HH:mm", { locale: es })}</Text>
    <Text className="mb-2 text-sm font-bold text-[#29413D]">Ubicación</Text><Text selectable className="mb-4 text-sm text-[#667975]">{item.location}</Text>
    <Text className="mb-2 text-sm font-bold text-[#29413D]">Notas</Text><Text selectable className="text-sm text-[#667975]">{item.notes || "Sin notas adicionales."}</Text>
    {actionError && <Text accessibilityRole="alert" className="mt-4 text-sm text-red-600">{actionError}</Text>}
    <View className="mt-6 flex-row flex-wrap gap-3">
      <PrimaryButton disabled={busy} label={item.status === "pending" ? "Editar o reprogramar" : "Editar cita"} onPress={() => router.push({ pathname: "/appointments/edit/[id]", params: { id: item.id } })} />
      {item.status === "pending" && <><PrimaryButton disabled={busy} label="Marcar realizada" onPress={() => void act("completed")} /><PrimaryButton disabled={busy} label="Cancelar cita" onPress={() => void act("cancelled")} /></>}
      <PrimaryButton disabled={busy} label="Eliminar cita" onPress={() => void act("delete")} />
    </View>
  </Card></AppShell>;
}
