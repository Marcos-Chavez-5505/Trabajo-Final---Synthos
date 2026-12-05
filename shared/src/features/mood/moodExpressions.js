/**
 * Reglas del estado de ánimo compartidas por web y mobile (TS-20).
 *
 * Solo datos y funciones puras: la detección (face-api) corre en cada
 * plataforma y entrega acá las expresiones con su confianza.
 */

/** Estados de ánimo del catálogo: lo único que el backend acepta. */
export const MOODS = ['happy', 'neutral', 'sad', 'angry']

export const MOOD_LABELS = {
	happy: 'Feliz',
	neutral: 'Neutral',
	sad: 'Triste',
	angry: 'Enojado',
}

/**
 * Las 7 expresiones de face-api reducidas a los 4 estados del catálogo. Lo que
 * no tiene estado propio se reparte por lo que expresa: enojo y asco van a
 * "enojado", sorpresa a "feliz" y miedo a "triste".
 */
const EXPRESSION_TO_MOOD = {
	happy: 'happy',
	surprised: 'happy',
	sad: 'sad',
	fearful: 'sad',
	angry: 'angry',
	disgusted: 'angry',
	neutral: 'neutral',
}

/** Confianza mínima para dar por buena una expresión; si no, `neutral`. */
const CONFIDENCE_THRESHOLD = 0.55

/**
 * Traduce el objeto de expresiones de face-api al estado de ánimo del catálogo.
 *
 * Sale la de mayor confianza; si no llega al umbral se devuelve `neutral` en
 * lugar de arriesgar una canción equivocada. Es una función pura a propósito:
 * es la parte con reglas y se puede probar sin cámara.
 *
 * @param {Record<string, number>} expressions Expresiones con su confianza.
 * @returns {{mood: string, expression: string, confidence: number}}
 */
export function moodFromExpressions(expressions) {
	const [expression, confidence] = Object.entries(expressions ?? {})
		.filter(([name]) => EXPRESSION_TO_MOOD[name])
		.reduce((best, current) => (current[1] > best[1] ? current : best), [
			'neutral',
			0,
		])

	return {
		mood:
			confidence >= CONFIDENCE_THRESHOLD
				? EXPRESSION_TO_MOOD[expression]
				: 'neutral',
		expression,
		confidence,
	}
}
