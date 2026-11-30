import AsyncStorage from "@react-native-async-storage/async-storage";
const KEY = "healthtrack:appointments:v1";
export const appointmentStorage = {
  async read(): Promise<string | null> { return AsyncStorage.getItem(KEY); },
  async write(value: string): Promise<void> { await AsyncStorage.setItem(KEY, value); },
};
