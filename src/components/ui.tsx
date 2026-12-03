//fuente:
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { CalendarDays, MapPin, UserRound } from "lucide-react-native";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { Appointment, AppointmentStatus } from "@/features/appointments/appointment.types";

export function Card({children,className=""}:{children:ReactNode;className?:string}){const hasBackground=/\bbg-/.test(className);return <View className={`rounded-2xl border border-[#E8EEED] ${hasBackground?"":"bg-white"} p-5 ${className}`}>{children}</View>}
export function PrimaryButton({label,onPress,icon,disabled=false,variant="primary"}:{label:string;onPress:()=>void;icon?:ReactNode;disabled?:boolean;variant?:"primary"|"secondary"|"danger"}) {
  const background=variant==="primary"?"#0F766E":variant==="danger"?"#FFF0ED":"#E5F5F2";
  const color=variant==="primary"?"white":variant==="danger"?"#B42318":"#0F766E";
  return <Pressable disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} style={{opacity:disabled?0.5:1,backgroundColor:background}} onPress={onPress} className="min-h-11 flex-row items-center justify-center gap-2 rounded-xl px-4 py-3">{icon}<Text style={{color}} className="text-sm font-bold">{label}</Text></Pressable>;
}
export function StatusBadge({status}:{status:AppointmentStatus}){const map={pending:["Pendiente","#FFF4DE","#A76508"],completed:["Realizada","#E7F6ED","#168146"],cancelled:["Cancelada","#F1F3F4","#6C7775"]} as const;const [label,bg,color]=map[status];return <View style={{backgroundColor:bg}} className="self-start rounded-full px-3 py-1"><Text style={{color}} className="text-[11px] font-bold">{label}</Text></View>}
export function AppointmentCard({item,onPress}:{item:Appointment;onPress:()=>void}){return <Pressable accessibilityRole="button" accessibilityLabel={`${item.doctorName}, ${item.specialty}, ${format(new Date(item.date),"dd/MM/yyyy HH:mm")}`} onPress={onPress} className="mb-3 rounded-2xl border border-[#E8EEED] bg-white p-4 active:bg-[#F8FBFA]"><View className="flex-row justify-between"><View className="flex-1 pr-3"><Text className="text-base font-bold text-[#173431]">{item.doctorName}</Text><Text className="mt-1 text-sm text-[#667B77]">{item.specialty} · {item.appointmentType}</Text></View><StatusBadge status={item.status}/></View><View className="mt-4 flex-row flex-wrap gap-x-5 gap-y-2"><View className="flex-row items-center gap-1.5"><CalendarDays size={14} color="#0F766E"/><Text className="text-xs text-[#637571]">{format(new Date(item.date),"d MMM yyyy · HH:mm",{locale:es})}</Text></View><View className="flex-row items-center gap-1.5"><MapPin size={14} color="#0F766E"/><Text className="text-xs text-[#637571]">{item.location}</Text></View></View></Pressable>}
export function EmptyState({title,body,action}:{title:string;body:string;action?:ReactNode}){return <Card className="items-center py-10"><View className="mb-3 h-12 w-12 items-center justify-center rounded-full bg-[#E8F5F2]"><UserRound size={22} color="#0F766E"/></View><Text className="text-base font-bold text-[#173431]">{title}</Text><Text className="mt-1 max-w-[300px] text-center text-sm leading-5 text-[#71817E]">{body}</Text>{action&&<View className="mt-5">{action}</View>}</Card>}
