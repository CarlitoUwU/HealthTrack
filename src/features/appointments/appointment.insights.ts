//fuente:
import type { Appointment } from "./appointment.types";

export const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
export function monthGrid(month: Date): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1, 12);
  first.setDate(first.getDate() - (first.getDay()+6)%7);
  return Array.from({length:42}, (_, index) => new Date(first.getFullYear(),first.getMonth(),first.getDate()+index,12));
}
export function appointmentsOnDay(items: Appointment[], day: string) {
  return items.filter(item => dateKey(new Date(item.date)) === day).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
}
export function followUpGroups(items: Appointment[], now = new Date()) {
  const pending=items.filter(item=>item.status==="pending").sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
  const end=new Date(now.getFullYear(),now.getMonth(),now.getDate()+7);
  return {
    overdue:pending.filter(item=>Date.parse(item.date)<now.getTime()),
    today:pending.filter(item=>Date.parse(item.date)>=now.getTime()&&dateKey(new Date(item.date))===dateKey(now)),
    week:pending.filter(item=>Date.parse(item.date)>=now.getTime()&&Date.parse(item.date)<end.getTime()),
  };
}
const normalized = (value:string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");
export function providerDirectory(items: Appointment[], query="", now=new Date()) {
  const groups=new Map<string,{key:string;name:string;specialty:string;items:Appointment[]}>();
  for(const item of items) {
    const key=`${normalized(item.doctorName)}|${normalized(item.specialty)}`;
    const group=groups.get(key)??{key,name:item.doctorName,specialty:item.specialty,items:[]};
    group.items.push(item);groups.set(key,group);
  }
  const words=normalized(query).split(" ").filter(Boolean);
  return [...groups.values()].map(group=>({
    ...group,
    items:group.items.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)),
    locations:[...new Set(group.items.map(item=>item.location))],
    completed:group.items.filter(item=>item.status==="completed").length,
    next:group.items.filter(item=>item.status==="pending"&&Date.parse(item.date)>=now.getTime()).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))[0],
  })).filter(group=>words.every(word=>normalized(`${group.name} ${group.specialty} ${group.locations.join(" ")}`).includes(word)))
    .sort((a,b)=>a.name.localeCompare(b.name,"es"));
}

export const PREPARATION_ITEMS = [
  {id:"documents",label:"Documento de identidad listo"},
  {id:"records",label:"Documentos o resultados que deseas llevar"},
  {id:"questions",label:"Preguntas para el profesional anotadas"},
  {id:"route",label:"Ubicación y traslado revisados"},
] as const;
export type PreparationId = typeof PREPARATION_ITEMS[number]["id"];
export function togglePreparation(item: Appointment, key: PreparationId): Appointment {
  if(!PREPARATION_ITEMS.some(option=>option.id===key)) throw new Error("Elemento de preparación inválido.");
  return {...item,preparation:{...item.preparation,[key]:!item.preparation?.[key]},updatedAt:new Date().toISOString()};
}
export function shareText(item: Appointment) {
  const date=new Date(item.date);
  return `Cita · HealthTrack\n${item.doctorName}\n${item.specialty} · ${item.appointmentType}\n${date.toLocaleDateString("es-PE")} a las ${String(date.getHours()).padStart(2,"0")}:${String(date.getMinutes()).padStart(2,"0")}\n${item.location}`;
}
