import MaskIcon from "@/components/ui/MaskIcon.jsx";
import roomIcon from "@synthos/shared/assets/icons/headphones.svg";
import playIcon from "@synthos/shared/assets/icons/play.svg";

/**
 * Canciones de la playlist fuente de la sala, en orden. La que suena se
 * resalta con el color Volume. Solo la anfitriona puede elegir una canción.
 */
export default function RoomPlaylist({
  room,
  currentSongId,
  isHost,
  onPlaySong,
  disabled,
}) {
  const songs = room.songs ?? [];

  if (songs.length === 0) return null;

  return (
    <section className="SurfaceLight rounded-(--ds-radius-lg) p-6">
      <h2 className="text-foreground Header3">Siguientes canciones</h2>

      <ul className="mt-4 flex flex-col gap-2">
        {songs.map((song, index) => {
          const isCurrent = String(song.id) === String(currentSongId);
          const canPick = isHost && !disabled && !isCurrent;

          return (
            <li key={song.id}>
              <button
                type="button"
                onClick={() => onPlaySong(song.id)}
                disabled={!canPick}
                title={
                  isHost
                    ? isCurrent
                      ? "Ya está sonando"
                      : "Reproducir esta canción para todos"
                    : undefined
                }
                className={`flex w-full items-center gap-4 rounded-(--ds-radius-lg) p-2 pr-4 text-left transition-colors ${
                  isCurrent ? "Volume" : "Surface"
                } ${canPick ? "cursor-pointer hover:bg-(--ds-volume)" : "cursor-default"}`}
              >
                <span className="text-muted-foreground TextTiny font-bold flex ml-2 w-5 shrink-0 items-center justify-center">
                  {isCurrent ? (
                    <MaskIcon src={playIcon} className="h-3 w-3 text-accent" />
                  ) : (
                    index + 1
                  )}
                </span>

                <SongCover song={song} />

                <span className="min-w-0 flex-1">
                  <span className="text-foreground TextRegular block truncate">
                    {song.title ?? "Sin título"}
                  </span>
                  <span className="text-muted-foreground TextMedium block truncate">
                    {song.artist ?? "—"}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SongCover({ song }) {
  if (song.coverUrl) {
    return (
      <img
        src={song.coverUrl}
        alt=""
        aria-hidden="true"
        className="h-14 w-14 shrink-0 rounded-(--ds-radius-md) object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="Wall flex h-14 w-14 shrink-0 items-center justify-center rounded-(--ds-radius-md)"
    >
      <MaskIcon src={roomIcon} className="h-5 w-5 text-(--ds-light)" />
    </span>
  );
}