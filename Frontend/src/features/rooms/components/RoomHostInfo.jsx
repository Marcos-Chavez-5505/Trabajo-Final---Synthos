import { Link } from "react-router-dom";
import Avatar from "@/components/ui/Avatar.jsx";
import MaskIcon from "@/components/ui/MaskIcon.jsx";
import crownIcon from "@synthos/shared/assets/icons/crown.svg";
import emptyHeartIcon from "@synthos/shared/assets/icons/empty_heart.svg";
import fullHeartIcon from "@synthos/shared/assets/icons/full_heart.svg";

const HEARTS = 5;

/**
 * Anfitriona de la sala: avatar con corona, nombre y corazones de calificación.
 * Lo comparten la tarjeta del listado y el detalle de la sala.
 *
 * Props:
 *  - userId, username, avatarUrl
 *  - rating, ratingsCount: promedio y cantidad de personas que calificaron
 *  - badgeBorder: clase del borde de la corona; debe coincidir con el fondo
 *    sobre el que se apoya (tarjeta: SurfaceLight, página: Surface)
 *
 * Los tamaños responden al contenedor (`@container`) más cercano, como en la
 * tarjeta. Sin contenedor se ve la versión ancha.
 */
export default function RoomHostInfo({
  userId,
  username,
  avatarUrl,
  rating,
  ratingsCount,
  badgeBorder = "border-(--ds-surface-light)",
}) {
  if (!username) return null;

  return (
    <div className="flex max-w-full min-w-0 items-center gap-3">
      <HostAvatar
        username={username}
        avatarUrl={avatarUrl}
        hostId={userId}
        badgeBorder={badgeBorder}
      />

      <div className="flex min-w-0 flex-col">
        {userId ? (
          <Link
            to={`/profile/${userId}`}
            className={`${HOST_NAME_CLASS} hover:underline`}
          >
            <span className="sr-only">Anfitrión: </span>
            {username}
          </Link>
        ) : (
          <span className={HOST_NAME_CLASS}>
            <span className="sr-only">Anfitrión: </span>
            {username}
          </span>
        )}
        <Hearts rating={rating} count={ratingsCount} />
      </div>
    </div>
  );
}

function HostAvatar({ username, avatarUrl, hostId, badgeBorder }) {
  const content = (
    <>
      <Avatar
        src={avatarUrl}
        name={username}
        className="h-10 w-10"
      />
      <span
        aria-hidden="true"
        className={`Salmon ${badgeBorder} absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2`}
      >
        <img src={crownIcon} alt="" aria-hidden="true" className="h-3 w-3" />
      </span>
    </>
  );

  if (!hostId) {
    return <div className="relative shrink-0">{content}</div>;
  }

  return (
    <Link
      to={`/profile/${hostId}`}
      aria-label={`Anfitrión: ${username}. Ir a su perfil`}
      className="relative block shrink-0 rounded-full"
    >
      {content}
    </Link>
  );
}

const HOST_NAME_CLASS = "text-foreground TextMedium truncate @min-[270px]:hidden @min-[298px]:block";

const HEARTS_ROW_VARS = {"--wide-size": "clamp(10px, calc((100cqw - 248px) / 5), 14px)",};

export function Hearts({ rating, count }) {
  const hasRating = count > 0;
  const rounded = hasRating
    ? Math.max(0, Math.min(HEARTS, Math.round(Number(rating) || 0)))
    : 0;
  const label = hasRating
    ? `${Number(rating).toFixed(2)} de 5, ${count} ${
        count === 1 ? "persona calificó" : "personas calificaron"
      }`
    : "Sin calificaciones";

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="text-(--ds-salmon) mt-0.5 block"
    >
      <span
        aria-hidden="true"
        className="flex h-3.5 items-center gap-0.5 [--size:14px] @min-[270px]:hidden @min-[298px]:flex @min-[298px]:[--size:var(--wide-size)]"
        style={HEARTS_ROW_VARS}
      >
        {Array.from({ length: HEARTS }, (_, index) => (
          <HeartIcon key={index} filled={index < rounded} />
        ))}
      </span>

      <span
        aria-hidden="true"
        className="TextMedium hidden h-3.5 items-center gap-1 leading-none font-bold @min-[270px]:flex @min-[298px]:hidden"
      >
        {rounded}
        <MaskIcon
          src={rounded > 0 ? fullHeartIcon : emptyHeartIcon}
          className="h-3.5 w-3.5 shrink-0"
        />
      </span>
    </span>
  );
}

function HeartIcon({ filled }) {
  return (
    <MaskIcon
      src={filled ? fullHeartIcon : emptyHeartIcon}
      className="aspect-square shrink-0"
      style={{ width: "var(--size)" }}
    />
  );
}