import { z } from "zod";
import { APPOINTMENT_TYPES, SPECIALTIES } from "./appointment.types";

export const appointmentSchema = z.object({
  doctorName: z.string().trim().min(2, "Escribe el nombre del profesional."),
  specialty: z.enum(SPECIALTIES, { error: "Selecciona una especialidad." }),
  appointmentType: z.enum(APPOINTMENT_TYPES, { error: "Selecciona el tipo de atención." }),
  date: z.string().min(1, "Selecciona una fecha.").regex(/^\d{4}-\d{2}-\d{2}$/, "Usa el formato AAAA-MM-DD."),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Usa el formato 24 h, por ejemplo 09:30."),
  location: z.string().trim().min(2, "Escribe el centro médico o ubicación."),
  notes: z.string().optional(),
}).refine((value) => new Date(`${value.date}T${value.time}:00`).getTime() > Date.now(), { path: ["date"], message: "La fecha y hora deben ser futuras." });
export type AppointmentFormValues = z.infer<typeof appointmentSchema>;
