//fuente:
import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react-native";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { AppShell } from "@/components/AppShell";
import { Card, AppointmentCard, PrimaryButton, EmptyState } from "@/components/ui";
import { DataBoundary } from "@/components/DataBoundary";
import { useAppointmentStore } from "@/features/appointments/appointment.store";
import { appointmentsOnDay, dateKey, monthGrid } from "@/features/appointments/appointment.insights";
import { useClock } from "@/hooks/useClock";
export default function Agenda(){
  const router=useRouter();const now=useClock();const {width}=useWindowDimensions();const {appointments}=useAppointmentStore();
  const [month,setMonth]=useState(()=>new Date(now.getFullYear(),now.getMonth(),1));const [selected,setSelected]=useState(()=>dateKey(now));const [pendingOnly,setPendingOnly]=useState(false);
  const visible=useMemo(()=>pendingOnly?appointments.filter(item=>item.status==="pending"):appointments,[appointments,pendingOnly]);
  const counts=useMemo(()=>{const map=new Map<string,number>();for(const item of visible){const key=dateKey(new Date(item.date));map.set(key,(map.get(key)??0)+1);}return map;},[visible]);
  const records=appointmentsOnDay(visible,selected);const days=monthGrid(month);
  const navigate=(offset:number)=>setMonth(new Date(month.getFullYear(),month.getMonth()+offset,1));
  const newAppointment=()=>router.push({pathname:"/appointments/new",params:{date:selected}});
  return <AppShell title="Tu agenda visual" subtitle="Un vistazo al mes. Un plan para cada día." action={<PrimaryButton label="Nueva cita" icon={<Plus size={16} color="white"/>} onPress={newAppointment}/>}><DataBoundary><View className={width>=1100?"flex-row items-start gap-5":"gap-5"}>
    <View style={width>=1100?{flex:1.15}:{}}><Card><View className="mb-4 flex-row items-center justify-between"><View><Text className="text-xl font-bold capitalize text-[#173431]">{format(month,"MMMM yyyy",{locale:es})}</Text><Text className="mt-1 text-xs text-[#667975]">{visible.filter(item=>{const d=new Date(item.date);return d.getMonth()===month.getMonth()&&d.getFullYear()===month.getFullYear();}).length} citas este mes</Text></View><View className="flex-row"><Pressable accessibilityRole="button" accessibilityLabel="Mes anterior" onPress={()=>navigate(-1)} className="p-3"><ChevronLeft size={20} color="#0F766E"/></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Mes siguiente" onPress={()=>navigate(1)} className="p-3"><ChevronRight size={20} color="#0F766E"/></Pressable></View></View>
    <View className="mb-4 flex-row flex-wrap gap-2"><PrimaryButton label="Hoy" onPress={()=>{setMonth(new Date(now.getFullYear(),now.getMonth(),1));setSelected(dateKey(now));}}/><Pressable accessibilityRole="checkbox" accessibilityState={{checked:pendingOnly}} onPress={()=>setPendingOnly(!pendingOnly)} className="justify-center rounded-xl bg-[#E5F5F2] px-4 py-3"><Text className="text-sm text-[#0F766E]">{pendingOnly?"✓ Solo pendientes":"Mostrar solo pendientes"}</Text></Pressable></View>
    <View className="flex-row">{["L","M","X","J","V","S","D"].map(label=><Text key={label} style={{width:"14.2857%",textAlign:"center"}} className="pb-3 text-xs font-bold text-[#667975]">{label}</Text>)}</View>
    <View className="flex-row flex-wrap">{days.map(day=>{const key=dateKey(day);const active=key===selected;const today=key===dateKey(now);const count=counts.get(key)??0;return <Pressable key={key} accessibilityRole="button" accessibilityState={{selected:active}} accessibilityLabel={`${key}, ${count} citas`} onPress={()=>{setSelected(key);if(day.getMonth()!==month.getMonth())setMonth(new Date(day.getFullYear(),day.getMonth(),1));}} style={{width:"14.2857%",minHeight:width<450?58:76,padding:4}}><View style={{flex:1,borderRadius:12,alignItems:"center",justifyContent:"center",gap:5,backgroundColor:active?"#0F766E":today?"#E5F5F2":"#F7FAF9",opacity:day.getMonth()===month.getMonth()?1:0.45}}><Text style={{fontSize:16,fontWeight:active||today?"700":"400",color:active?"white":"#173431"}}>{day.getDate()}</Text>{count>0?<View style={{height:6,width:Math.min(count,4)*6,borderRadius:4,backgroundColor:active?"#B6E4D8":"#0F766E"}}/>:<View style={{height:6}}/>}</View></Pressable>;})}</View><Text className="mt-4 text-xs text-[#667975]">Las marcas señalan días con citas. Selecciona un día para ver su agenda.</Text></Card></View>
    <View style={width>=1100?{flex:1}:{}}><View className="mb-4"><Text className="text-xl font-bold text-[#173431]">{format(new Date(`${selected}T12:00:00`),"EEEE d 'de' MMMM",{locale:es})}</Text><Text className="mt-1 text-sm text-[#667975]">{records.length} citas · Horario local del dispositivo</Text></View>{records.length?records.map(item=><AppointmentCard key={item.id} item={item} onPress={()=>router.push({pathname:"/appointments/[id]",params:{id:item.id}})}/>):<EmptyState title="Un día sin citas" body={pendingOnly?"No hay citas pendientes para esta fecha.":"Puedes reservar este espacio para tu próximo control."} action={<PrimaryButton label="Agendar este día" onPress={newAppointment}/>}/>}</View>
  </View></DataBoundary></AppShell>;
}
