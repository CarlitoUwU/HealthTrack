import { create } from "zustand";
import { appointmentStorage } from "@/services/storage/storage";
import type { Appointment, AppointmentInput, AppointmentStatus } from "./appointment.types";
import { createDemoAppointments } from "./appointment.utils";

type Store = { appointments: Appointment[]; loading: boolean; error: string | null; load: () => Promise<void>; create: (input: AppointmentInput) => Promise<string>; update: (id: string, input: AppointmentInput) => Promise<void>; setStatus: (id: string, status: AppointmentStatus) => Promise<void>; remove: (id: string) => Promise<void> };
let queue = Promise.resolve();
const save = (items: Appointment[]) => { queue = queue.then(() => appointmentStorage.write(JSON.stringify(items))); return queue; };
export const useAppointmentStore = create<Store>((set, get) => ({
  appointments: [], loading: true, error: null,
  load: async () => { try { const raw = await appointmentStorage.read(); const items: Appointment[] = raw ? JSON.parse(raw) as Appointment[] : createDemoAppointments(); if (!raw) await save(items); set({ appointments: items, loading: false, error: null }); } catch { set({ loading: false, error: "No pudimos cargar las citas. Revisa el almacenamiento del dispositivo." }); } },
  create: async (input) => { const now = new Date().toISOString(); const id = `${Date.now()}-${Math.random().toString(36).slice(2,8)}`; const next = [{ ...input, id, status: "pending" as const, createdAt: now, updatedAt: now }, ...get().appointments]; await save(next); set({ appointments: next }); return id; },
  update: async (id, input) => { const next = get().appointments.map((a) => a.id === id ? { ...a, ...input, updatedAt: new Date().toISOString() } : a); await save(next); set({ appointments: next }); },
  setStatus: async (id, status) => { const item = get().appointments.find((a) => a.id === id); if (!item || item.status !== "pending") return; const next = get().appointments.map((a) => a.id === id ? { ...a, status, updatedAt: new Date().toISOString() } : a); await save(next); set({ appointments: next }); },
  remove: async (id) => { const next = get().appointments.filter((a) => a.id !== id); await save(next); set({ appointments: next }); },
}));
