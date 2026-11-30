const KEY = "healthtrack:appointments:v1";
export const appointmentStorage = {
  async read(): Promise<string | null> { return window.localStorage.getItem(KEY); },
  async write(value: string): Promise<void> { window.localStorage.setItem(KEY, value); },
};
