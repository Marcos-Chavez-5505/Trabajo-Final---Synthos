import emptyHeartIcon from "@synthos/shared/assets/icons/empty_heart.svg"
import fullHeartIcon from "@synthos/shared/assets/icons/full_heart.svg"

const HEARTS = 5

export default function HostRatingBadge({ hostRating, hostRatingsCount = 0, alwaysShow = false }) {
  const hasRating = hostRating !== null && hostRating !== undefined

  if (!hasRating && !alwaysShow) return null

  const rounded = hasRating
    ? Math.max(0, Math.min(HEARTS, Math.round(Number(hostRating) || 0)))
    : 0

  const label = hasRating
    ? `Calificación como anfitrión: ${Number(hostRating).toFixed(2)} de 5` +
      (hostRatingsCount > 0
        ? `   ·   ${hostRatingsCount} ${
            hostRatingsCount === 1 ? "calificación" : "calificaciones"
          }`
        : "")
    : "Sin calificaciones como anfitrión"

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="text-(--ds-salmon) mt-2 flex items-center gap-1"
    >
      {Array.from({ length: HEARTS }, (_, index) => (
        <MaskIcon
          key={index}
          src={index < rounded ? fullHeartIcon : emptyHeartIcon}
          className="h-5 w-5 shrink-0"
        />
      ))}
    </span>
  )
}

function MaskIcon({ src, className = "", style }) {
  const url = `url(${JSON.stringify(src)})`
  const mask = {
    WebkitMaskImage: url,
    maskImage: url,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    WebkitMaskSize: "contain",
    maskSize: "contain",
    ...style,
  }

  return <span aria-hidden="true" style={mask} className={`inline-block bg-current ${className}`} />
}