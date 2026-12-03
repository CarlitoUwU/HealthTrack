//fuente:chatgpt
import { createStorageAdapter } from "./storage.adapter";
export const appointmentStorage = createStorageAdapter({
  async getItem(key) { return window.localStorage.getItem(key); },
  async setItem(key, value) { window.localStorage.setItem(key, value); },
  async removeItem(key) { window.localStorage.removeItem(key); },
});
