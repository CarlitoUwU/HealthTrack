export const SPECIALTIES = ["Medicina general", "Cardiología", "Odontología", "Pediatría", "Dermatología", "Oftalmología", "Psicología", "Traumatología", "Otra"] as const;
export const APPOINTMENT_TYPES = ["Consulta", "Control preventivo", "Examen", "Vacunación", "Seguimiento"] as const;
export type AppointmentStatus = "pending" | "completed" | "cancelled";
export type Appointment = {
  id: string; doctorName: string; specialty: string; appointmentType: string;
  date: string; location: string; notes?: string; status: AppointmentStatus;
  createdAt: string; updatedAt: string;
};
export type AppointmentInput = Omit<Appointment, "id" | "status" | "createdAt" | "updatedAt">;
