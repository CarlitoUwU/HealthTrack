//fuente:
import type { ReactNode } from "react";
import { Link, usePathname, type Href } from "expo-router";
import { useWindowDimensions, View, Text, Pressable, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Activity, CalendarDays, CalendarRange, Clock3, ClipboardList, Database, LayoutDashboard, MoreHorizontal, Plus, Users } from "lucide-react-native";
const links=[{href:"/",label:"Resumen",Icon:LayoutDashboard},{href:"/agenda",label:"Agenda",Icon:CalendarRange},{href:"/appointments",label:"Mis citas",Icon:CalendarDays},{href:"/follow-up",label:"Seguimiento",Icon:ClipboardList},{href:"/providers",label:"Profesionales",Icon:Users},{href:"/history",label:"Historial",Icon:Clock3},{href:"/data",label:"Datos y respaldo",Icon:Database}] as const;
const mobile=[...links.slice(0,3),{href:"/more",label:"Más",Icon:MoreHorizontal}];
export function AppShell({title,subtitle,children,action}:{title:string;subtitle?:string;children:ReactNode;action?:ReactNode}) {
  const {width}=useWindowDimensions();const desktop=width>=900;const pathname=usePathname();const insets=useSafeAreaInsets();
  const navigation=(desktop?links:mobile).map(({href,label,Icon})=>{
    const active=pathname===href||(href!=="/"&&pathname.startsWith(href))||(href==="/more"&&["/follow-up","/providers","/history","/data"].some(path=>pathname.startsWith(path)));
    return <Link key={href} href={href as Href} asChild><Pressable accessibilityRole="link" accessibilityLabel={label} accessibilityState={{selected:active}} className={desktop?`mb-1 flex-row items-center gap-3 rounded-xl px-3 py-3.5 ${active?"bg-[#E8F5F2]":""}`:"min-h-12 flex-1 items-center justify-center gap-1"}><Icon size={20} color={active?"#0F766E":"#667975"}/><Text className={`${desktop?"text-sm":"text-[10px]"} font-semibold ${active?"text-[#0F766E]":"text-[#667975]"}`}>{label}</Text></Pressable></Link>;
  });
  return <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":undefined}><View className="flex-1 bg-[#F3F7F8]" style={{paddingTop:insets.top}}>
    {desktop && <View className="absolute bottom-0 left-0 top-0 z-10 w-[248px] border-r border-[#E5ECEF] bg-white px-5 py-8"><Link href="/" asChild><Pressable className="mb-8 flex-row items-center gap-3"><View className="rounded-2xl bg-[#0F766E] p-2.5"><Activity color="white" size={26}/></View><View><Text className="text-lg font-bold text-[#102A2A]">HealthTrack</Text><Text className="text-xs text-[#667975]">Tu salud, en orden</Text></View></Pressable></Link><Text className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-[#72918C]">TU ESPACIO</Text>{navigation}<View className="mt-auto rounded-2xl bg-[#EAF5F2] p-4"><Text className="font-bold text-[#0F766E]">Un control a la vez</Text><Text className="mt-2 text-xs leading-5 text-[#507570]">Organiza tus citas, prepara tus preguntas y consulta tu historial.</Text></View></View>}
    <View className={`flex-1 ${desktop?"ml-[248px]":""}`}><View className={`flex-1 ${desktop?"mx-auto w-full max-w-[1440px] px-10":"px-4"}`}>
      <View className={`${width<550?"gap-4":"flex-row items-center justify-between gap-4"} pb-5 pt-6`}><View className="flex-shrink"><Text className="text-[10px] font-bold uppercase tracking-[3px] text-[#507570]">HEALTHTRACK / TU AGENDA PERSONAL</Text><Text className="mt-2 text-3xl font-bold text-[#102A2A]">{title}</Text>{subtitle && <Text className="mt-2 text-sm leading-5 text-[#667975]">{subtitle}</Text>}</View>{action}</View>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{paddingBottom:32+insets.bottom}} showsVerticalScrollIndicator={false}>{children}</ScrollView>
    </View>{!desktop && <View style={{paddingBottom:Math.max(insets.bottom,8)}} className="flex-row items-center border-t border-[#E6ECEB] bg-white px-2 pt-2">{navigation}<Link href="/appointments/new" asChild><Pressable accessibilityRole="link" accessibilityLabel="Nueva cita" className="mx-1 h-12 w-12 items-center justify-center rounded-2xl bg-[#0F766E]"><Plus size={22} color="white"/></Pressable></Link></View>}</View>
  </View></KeyboardAvoidingView>;
}
