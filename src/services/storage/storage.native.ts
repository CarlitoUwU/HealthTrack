//fuente:chatgpt
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createStorageAdapter } from "./storage.adapter";
export const appointmentStorage = createStorageAdapter(AsyncStorage);
