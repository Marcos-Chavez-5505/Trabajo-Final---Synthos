const shortDateFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

/**
 * Fecha corta de una recomendación ("30 de nov de 2026").
 *
 * Devuelve string vacío si la fecha falta o no es válida, para que la tarjeta
 * no muestre "Invalid Date".
 *
 * @param {string|number|Date|null|undefined} value
 * @returns {string}
 */
export function formatShortDate(value) {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return shortDateFormatter.format(date)
}
