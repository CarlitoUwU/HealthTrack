//fuente:chatgpt
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { format } from "date-fns";
import { es } from "date-fns/locale";
export const localDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
export function CalendarPicker({ value, onChange, disabled }: { value: string; onChange: (value: string) => void; disabled?: boolean }) {
  const [month, setMonth] = useState(() => { const parsed = new Date(`${value}T12:00:00`); const d = Number.isFinite(parsed.getTime()) ? parsed : new Date(); return new Date(d.getFullYear(),d.getMonth(),1); });
  const offset = (month.getDay()+6)%7;
  const days = new Date(month.getFullYear(), month.getMonth()+1, 0).getDate();
  const today = localDate(new Date());
  return <View className="my-3 rounded-xl border border-[#DCE6E3] p-3">
    <View className="mb-3 flex-row items-center justify-between"><Pressable disabled={disabled} accessibilityRole="button" accessibilityLabel="Mes anterior" onPress={() => setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))} className="p-3"><Text>‹</Text></Pressable><Text className="font-bold text-[#173431]">{format(month,"MMMM yyyy",{locale:es})}</Text><Pressable disabled={disabled} accessibilityRole="button" accessibilityLabel="Mes siguiente" onPress={() => setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))} className="p-3"><Text>›</Text></Pressable></View>
    <View className="flex-row">{["L","M","X","J","V","S","D"].map(day => <Text key={day} style={{width:"14.2857%",textAlign:"center"}} className="pb-2 text-xs text-[#667975]">{day}</Text>)}</View>
    <View className="flex-row flex-wrap">{Array.from({length:offset+days},(_,i) => {
      const day=i-offset+1;
      if(day<1) return <View key={i} style={{width:"14.2857%",height:44}} />;
      const date=localDate(new Date(month.getFullYear(),month.getMonth(),day));
      return <Pressable key={i} disabled={disabled} accessibilityRole="button" accessibilityLabel={date} accessibilityState={{selected:date===value}} onPress={() => onChange(date)} style={{width:"14.2857%",height:44,alignItems:"center",justifyContent:"center",borderRadius:10,backgroundColor:date===value?"#0F766E":date===today?"#E5F5F2":"transparent"}}><Text style={{color:date===value?"white":"#173431"}}>{day}</Text></Pressable>;
    })}</View>
  </View>;
}
