//fuente:chatgpt
export const STORAGE_KEY = "healthtrack:appointments:v1";
export function createStorageAdapter(driver: {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}) {
  return {
    read: () => driver.getItem(STORAGE_KEY),
    write: (value: string) => driver.setItem(STORAGE_KEY, value),
    check: async () => {
      const key = `${STORAGE_KEY}:test:${Date.now()}:${Math.random()}`;
      const value = `healthtrack-${Date.now()}`;
      try {
        await driver.setItem(key, value);
        if (await driver.getItem(key) !== value) throw new Error("El dispositivo no devolvió el dato guardado.");
      } finally { await driver.removeItem(key); }
    },
  };
}
