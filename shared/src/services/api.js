// Instancia base de la API. Es la única que hace `fetch` en toda la app: los
// services de dominio pasan por acá y los componentes nunca llaman directo
// (regla 5 de AGENTS.md).
//
// La base es `/api` y las llamadas son relativas a propósito. En dev las redirige
// el proxy de `vite.config.js` hacia `localhost:3000`; en producción las sirve el
// reverse proxy. Así el mismo build funciona en los dos sin variables de entorno.
let baseUrl = '/api'
let storage = null

export function getApiBaseUrl() {
  return baseUrl
}

export function getStorage() {
  return storage
}

export function configureApi({ baseUrl: newBaseUrl, storage: newStorage, onUnauthorized } = {}) {
  if (newBaseUrl) baseUrl = newBaseUrl
  if (newStorage) storage = newStorage
  if (typeof onUnauthorized === 'function') {
    unauthorizedHandler = onUnauthorized
  }
}

// Compat: alias del valor inicial. Preferir getApiBaseUrl().
export const API_BASE_URL = '/api'

/**
 * Error de la API con el mensaje del backend cuando lo hay.
 *
 * Los errores del backend llegan como `{ status, message, code? }` (ver
 * `middlewares/errorHandler.js`), así que el mensaje es accionable y se muestra
 * directo en la UI en vez de inventar un texto genérico.
 */
export class ApiError extends Error {
  constructor(message, { status, code, reason } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.reason = reason
  }
}

// El token de la sesión vive acá y no en cada service: lo setea `authService`
// al iniciar/cerrar sesión (ver REQ-HTTP-1). Se guarda en memoria a propósito,
// no se relee de storage local en cada request: así el service no conoce el
// formato de la sesión y no hay dos fuentes de verdad.
let authToken = null

/**
 * Registra el token que se manda como `Authorization: Bearer` en cada request.
 * `null` lo desactiva (sesión cerrada).
 */
export function setAuthToken(token) {
  authToken = token || null
}

/**
 * Devuelve el token vigente, o `null` si no hay sesión.
 *
 * Vive acá porque el token es de `api.js`: `socketService` lo necesita para el
 * handshake de Socket.IO, que no pasa por `fetch` ni por el header
 * `Authorization`. Es la única forma de que otro módulo use el token sin que
 * tenga que leer `storage local` (que es el formato de la sesión, no del
 * transporte).
 *
 * @returns {string|null}
 */
export function getAuthToken() {
  return authToken
}

/**
 * Callback que se dispara una sola vez cuando un request autenticado recibe
 * 401. `AuthProvider` lo usa para limpiar la sesión; las rutas protegidas se
 * encargan de redirigir solas cuando el usuario pasa a `null`.
 */
let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler || null
}

/**
 * Arma la URL completa con query params, descartando los vacíos.
 *
 * Se omiten `undefined`, `null` y `''` para no mandar `?query=` cuando no hay
 * término de búsqueda: el backend distingue ambos casos.
 */
function buildUrl(path, params) {
  const search = new URLSearchParams()

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return

    search.set(key, String(value))
  })

  const query = search.toString()

  return `${baseUrl}${path}${query ? `?${query}` : ''}`
}

/**
 * Ejecuta un request contra la API.
 *
 * Un 401 sólo cierra la sesión si la request salió con el token que sigue
 * vigente: una respuesta vieja (p. ej. un request que salió antes de hidratar la
 * sesión, sin `Authorization`) no puede tirar abajo la sesión que ya se
 * restauró. Sin token (ej. login con credenciales malas) el 401 es un error
 * normal de la operación y no cierra nada.
 *
 * @param {string} method
 * @param {string} path Ruta relativa a `/api` (ej. `/songs/search`).
 * @param {object} [options]
 * @param {object|FormData} [options.body] Se serializa a JSON, salvo que sea un
 *   `FormData`: en ese caso va crudo para que el browser ponga el `boundary`.
 * @param {object} [options.params] Query params. Los vacíos se descartan.
 * @param {AbortSignal} [options.signal] Para cancelar la petición.
 * @returns {Promise<any>} El JSON de la respuesta. Un 204 devuelve `null`.
 * @throws {ApiError} Si la respuesta no es 2xx.
 */
async function request(method, path, { body, params, signal, keepalive } = {}) {
  const hasBody = body !== undefined
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  // Token con el que sale esta request. Se guarda para compararlo cuando vuelve
  // el 401: la sesión sólo se cierra si ese token sigue siendo el vigente.
  const token = authToken

  const response = await fetch(buildUrl(path, params), {
    method,
    headers: {
      Accept: 'application/json',
      ...(hasBody && !isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: hasBody ? (isFormData ? body : JSON.stringify(body)) : undefined,
    signal,
    keepalive: !!keepalive,
  })

  if (response.status === 401 && token && token === authToken) {
    const handler = unauthorizedHandler

    authToken = null
    if (handler) handler()
  }

  if (response.status === 204) return null

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(payload?.message ?? `Error ${response.status} al pedir ${path}.`, {
      status: response.status,
      code: payload?.code,
      reason: payload?.reason,
    })
  }

  return payload
}

/** GET contra la API. */
export function get(path, { params, signal, keepalive } = {}) {
  return request('GET', path, { params, signal, keepalive })
}

/** POST contra la API. `body` es opcional (ej. logout no manda nada). */
export function post(path, body, { params, signal, keepalive } = {}) {
  return request('POST', path, { body, params, signal, keepalive })
}

/** PATCH contra la API. */
export function patch(path, body, { params, signal, keepalive } = {}) {
  return request('PATCH', path, { body, params, signal, keepalive })
}

/** PUT contra la API. */
export function put(path, body, { params, signal, keepalive } = {}) {
  return request('PUT', path, { body, params, signal, keepalive })
}

/** DELETE contra la API. */
export function del(path, { params, signal, keepalive } = {}) {
  return request('DELETE', path, { params, signal, keepalive })
}

/**
 * POST multipart contra la API.
 *
 * `body` es un `FormData` y va crudo a propósito: sin `Content-Type:
 * application/json` porque el browser tiene que agregar el `boundary` del
 * multipart (subida de la foto de perfil, TS-21). `request()` detecta el
 * `FormData` y lo manda sin serializar.
 */
export function postForm(path, body, { params, signal } = {}) {
  return request('POST', path, { body, params, signal })
}
