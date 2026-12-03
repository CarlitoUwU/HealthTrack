//fuente:
import type { Appointment, AppointmentStatus } from "./appointment.types";

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1900 || year > 9999 || month < 1 || month > 12 || day < 1) return false;
  return day <= new Date(year, month, 0).getDate();
}

export function parseAppointments(raw: string): Appointment[] {
  const items: unknown = JSON.parse(raw);
  if (!Array.isArray(items)) throw new Error("Las citas deben ser una lista.");
  const ids = new Set<string>();
  for (const item of items) {
    if (!item || typeof item !== "object") throw new Error("Cita inválida.");
    for (const field of ["id", "doctorName", "specialty", "appointmentType", "location"]) {
      if (typeof item[field] !== "string" || !item[field].trim()) throw new Error("Campo inválido.");
    }
    for (const field of ["date", "createdAt", "updatedAt"]) {
      if (typeof item[field] !== "string" || !Number.isFinite(Date.parse(item[field]))) throw new Error("Fecha inválida.");
    }
    if (!["pending", "completed", "cancelled"].includes(item.status)) throw new Error("Estado inválido.");
    if (item.notes !== undefined && typeof item.notes !== "string") throw new Error("Notas inválidas.");
    if (item.preparation !== undefined && (
      !item.preparation || typeof item.preparation !== "object" || Array.isArray(item.preparation) ||
      Object.entries(item.preparation).some(([key,value])=>!["documents","records","questions","route"].includes(key)||typeof value!=="boolean")
    )) throw new Error("Preparación inválida.");
    if (ids.has(item.id)) throw new Error("Identificador duplicado.");
    ids.add(item.id);
  }
  return items as Appointment[];
}

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export type Period = "all" | "month" | "week";
export function inPeriod(date: string, period: Period, now = new Date()): boolean {
  if (period === "all") return true;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let end: Date;
  if (period === "month") {
    start.setDate(1);
    end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
  } else {
    start.setDate(start.getDate() - (start.getDay() + 6) % 7);
    end = new Date(start);
    end.setDate(end.getDate() + 7);
  }
  const timestamp = Date.parse(date);
  return timestamp >= start.getTime() && timestamp < end.getTime();
}

export function filterAppointments(items: Appointment[], options: {
  query?: string; status?: AppointmentStatus | "all" | "overdue";
  specialty?: string; period?: Period; descending?: boolean;
}, now = new Date()): Appointment[] {
  const words = normalize(options.query ?? "").split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    const text = normalize(`${item.doctorName} ${item.specialty} ${item.location} ${item.appointmentType} ${item.notes ?? ""}`);
    return words.every((word) => text.includes(word))
      && (!options.specialty || options.specialty === "Todas" || item.specialty === options.specialty)
      && (!options.status || options.status === "all" || (options.status === "overdue"
        ? item.status === "pending" && Date.parse(item.date) < now.getTime()
        : item.status === options.status))
      && inPeriod(item.date, options.period ?? "all", now);
  }).sort((a, b) => (Date.parse(a.date) - Date.parse(b.date)) * (options.descending ? -1 : 1));
}

export function summarizeAppointments(items: Appointment[], period: Period, now = new Date()) {
  const selected = items.filter((item) => inPeriod(item.date, period, now));
  return {
    pending: selected.filter((item) => item.status === "pending").length,
    completed: selected.filter((item) => item.status === "completed").length,
    cancelled: selected.filter((item) => item.status === "cancelled").length,
    overdue: selected.filter((item) => item.status === "pending" && Date.parse(item.date) < now.getTime()).length,
  };
}
