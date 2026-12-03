//fuente:chatgpt
import { create } from "zustand";
import { parseAppointments } from "./appointment.rules";
import { appointmentStorage } from "@/services/storage/storage";
import { createTaskQueue } from "@/services/storage/task-queue";
import type { Appointment, AppointmentInput, AppointmentStatus } from "./appointment.types";
import { createDemoAppointments } from "./appointment.utils";

type Store = {
  appointments: Appointment[];
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
  create: (input: AppointmentInput) => Promise<string>;
  update: (id: string, input: AppointmentInput) => Promise<void>;
  setStatus: (id: string, status: AppointmentStatus) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const enqueue = createTaskQueue();
let loaded = false;

export const useAppointmentStore = create<Store>((set, get) => {
  const mutate = (transform: (items: Appointment[]) => Appointment[]) => enqueue(async () => {
    if (!loaded) throw new Error("Carga las citas antes de modificarlas.");
    try {
      const next = transform(get().appointments);
      await appointmentStorage.write(JSON.stringify(next));
      set({ appointments: next, error: null });
    } catch (error) {
      set({ error: "No pudimos guardar los cambios. Puedes volver a intentarlo." });
      throw error;
    }
  });

  return {
    appointments: [], loading: true, error: null,
    load: () => enqueue(async () => {
      if (loaded) { set({ error: null }); return; }
      set({ loading: true, error: null });
      try {
        const raw = await appointmentStorage.read();
        const items = raw === null ? createDemoAppointments() : parseAppointments(raw);
        if (raw === null) await appointmentStorage.write(JSON.stringify(items));
        loaded = true;
        set({ appointments: items, loading: false, error: null });
      } catch {
        set({ loading: false, error: "No pudimos cargar las citas. Revisa el almacenamiento del dispositivo." });
      }
    }),
    create: async (input) => {
      const now = new Date().toISOString();
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      await mutate((items) => [{ ...input, id, status: "pending", createdAt: now, updatedAt: now }, ...items]);
      return id;
    },
    update: (id, input) => mutate((items) => {
      if (!items.some((item) => item.id === id)) throw new Error("La cita ya no existe.");
      return items.map((item) => item.id === id ? { ...item, ...input, updatedAt: new Date().toISOString() } : item);
    }),
    setStatus: (id, status) => mutate((items) => items.map((item) =>
      item.id === id && item.status === "pending"
        ? { ...item, status, updatedAt: new Date().toISOString() }
        : item)),
    remove: (id) => mutate((items) => items.filter((item) => item.id !== id)),
  };
});
