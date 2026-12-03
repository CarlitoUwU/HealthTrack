//fuente:chatgpt
import { useState } from "react";
import { Alert, Platform, Share, Text, TextInput, View } from "react-native";
import { AppShell } from "@/components/AppShell";
import { Card, PrimaryButton } from "@/components/ui";
import { appointmentStorage } from "@/services/storage/storage";
import { useAppointmentStore } from "@/features/appointments/appointment.store";
import { parseAppointments } from "@/features/appointments/appointment.rules";
function confirmReplace(count:number) {
  const message=`Se reemplazará la agenda de este dispositivo por ${count} citas. Exporta antes una copia de la agenda actual. ¿Continuar?`;
  return Platform.OS==="web"?Promise.resolve(window.confirm(message)):new Promise<boolean>(resolve=>Alert.alert("Restaurar copia",message,[{text:"Volver",style:"cancel",onPress:()=>resolve(false)},{text:"Restaurar",style:"destructive",onPress:()=>resolve(true)}],{cancelable:true,onDismiss:()=>resolve(false)}));
}
export default function DataScreen() {
  const {appointments,loading,error,restore,addDemo,load}=useAppointmentStore();
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [raw,setRaw]=useState("");
  const [failed,setFailed]=useState(false);
  const run=async(task:()=>Promise<string>)=>{if(busy)return;setBusy(true);setMessage("");setFailed(false);try{setMessage(await task());}catch(cause){setFailed(true);setMessage(cause instanceof Error?cause.message:"No se pudo completar la operación.");}finally{setBusy(false);}};
  const exportData=()=>run(async()=>{
    const json=JSON.stringify(appointments,null,2);
    if(Platform.OS==="web") {
      const url=URL.createObjectURL(new Blob([json],{type:"application/json"}));
      const anchor=document.createElement("a");anchor.href=url;anchor.download=`healthtrack-${new Date().toISOString().slice(0,10)}.json`;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      return "Copia preparada para descargar. Comprueba el archivo en tus descargas.";
    }
    const result=await Share.share({title:"Copia de HealthTrack",message:json});
    return result.action===Share.dismissedAction?"Exportación cancelada.":"Copia enviada al menú de compartir. Guárdala en el destino que elijas.";
  });
  const restoreData=()=>run(async()=>{const items=parseAppointments(raw);if(!await confirmReplace(items.length))return "Restauración cancelada.";await restore(JSON.stringify(items));setRaw("");return `Se restauraron ${items.length} citas.`;});
  return <AppShell title="Datos y respaldo" subtitle="Tu agenda se conserva de forma local"><View className="gap-4">
    <Card><Text className="text-lg font-bold text-[#173431]">Estado del almacenamiento</Text><Text className="my-3 text-sm text-[#667975]">{Platform.OS==="web"?"Navegador web":"Aplicación móvil"} · {appointments.length} citas cargadas. Los datos del celular y de la web son independientes.</Text><PrimaryButton disabled={busy} label={busy?"Comprobando…":"Probar guardado en este dispositivo"} onPress={()=>void run(async()=>{await appointmentStorage.check();return "Prueba correcta: se escribió, se leyó y se eliminó un dato temporal sin modificar tus citas.";})}/><Text className="mt-3 text-xs text-[#667975]">Para verificar la persistencia completa, crea una cita, cierra la app y vuelve a abrirla. En web utiliza la misma dirección y puerto.</Text>{error && <View className="mt-3 gap-2"><Text className="text-red-600">{error}</Text><PrimaryButton disabled={busy} label="Reintentar cargar agenda" onPress={()=>void load()}/></View>}</Card>
    {message!=="" && <Card><Text accessibilityRole={failed?"alert":undefined} accessibilityLiveRegion="polite" style={{color:failed?"#B42318":"#0F766E"}}>{message}</Text></Card>}
    <Card><Text className="text-lg font-bold text-[#173431]">Exportar copia</Text><Text className="my-3 text-sm text-[#667975]">Conserva una copia JSON para trasladar tu agenda o recuperarla. Usa datos ficticios para la demostración.</Text><PrimaryButton label="Exportar citas" disabled={busy||loading||!!error} onPress={()=>void exportData()}/></Card>
    <Card><Text className="text-lg font-bold text-[#173431]">Restaurar copia</Text><Text className="my-3 text-sm text-[#667975]">Pega el contenido JSON de una copia exportada. Se validará antes de reemplazar la agenda.</Text><TextInput accessibilityLabel="Contenido de la copia JSON" value={raw} onChangeText={setRaw} editable={!busy} multiline textAlignVertical="top" autoCapitalize="none" autoCorrect={false} placeholder="[ ... ]" className="mb-3 min-h-32 rounded-xl border border-[#DCE6E3] p-3 text-sm text-[#173431]"/><PrimaryButton label="Validar y restaurar" disabled={busy||loading||!raw.trim()} onPress={()=>void restoreData()}/></Card>
    {!appointments.length && !error && <Card><Text className="text-lg font-bold text-[#173431]">Datos de demostración</Text><Text className="my-3 text-sm text-[#667975]">La agenda empieza vacía. Puedes cargar ejemplos ficticios para probar los filtros y el resumen.</Text><PrimaryButton disabled={busy||loading} label="Cargar ejemplos" onPress={()=>void run(async()=>{await addDemo();return "Ejemplos cargados.";})}/></Card>}
  </View></AppShell>;
}
