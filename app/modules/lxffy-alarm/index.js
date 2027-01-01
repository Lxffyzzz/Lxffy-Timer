import { requireOptionalNativeModule } from 'expo-modules-core';
// Alarma de verdad del iPhone (AlarmKit, iOS 26+). Devuelve "ok", "denied" o "unsupported".
const M = requireOptionalNativeModule('LxffyAlarm');
export async function ponAlarma(minutos, titulo) {
  if (!M) return 'unsupported';
  try { return await M.schedule(minutos, titulo); } catch (e) { return 'error:' + (e && e.message); }
}
