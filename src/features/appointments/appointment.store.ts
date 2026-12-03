//fuente:
import { create } from "zustand";
import { appointmentStorage } from "@/services/storage/storage";
import { createAppointmentRepository } from "./appointment.repository";
import { parseAppointments } from "./appointment.rules";
import { togglePreparation, type PreparationId } from "./appointment.insights";
import type { Appointment, AppointmentInput, AppointmentStatus } from "./appointment.types";
import { createDemoAppointments } from "./appointment.utils";

type Store = {
  appointments: Appointment[]; loading: boolean; error: string | null;
  load: () => Promise<void>;
  create: (input: AppointmentInput) => Promise<string>;
  update: (id: string, input: AppointmentInput) => Promise<void>;
  setStatus: (id: string, status: AppointmentStatus) => Promise<void>;
  remove: (id: string) => Promise<void>;
  restore: (raw: string) => Promise<void>;
  addDemo: () => Promise<void>;
  togglePreparation: (id: string, key: PreparationId) => Promise<void>;
};
const repository = createAppointmentRepository(appointmentStorage);
export const useAppointmentStore = create<Store>((set) => {
  const mutate = async (transform: (items: Appointment[]) => Appointment[]) => {
    try {
      await repository.load();
      const appointments = await repository.change(transform);
      set({ appointments, loading: false, error: null });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  };
  const noConflict = (items: Appointment[], input: AppointmentInput, except?: string) => {
    if (items.some(item => item.id !== except && item.status === "pending" && Date.parse(item.date) === Date.parse(input.date))) {
      throw new Error("Ya tienes una cita pendiente a esa hora. Elige otro horario.");
    }
  };
  return {
    appointments: [], loading: true, error: null,
    load: async () => {
      try { const appointments = await repository.load(); set({ appointments, loading: false, error: null }); }
      catch { set({ loading: false, error: "No pudimos leer las citas. No se borraron los datos. Revisa Datos y respaldo." }); }
    },
    create: async (input) => {
      const now = new Date().toISOString();
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      await mutate(items => { noConflict(items, input); return [{ ...input, id, status: "pending", createdAt: now, updatedAt: now }, ...items]; });
      return id;
    },
    update: (id, input) => mutate(items => {
      const existing = items.find(item => item.id === id);
      if (!existing) throw new Error("Esta cita ya no existe.");
      if (existing.status === "pending") noConflict(items, input, id);
      return items.map(item => item.id === id ? { ...item, ...input, updatedAt: new Date().toISOString() } : item);
    }),
    setStatus: (id, status) => mutate(items => items.map(item => item.id === id && item.status === "pending" ? { ...item, status, updatedAt: new Date().toISOString() } : item)),
    remove: id => mutate(items => items.filter(item => item.id !== id)),
    togglePreparation: (id, key) => mutate(items => {
      if(!items.some(item=>item.id===id)) throw new Error("Esta cita ya no existe.");
      return items.map(item=>item.id===id?togglePreparation(item,key):item);
    }),
    restore: async raw => {
      parseAppointments(raw);
      const appointments = await repository.replace(raw);
      set({ appointments, loading: false, error: null });
    },
    addDemo: () => mutate(items => {
      if (items.length) throw new Error("Los ejemplos solo se pueden cargar en una agenda vacía.");
      return createDemoAppointments();
    }),
  };
});
