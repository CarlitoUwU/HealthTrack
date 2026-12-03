//fuente:
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Platform, Pressable, Text, TextInput, View, useWindowDimensions } from "react-native";
import { isCalendarDate } from "@/features/appointments/appointment.rules";
import { Save } from "lucide-react-native";
import { AppShell } from "@/components/AppShell";
import { Card, PrimaryButton } from "@/components/ui";
import { CalendarPicker, localDate } from "@/components/CalendarPicker";
import { createAppointmentSchema, type AppointmentFormValues } from "@/features/appointments/appointment.schema";
import { APPOINTMENT_TYPES, SPECIALTIES } from "@/features/appointments/appointment.types";
import { useAppointmentStore } from "@/features/appointments/appointment.store";

function Field({label,value,onChange,placeholder,error,multiline=false,disabled=false,maxLength=160}:{label:string;value:string;onChange:(v:string)=>void;placeholder:string;error?:string;multiline?:boolean;disabled?:boolean;maxLength?:number}) {
  return <View className="mb-4 flex-1"><Text className="mb-2 text-sm font-semibold text-[#29413D]">{label}</Text><TextInput accessibilityLabel={label} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#83948F" multiline={multiline} editable={!disabled} maxLength={maxLength} textAlignVertical={multiline?"top":"center"} className={`min-h-12 rounded-xl border bg-white px-3 py-3 text-base text-[#173431] ${error?"border-red-400":"border-[#DCE6E3]"} ${multiline?"min-h-24":""}`} />{error && <Text accessibilityRole="alert" className="mt-1 text-xs text-red-600">{error}</Text>}{multiline && <Text className="mt-1 text-xs text-[#667975]">{value.length}/{maxLength}</Text>}</View>;
}
function Choice({label,value,options,onChange,error,disabled}:{label:string;value:string;options:readonly string[];onChange:(v:string)=>void;error?:string;disabled:boolean}) {
  return <View className="mb-4 flex-1"><Text className="mb-2 text-sm font-semibold text-[#29413D]">{label}</Text><View className="flex-row flex-wrap gap-2">{options.map(option => <Pressable disabled={disabled} accessibilityRole="button" accessibilityState={{selected:option===value,disabled}} key={option} onPress={() => onChange(option)} className={`min-h-11 rounded-lg border px-3 py-3 ${option===value?"border-[#0F766E] bg-[#E5F5F2]":"border-[#DCE6E3] bg-white"}`}><Text className="text-sm text-[#29413D]">{option}</Text></Pressable>)}</View>{error && <Text accessibilityRole="alert" className="mt-1 text-xs text-red-600">{error}</Text>}</View>;
}
export default function AppointmentForm() {
  const router=useRouter();
  const {id,date:requestedDate,from}=useLocalSearchParams<{id?:string;date?:string;from?:string}>();
  const {width}=useWindowDimensions();
  const {appointments,loading,error,load,create,update}=useAppointmentStore();
  const existing=appointments.find(a=>a.id===id);
  const [saving,setSaving]=useState(false);
  const [saveError,setSaveError]=useState<string|null>(null);
  const [calendar,setCalendar]=useState(false);
  const locked=useRef(false);
  const initialized=useRef<string|null>(null);
  const schema=useMemo(()=>createAppointmentSchema(existing?.date),[existing?.date]);
  const {control,handleSubmit,reset,formState:{errors,isDirty}}=useForm<AppointmentFormValues>({resolver:zodResolver(schema),defaultValues:{doctorName:"",specialty:"Medicina general",appointmentType:"Consulta",date:"",time:"09:00",location:"",notes:""}});
  useEffect(()=>{if(existing && initialized.current!==existing.id){initialized.current=existing.id;const d=new Date(existing.date);reset({doctorName:existing.doctorName,specialty:existing.specialty as AppointmentFormValues["specialty"],appointmentType:existing.appointmentType as AppointmentFormValues["appointmentType"],location:existing.location,notes:existing.notes??"",date:localDate(d),time:`${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`});}},[existing,reset]);
  useEffect(()=>{if(id||initialized.current||loading)return;const source=appointments.find(item=>item.id===from);if(source||requestedDate){initialized.current="new-prefilled";reset({doctorName:source?.doctorName??"",specialty:(source?.specialty??"Medicina general") as AppointmentFormValues["specialty"],appointmentType:(source?.appointmentType??"Consulta") as AppointmentFormValues["appointmentType"],location:source?.location??"",notes:"",date:requestedDate&&isCalendarDate(requestedDate)?requestedDate:"",time:"09:00"});}},[id,from,requestedDate,appointments,loading,reset]);
  const submit=handleSubmit(async values=>{
    if(locked.current) return;
    locked.current=true;setSaving(true);setSaveError(null);
    try {
      const {time,...data}=values;
      const input={...data,date:new Date(`${values.date}T${time}:00`).toISOString()};
      const appointmentId=id?(await update(id,input),id):await create(input);
      router.replace({pathname:"/appointments/[id]",params:{id:appointmentId}});
    } catch(cause) {setSaveError(cause instanceof Error?cause.message:"No se pudo guardar la cita. Revisa Datos y respaldo.");}
    finally{locked.current=false;setSaving(false);}
  },()=>setSaveError("Revisa los campos marcados antes de guardar."));
  if(loading) return <AppShell title="Cargando agenda"><Card><Text>Recuperando tus citas…</Text></Card></AppShell>;
  if(error && !appointments.length) return <AppShell title="No se pudo abrir la agenda"><Card><Text>{error}</Text><PrimaryButton label="Reintentar" onPress={()=>void load()}/><PrimaryButton label="Revisar almacenamiento" onPress={()=>router.push("/data")}/></Card></AppShell>;
  if(id && !existing) return <AppShell title="Cita no encontrada"><Card><Text>La cita ya no está disponible.</Text><PrimaryButton label="Volver a mis citas" onPress={()=>router.replace("/appointments")}/></Card></AppShell>;
  const goBack=()=>{const leave=()=>router.replace("/appointments");if(!isDirty){leave();return;}if(Platform.OS==="web"){if(window.confirm("Tienes cambios sin guardar. ¿Salir del formulario?"))leave();}else Alert.alert("Cambios sin guardar","¿Salir sin guardar la cita?",[{text:"Seguir editando",style:"cancel"},{text:"Salir",style:"destructive",onPress:leave}]);};
  const row=width>=700?"flex-row gap-4":"flex-col";
  return <AppShell title={id?"Editar o reprogramar":"Nueva cita"} subtitle="Los cambios se guardan en este dispositivo"><Card>
    <View className={row}><Controller control={control} name="doctorName" render={({field})=><Field label="Profesional" value={field.value} onChange={field.onChange} placeholder="Ej. Dra. Valentina Ríos" maxLength={100} disabled={saving} error={errors.doctorName?.message}/>}/><Controller control={control} name="location" render={({field})=><Field label="Centro médico o ubicación" value={field.value} onChange={field.onChange} placeholder="Ej. Centro de salud" disabled={saving} error={errors.location?.message}/>} /></View>
    <View className={row}><Controller control={control} name="specialty" render={({field})=><Choice label="Especialidad" value={field.value} options={SPECIALTIES} onChange={field.onChange} disabled={saving} error={errors.specialty?.message}/>}/><Controller control={control} name="appointmentType" render={({field})=><Choice label="Tipo de atención" value={field.value} options={APPOINTMENT_TYPES} onChange={field.onChange} disabled={saving} error={errors.appointmentType?.message}/>} /></View>
    <Controller control={control} name="date" render={({field})=><View><Field label="Fecha (AAAA-MM-DD)" value={field.value} onChange={field.onChange} placeholder="2026-12-15" maxLength={10} disabled={saving} error={errors.date?.message}/><View className="flex-row flex-wrap gap-2"><PrimaryButton disabled={saving} label={calendar?"Cerrar calendario":"Elegir en calendario"} onPress={()=>setCalendar(!calendar)}/><PrimaryButton disabled={saving} label="Mañana" onPress={()=>{const d=new Date();d.setDate(d.getDate()+1);field.onChange(localDate(d));}}/></View>{calendar && <CalendarPicker value={field.value} disabled={saving} onChange={value=>{field.onChange(value);setCalendar(false);}}/>}</View>}/>
    <View className="mt-4"><Controller control={control} name="time" render={({field})=><Field label="Hora (24 h)" value={field.value} onChange={field.onChange} placeholder="09:30" maxLength={5} disabled={saving} error={errors.time?.message}/>} /></View>
    <Controller control={control} name="notes" render={({field})=><Field label="Notas (opcional)" value={field.value??""} onChange={field.onChange} placeholder="Qué necesitas llevar o recordar" multiline maxLength={1000} disabled={saving}/>} />
    {errors.notes && <Text className="mb-3 text-red-600">{errors.notes.message}</Text>}
    {saveError && <Text accessibilityRole="alert" className="mb-4 text-red-600">{saveError}</Text>}
    <View className="flex-row flex-wrap gap-3"><PrimaryButton label={saving?"Guardando…":"Guardar cita"} disabled={saving} icon={<Save size={16} color="white"/>} onPress={()=>void submit()}/><PrimaryButton label="Volver" disabled={saving} onPress={goBack}/></View>
    {isDirty && <Text className="mt-3 text-xs text-[#667975]">Tienes cambios sin guardar.</Text>}
  </Card></AppShell>;
}
