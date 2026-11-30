import { addDays, setHours, setMinutes, subDays } from "date-fns";
import type { Appointment } from "./appointment.types";

const iso = (date: Date) => date.toISOString();
const future = (days: number, hour: number) => iso(setMinutes(setHours(addDays(new Date(), days), hour), 0));
const past = (days: number, hour: number) => iso(setMinutes(setHours(subDays(new Date(), days), hour), 0));
export function createDemoAppointments(): Appointment[] {
  const now = iso(new Date());
  return [
    { id: "demo-1", doctorName: "Dra. Valentina Ríos", specialty: "Medicina general", appointmentType: "Control preventivo", date: future(1, 9), location: "Clínica del Country", notes: "Llevar documento de identidad.", status: "pending", createdAt: now, updatedAt: now },
    { id: "demo-2", doctorName: "Dr. Mateo González", specialty: "Cardiología", appointmentType: "Consulta", date: future(3, 14), location: "Centro Médico Andino", status: "pending", createdAt: now, updatedAt: now },
    { id: "demo-3", doctorName: "Dra. Laura Méndez", specialty: "Odontología", appointmentType: "Seguimiento", date: future(7, 11), location: "OdontoSalud Chapinero", status: "pending", createdAt: now, updatedAt: now },
    { id: "demo-4", doctorName: "Dr. Andrés López", specialty: "Pediatría", appointmentType: "Consulta", date: past(8, 10), location: "Clínica Palermo", status: "completed", createdAt: now, updatedAt: now },
    { id: "demo-5", doctorName: "Dra. Paula Torres", specialty: "Dermatología", appointmentType: "Consulta", date: past(3, 15), location: "Centro Dermatológico Bogotá", status: "completed", createdAt: now, updatedAt: now },
    { id: "demo-6", doctorName: "Dr. Felipe Castro", specialty: "Oftalmología", appointmentType: "Examen", date: future(12, 8), location: "Instituto de Visión", status: "cancelled", createdAt: now, updatedAt: now },
    { id: "demo-7", doctorName: "Dra. Camila Ruiz", specialty: "Psicología", appointmentType: "Seguimiento", date: past(1, 9), location: "Consultorio 402", status: "pending", createdAt: now, updatedAt: now },
  ];
}
export const isOverdue = (item: Appointment) => item.status === "pending" && new Date(item.date).getTime() < Date.now();
export const upcoming = (items: Appointment[]) => items.filter((item) => item.status === "pending" && !isOverdue(item)).sort((a,b) => Date.parse(a.date)-Date.parse(b.date));
