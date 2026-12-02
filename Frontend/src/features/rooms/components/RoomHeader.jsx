import OptionsMenu from "@/components/ui/OptionsMenu.jsx";
import RoomGenres from "@/features/rooms/components/RoomGenres.jsx";
import RoomHostInfo from "@/features/rooms/components/RoomHostInfo.jsx";
import roomIcon from "@synthos/shared/assets/icons/headphones.svg";
import trashIcon from "@synthos/shared/assets/icons/trash.svg";

const ROOM_NAME_CLASS =
  "text-foreground font-bold break-words line-clamp-2 " +
  "text-(length:--ds-size-header2) leading-(--ds-lh-header2) " +
  "md:text-(length:--ds-size-header1) md:leading-(--ds-lh-header1)";

/**
 * Cabecera del detalle de sala: portada, código, nombre, anfitriona, géneros
 * y el menú de la sala (solo anfitriona).
 *
 * La anfitriona ve el menú de tres puntitos con "Cerrar sala". Quien no lo es
 * ve un botón "Salir de la sala" (provisorio, hasta definir su diseño).
 */
export default function RoomHeader({
  room,
  host,
  isHost,
  busy,
  onCloseRoom,
  onLeave,
}) {
  // El detalle no siempre trae la cantidad de calificaciones: si hay promedio,
  // al menos una persona calificó.
  const ratingsCount =
    room.ratingsCount > 0 ? room.ratingsCount : room.hostRating ? 1 : 0;

  return (
    <header className="flex min-w-0 items-start gap-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-4 md:gap-6">
          <div className="Light flex h-24 w-24 shrink-0 items-center justify-center rounded-(--ds-radius-lg) md:h-36 md:w-36">
            <img
              src={roomIcon}
              alt=""
              aria-hidden="true"
              className="h-1/2 w-1/2 invert"
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-foreground TextRegluar">
              Código de sala:{" "}
              <span className="TextFucsia font-bold">{room.code}</span>
              {room.isPrivate && (
                <span className="text-muted-foreground TextMedium">
                  {" "}
                  · Privada
                </span>
              )}
            </p>

            <h1 className={ROOM_NAME_CLASS}>{room.name}</h1>

            {host && (
              <div className="mt-1 flex min-w-0 items-center gap-3">
                <span className="text-muted-foreground TextLarge shrink-0 font-bold">
                  Anfitrión:
                </span>
                <RoomHostInfo
                  userId={host.userId}
                  username={host.username}
                  avatarUrl={host.avatarUrl}
                  rating={room.hostRating}
                  ratingsCount={ratingsCount}
                  badgeBorder="border-(--ds-surface)"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-4">
          <RoomGenres genres={room.genres} surface="SurfaceLight" />
        </div>

        {room.description && (
          <p className="text-muted-foreground TextRegluar mt-3 line-clamp-2">
            {room.description}
          </p>
        )}
      </div>

      {isHost ? (
        <OptionsMenu
          label="Opciones de la sala"
          disabled={busy}
          items={[
            {
              label: "Cerrar sala",
              icon: trashIcon,
              destructive: true,
              onSelect: onCloseRoom,
            },
          ]}
        />
      ) : (
        <button
          type="button"
          onClick={onLeave}
          disabled={busy}
          className="Volume TextRegular shrink-0 rounded-lg px-3 py-2 hover:brightness-110 disabled:opacity-50"
        >
          Salir de la sala
        </button>
      )}
    </header>
  );
}