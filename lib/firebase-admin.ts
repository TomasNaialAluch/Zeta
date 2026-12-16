import {getApp, getApps, initializeApp} from 'firebase-admin/app'
import {getAuth} from 'firebase-admin/auth'
import {getFirestore} from 'firebase-admin/firestore'

const app = () => (getApps().length ? getApp() : initializeApp({projectId: 'zeta-web-41868'}))

export const ADMIN_EMAIL = 'zetalezcano@gmail.com'
export const pedidos = () => getFirestore(app()).collection('pedidos')

/** true solo si el pedido HTTP trae un token de Firebase de la cuenta admin, con mail verificado. */
export async function isAdmin(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '')
  if (!token) return false
  try {
    const user = await getAuth(app()).verifyIdToken(token)
    return user.email_verified === true && user.email === ADMIN_EMAIL
  } catch {
    return false
  }
}
