//fuente:chatgpt
import { useEffect, useState } from "react";
import { AppState } from "react-native";
export function useClock() {
  const [now,setNow]=useState(()=>new Date());
  useEffect(()=>{const update=()=>setNow(new Date());const timer=setInterval(update,30000);const subscription=AppState.addEventListener("change",state=>{if(state==="active")update();});return()=>{clearInterval(timer);subscription.remove();};},[]);
  return now;
}
