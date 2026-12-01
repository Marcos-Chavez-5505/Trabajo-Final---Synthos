// Presentación de la calificación como anfitrión de salas (TS-11).
//
// La UI muestra cinco corazones enteros: el promedio se redondea y se recorta
// al rango 0..5. El valor exacto no se pierde: viaja en el texto accesible que
// describe el badge.

export const HOST_RATING_HEARTS = 5

/**
 * Corazones llenos para un promedio sobre 5.
 *
 * @param {number|null|undefined} hostRating
 * @returns {number} Entero entre 0 y HOST_RATING_HEARTS.
 */
export function getFilledHostHearts(hostRating) {
  if (hostRating === null || hostRating === undefined) return 0

  const numeric = Number(hostRating)
  if (!Number.isFinite(numeric)) return 0

  return Math.max(0, Math.min(HOST_RATING_HEARTS, Math.round(numeric)))
}

/**
 * Texto accesible de la calificación, con el valor exacto y la cantidad.
 *
 * @param {number|null|undefined} hostRating
 * @param {number} [hostRatingsCount]
 * @returns {string}
 */
export function describeHostRating(hostRating, hostRatingsCount = 0) {
  const numeric = Number(hostRating)

  if (
    hostRating === null ||
    hostRating === undefined ||
    !Number.isFinite(numeric)
  ) {
    return 'Sin calificaciones como anfitrión'
  }

  const count = Number(hostRatingsCount) || 0
  const plural = count === 1 ? 'calificación' : 'calificaciones'
  const rating = `Calificación como anfitrión: ${numeric.toFixed(2)} de 5`

  return count > 0 ? `${rating} · ${count} ${plural}` : rating
}
