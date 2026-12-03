//fuente:chatgpt
import { parseAppointments } from "./appointment.rules.ts";
import { createTaskQueue } from "../../services/storage/task-queue.ts";
import type { Appointment } from "./appointment.types";

export type AppointmentStorage = { read(): Promise<string | null>; write(value: string): Promise<void> };
export function createAppointmentRepository(storage: AppointmentStorage) {
  const enqueue = createTaskQueue();
  let current: Appointment[] | null = null;
  return {
    load: () => enqueue(async () => {
      if (current !== null) return current;
      const raw = await storage.read();
      current = raw === null ? [] : parseAppointments(raw);
      return current;
    }),
    replace: (raw: string) => enqueue(async () => {
      const next = parseAppointments(raw);
      await storage.write(JSON.stringify(next));
      current = next;
      return next;
    }),
    change: (transform: (items: Appointment[]) => Appointment[]) => enqueue(async () => {
      if (current === null) throw new Error("Espera a que termine la carga de las citas.");
      const next = transform(current);
      const serialized = JSON.stringify(next);
      parseAppointments(serialized);
      await storage.write(serialized);
      current = next;
      return next;
    }),
  };
}
