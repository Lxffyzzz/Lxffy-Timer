import { useRef, useState } from 'react';
import { StyleSheet, Text, View, Linking } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import * as Notifications from 'expo-notifications';
import { ponAlarma } from './modules/lxffy-alarm';

// Lxffy Main dentro de una app propia (1-ene-2027): así la alarma se pone sin salir de la app y no hace falta volver.
const LXFFY_MAIN = 'https://claude.ai/artifact/VaGug1eMxZw8GSQv5dxJMq';
// El botón «Alarma en mi iPhone» de Lxffy Main abre esta página de GitHub; aquí se intercepta y se pone la alarma dentro de la app.
const PUENTE = /lxffyzzz\.github\.io\/Lxffy-Timer\/(prueba|index)?(\.html)?/i;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

function minutosDe(url) {
  const m = /[?&]m=(\d+)/.exec(url);
  const n = m ? parseInt(m[1], 10) : 15;
  return n > 0 && n < 600 ? n : 15;
}

// Plan B si el iPhone no tiene AlarmKit (iOS 26) o no dio permiso: un aviso con sonido
async function aviso(min) {
  const p = await Notifications.requestPermissionsAsync();
  if (!p.granted) return false;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Lxffy Main', body: `Pasaron tus ${min} minutos`, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: min * 60, repeats: false },
  });
  return true;
}

export default function App() {
  const [msg, setMsg] = useState('');
  const t = useRef(null);
  const dice = (s) => { setMsg(s); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 3500); };

  const alarma = async (url) => {
    const min = minutosDe(url);
    const r = await ponAlarma(min, 'Lxffy Main');
    if (r === 'ok') return dice(`⏰ Alarma puesta: ${min} min`);
    const ok = await aviso(min);
    dice(ok ? `🔔 Aviso puesto: ${min} min` : 'No pude poner la alarma: revisa los permisos en Ajustes');
  };

  // true = la página sigue; false = lo hace la app
  const decide = (url) => {
    if (PUENTE.test(url)) { alarma(url); return false; }
    if (/^shortcuts:/i.test(url)) return false;
    return true;
  };

  return (
    <View style={s.fondo}>
      <StatusBar style="light" />
      <WebView
        style={s.web}
        source={{ uri: LXFFY_MAIN }}
        originWhitelist={['*']}
        sharedCookiesEnabled
        allowsBackForwardNavigationGestures
        allowsInlineMediaPlayback
        javaScriptCanOpenWindowsAutomatically
        setSupportMultipleWindows
        // que Google y Claude la vean como Safari al iniciar sesión
        applicationNameForUserAgent="Version/26.0 Mobile/15E148 Safari/604.1"
        onShouldStartLoadWithRequest={(e) => decide(e.url)}
        onOpenWindow={(e) => { const u = e.nativeEvent.targetUrl; if (decide(u)) Linking.openURL(u); }}
      />
      {msg ? <View style={s.toast}><Text style={s.tt}>{msg}</Text></View> : null}
    </View>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#1b1450', paddingTop: 50 },
  web: { flex: 1, backgroundColor: '#1b1450' },
  toast: { position: 'absolute', left: 20, right: 20, bottom: 40, backgroundColor: '#ffe04d', borderRadius: 16, padding: 14, borderWidth: 3, borderColor: '#0d1030' },
  tt: { color: '#0d1030', fontWeight: '800', fontSize: 17, textAlign: 'center' },
});
