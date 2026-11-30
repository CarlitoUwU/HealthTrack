import type { ReactNode } from "react";
import { Link, usePathname, type Href } from "expo-router";
import { useWindowDimensions, View, Text, Pressable, ScrollView } from "react-native";
import { Activity, CalendarDays, Clock3, LayoutDashboard, Plus, Stethoscope } from "lucide-react-native";

const links = [
  { href: "/", label: "Resumen", Icon: LayoutDashboard },
  { href: "/appointments", label: "Mis citas", Icon: CalendarDays },
  { href: "/history", label: "Historial", Icon: Clock3 },
] as const;
export function AppShell({ title, subtitle, children, action }: { title: string; subtitle?: string; children: ReactNode; action?: ReactNode }) {
  const { width } = useWindowDimensions(); const desktop = width >= 900; const pathname = usePathname();
  return <View className="flex-1 bg-[#F5F8FA]">
    {desktop && <View className="absolute bottom-0 left-0 top-0 z-10 w-[248px] border-r border-[#E5ECEF] bg-white px-5 py-8">
      <Link href="/" asChild><Pressable accessibilityRole="link" accessibilityLabel="HealthTrack, ir al dashboard" className="mb-10 flex-row items-center gap-3 rounded-xl"><View className="h-11 w-11 items-center justify-center rounded-2xl bg-[#E5F5F2]"><Activity color="#0F766E" size={23}/></View><View><Text className="text-lg font-bold text-[#102A2A]">HealthTrack</Text><Text className="text-xs text-[#79908D]">Tu salud, en orden</Text></View></Pressable></Link>
      <Text className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-[#9AAEAB]">MENÚ PRINCIPAL</Text>
      {links.map(({href,label,Icon}) => { const active = pathname === href || (href !== "/" && pathname.startsWith(href)); return <Link key={href} href={href as Href} asChild><Pressable className={`mb-1 flex-row items-center gap-3 rounded-xl px-3 py-3 ${active ? "bg-[#E8F5F2]" : ""}`}><Icon size={18} color={active?"#0F766E":"#82938F"}/><Text className={`text-sm font-semibold ${active?"text-[#0F766E]":"text-[#667975]"}`}>{label}</Text></Pressable></Link>; })}
      <View className="mt-auto rounded-2xl bg-[#F5F8FA] p-4"><View className="mb-2 flex-row items-center gap-2"><Stethoscope size={16} color="#0F766E"/><Text className="text-xs font-bold text-[#173B38]">Un paso a la vez</Text></View><Text className="text-xs leading-5 text-[#778985]">Mantén tus controles preventivos al día.</Text></View>
    </View>}
    <View className={`flex-1 ${desktop ? "ml-[248px]" : ""}`}>
      <View className={`flex-1 ${desktop ? "mx-auto w-full max-w-[1280px] px-10" : "px-5"}`}>
        <View className="flex-row items-center justify-between pb-6 pt-7"><View><Text className="text-[11px] font-bold uppercase tracking-[2px] text-[#72918C]">HEALTHTRACK</Text><Text className="mt-1 text-2xl font-bold text-[#102A2A]">{title}</Text>{subtitle&&<Text className="mt-1 text-sm text-[#71817E]">{subtitle}</Text>}</View>{action}</View>
        <ScrollView className="flex-1" contentContainerStyle={{paddingBottom: desktop?32:104}} showsVerticalScrollIndicator={false}>{children}</ScrollView>
      </View>
      {!desktop&&<View className="absolute bottom-0 left-0 right-0 flex-row justify-around border-t border-[#E6ECEB] bg-white px-4 pb-5 pt-3">{links.map(({href,label,Icon})=>{const active=pathname===href||(href!=="/"&&pathname.startsWith(href));return <Link key={href} href={href as Href} asChild><Pressable className="items-center gap-1 px-3 py-1"><Icon size={20} color={active?"#0F766E":"#91A09D"}/><Text className={`text-[10px] font-semibold ${active?"text-[#0F766E]":"text-[#82908D]"}`}>{label}</Text></Pressable></Link>;})}<Link href="/appointments/new" asChild><Pressable className="-mt-5 h-12 w-12 items-center justify-center rounded-2xl bg-[#0F766E] shadow-lg"><Plus size={22} color="white"/></Pressable></Link></View>}
    </View>
  </View>;
}
