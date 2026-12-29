import {getApp, getApps, initializeApp} from 'firebase/app'
import {getAuth} from 'firebase/auth'

// El ingreso con Google pasa por el mismo dominio del sitio (next.config.js reenvía /__/auth a Firebase):
// si pasa por firebaseapp.com, los celulares pueden perder el dato temporal ("missing initial state").
// Cada dominio de esta lista necesita https://<dominio>/__/auth/handler en las credenciales de Google Cloud.
const DOMINIOS_PROPIOS = ['zetalezcano.com.ar']
const dominioPropio = () => typeof window !== 'undefined' && DOMINIOS_PROPIOS.includes(window.location.hostname)

/** En celulares y tablets se entra en la misma pestaña; solo funciona bien con el dominio propio. */
export const entraEnLaMismaPestana = () => dominioPropio() && window.matchMedia('(pointer: coarse)').matches

// Configuración pública de la app web (no es secreta: el acceso lo controla el servidor).
const config = {
  apiKey: 'AIzaSyDQTmP1tEQu4CplzyDQVnRH0beCekKJeVo',
  authDomain: 'zeta-web-41868.firebaseapp.com',
  projectId: 'zeta-web-41868',
  appId: '1:893065344527:web:ed0109106cba15960b557a',
}

export const auth = () => getAuth(getApps().length ? getApp() : initializeApp({...config, authDomain: dominioPropio() ? window.location.hostname : config.authDomain}))
