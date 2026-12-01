import { useEffect, useState } from 'react'
import useAuth from '../../hooks/useAuth.js'
import {
  listMyRooms,
  notifyRoomsChanged,
  subscribeToRooms,
} from '../../services/roomsService.js'
import { subscribeToRoomEvent } from '../../services/socketService.js'

/**
 * Sala actual del usuario para el grupo "Mis Salas" del Sidebar.
 *
 * Con la regla de una sola sala activa, `rooms` tiene 0 o 1 elemento y
 * `currentRoom` es ese elemento (o `null`). Se mantiene la forma de lista para
 * no romper a los consumidores que ya iteran `rooms`.
 *
 * El Sidebar vive arriba de la ruta, así que no se remonta al unirse o salir de
 * una sala desde otra pantalla. Por eso se suscribe a `subscribeToRooms` y usa un
 * `version` para volver a pedir la lista: el mismo patrón que `usePlaylistList`.
 *
 * Acá se suscriben también los eventos de sala que ningún endpoint de este
 * service avisa. Va en el hook y no en `RoomView` porque el aviso puede llegar
 * con la persona en cualquier otra pantalla: el socket es de la sesión, no de la
 * ruta.
 */
export default function useMyRooms() {
  const { user, loading: authLoading } = useAuth()
  const userId = user?.id ?? null

  const [version, setVersion] = useState(0)
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => subscribeToRooms(() => setVersion((v) => v + 1)), [])

  // - `room:kicked`: a quien expulsan no le corre ninguna llamada propia.
  // - `room:expelled`: lo mismo para la expulsión por inactividad del job, que
  //   no pasa por ningún endpoint del cliente.
  // - `room:closed`: el anfitrión sí la tiene (cierra con `DELETE`), pero el
  //   resto de los miembros solo recibe el evento, y con él el host que cierra
  //   desde otro lado o la sala que se cierra sola al salir el anfitrión (D16).
  //
  // El backend ya excluye esas filas (`room.status = 'activa'` para el listado,
  // y la fila de miembro borrada por el kick para el `EXISTS`), así que con
  // volver a pedir la lista alcanza: no hace falta filtrar nada en el cliente.
  useEffect(() => {
    const offKicked = subscribeToRoomEvent('room:kicked', notifyRoomsChanged)
    const offExpelled = subscribeToRoomEvent('room:expelled', notifyRoomsChanged)
    const offClosed = subscribeToRoomEvent('room:closed', notifyRoomsChanged)
    const offCurrentChanged = subscribeToRoomEvent(
      'room:current-changed',
      notifyRoomsChanged,
    )

    return () => {
      offKicked()
      offExpelled()
      offClosed()
      offCurrentChanged()
    }
  }, [])

  // `/rooms/mine` exige sesión. Sin usuario no se pide: el Sidebar monta antes
  // de que `AuthProvider` hidrate el token, y un request sin `Authorization`
  // sólo devuelve 401 (ver `api.js`).
  useEffect(() => {
    if (!userId) {
      setRooms([])
      setLoading(false)
      return undefined
    }

    let active = true

    setLoading(true)

    listMyRooms()
      .then((found) => {
        if (!active) return

        setRooms(found)
        setLoading(false)
      })
      .catch(() => {
        // El grupo es informativo: si la lista no se puede pedir, se muestra vacío
        // en vez de romper el Sidebar de toda la app.
        if (!active) return

        setRooms([])
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId, version])

  return { rooms, loading: authLoading || loading, currentRoom: rooms[0] ?? null }
}