import {getApp, getApps, initializeApp} from 'firebase/app'
import {getAuth} from 'firebase/auth'

// Configuración pública de la app web (no es secreta: el acceso lo controla el servidor).
const config = {
  apiKey: 'AIzaSyDQTmP1tEQu4CplzyDQVnRH0beCekKJeVo',
  authDomain: 'zeta-web-41868.firebaseapp.com',
  projectId: 'zeta-web-41868',
  appId: '1:893065344527:web:ed0109106cba15960b557a',
}

export const auth = () => getAuth(getApps().length ? getApp() : initializeApp(config))
