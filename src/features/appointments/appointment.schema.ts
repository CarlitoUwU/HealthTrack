//fuente:chatgpt
import { z } from "zod";
import { isCalendarDate } from "./appointment.rules.ts";
import { APPOINTMENT_TYPES, SPECIALTIES } from "./appointment.types.ts";
export function createAppointmentSchema(originalDate?: string) {
  return z.object({
    doctorName: z.string().trim().min(2, "Escribe el nombre del profesional.").max(100, "Máximo 100 caracteres."),
    specialty: z.enum(SPECIALTIES, { error: "Selecciona una especialidad." }),
    appointmentType: z.enum(APPOINTMENT_TYPES, { error: "Selecciona el tipo de atención." }),
    date: z.string().refine(isCalendarDate, "Elige una fecha real en formato AAAA-MM-DD."),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Usa el formato 24 h, por ejemplo 09:30."),
    location: z.string().trim().min(2, "Escribe el centro médico o ubicación.").max(160, "Máximo 160 caracteres."),
    notes: z.string().trim().max(1000, "Máximo 1000 caracteres.").optional(),
  }).refine(value => {
    const timestamp = new Date(`${value.date}T${value.time}:00`).getTime();
    return timestamp > Date.now() || (!!originalDate && timestamp === new Date(originalDate).setSeconds(0,0));
  }, { path: ["date"], message: "La nueva fecha y hora deben ser futuras." });
}
export const appointmentSchema = createAppointmentSchema();
export type AppointmentFormValues = z.infer<typeof appointmentSchema>;
