//fuente:chatgpt
import type { ReactNode } from "react";
import { Link, usePathname, type Href } from "expo-router";
import { useWindowDimensions, View, Text, Pressable, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Activity, CalendarDays, Clock3, Database, LayoutDashboard, Plus } from "lucide-react-native";
const links=[{href:"/",label:"Resumen",Icon:LayoutDashboard},{href:"/appointments",label:"Mis citas",Icon:CalendarDays},{href:"/history",label:"Historial",Icon:Clock3},{href:"/data",label:"Datos",Icon:Database}] as const;
export function AppShell({title,subtitle,children,action}:{title:string;subtitle?:string;children:ReactNode;action?:ReactNode}) {
  const {width}=useWindowDimensions();const desktop=width>=900;const pathname=usePathname();const insets=useSafeAreaInsets();
  const navigation=links.map(({href,label,Icon})=>{
    const active=pathname===href||(href!=="/"&&pathname.startsWith(href));
    return <Link key={href} href={href as Href} asChild><Pressable accessibilityRole="link" accessibilityLabel={label} accessibilityState={{selected:active}} className={desktop?`mb-2 flex-row items-center gap-3 rounded-xl px-3 py-4 ${active?"bg-[#E8F5F2]":""}`:"min-h-12 flex-1 items-center justify-center gap-1"}><Icon size={20} color={active?"#0F766E":"#667975"}/><Text className={`${desktop?"text-sm":"text-[10px]"} font-semibold ${active?"text-[#0F766E]":"text-[#667975]"}`}>{label}</Text></Pressable></Link>;
  });
  return <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":undefined}><View className="flex-1 bg-[#F5F8FA]" style={{paddingTop:insets.top}}>
    {desktop && <View className="absolute bottom-0 left-0 top-0 z-10 w-[248px] border-r border-[#E5ECEF] bg-white px-5 py-8"><Link href="/" asChild><Pressable className="mb-8 flex-row items-center gap-3"><Activity color="#0F766E" size={28}/><View><Text className="text-lg font-bold text-[#102A2A]">HealthTrack</Text><Text className="text-xs text-[#667975]">Tu salud, en orden</Text></View></Pressable></Link>{navigation}<View className="mt-auto rounded-xl bg-[#F5F8FA] p-4"><Text className="text-sm text-[#667975]">Agenda local · Datos ficticios de demostración</Text></View></View>}
    <View className={`flex-1 ${desktop?"ml-[248px]":""}`}><View className={`flex-1 ${desktop?"mx-auto w-full max-w-[1280px] px-10":"px-4"}`}>
      <View className={`${width<550?"gap-4":"flex-row items-center justify-between gap-4"} pb-5 pt-5`}><View className="flex-shrink"><Text className="text-[11px] font-bold uppercase tracking-[2px] text-[#507570]">HEALTHTRACK</Text><Text className="mt-1 text-2xl font-bold text-[#102A2A]">{title}</Text>{subtitle && <Text className="mt-1 text-sm text-[#667975]">{subtitle}</Text>}</View>{action}</View>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{paddingBottom:32+insets.bottom}} showsVerticalScrollIndicator={false}>{children}</ScrollView>
    </View>{!desktop && <View style={{paddingBottom:Math.max(insets.bottom,8)}} className="flex-row items-center border-t border-[#E6ECEB] bg-white px-2 pt-2">{navigation}<Link href="/appointments/new" asChild><Pressable accessibilityRole="link" accessibilityLabel="Nueva cita" className="mx-1 h-12 w-12 items-center justify-center rounded-2xl bg-[#0F766E]"><Plus size={22} color="white"/></Pressable></Link></View>}</View>
  </View></KeyboardAvoidingView>;
}
