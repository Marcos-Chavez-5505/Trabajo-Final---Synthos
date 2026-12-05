import { useState } from "react";
import { usePlayer, usePlayerTime } from "@synthos/shared";
import MaskIcon from "@/components/ui/MaskIcon.jsx";
import ProgressBar from "@/features/player/components/ProgressBar.jsx";
import checkIcon from "@synthos/shared/assets/icons/check.svg";
import emptyHeartIcon from "@synthos/shared/assets/icons/empty_heart.svg";
import fullHeartIcon from "@synthos/shared/assets/icons/full_heart.svg";
import nextTrackIcon from "@synthos/shared/assets/icons/next_track.svg";
import pauseIcon from "@synthos/shared/assets/icons/pause.svg";
import playIcon from "@synthos/shared/assets/icons/play.svg";
import stopIcon from "@synthos/shared/assets/icons/stop.svg";
import volume2Icon from "@synthos/shared/assets/icons/volume-2.svg";
import volumeXIcon from "@synthos/shared/assets/icons/volume-x.svg";

const NOOP = () => {};

const CONTROL_BUTTON =
  "flex items-center justify-center rounded-full p-2 hover:bg-(--ds-volume) disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent";

/**
 * Reproductor de la sala. Presenta el estado del PlayerContext global (modo
 * sala): no crea un reproductor propio.
 *
 * - Anfitrión: controles (detener, play/pausa, siguiente).
 * - Resto: botón "Votar para saltar" y calificación.
 * - Todos: barra de progreso de solo lectura (la sala suena sincronizada).
 */
export default function RoomPlayer({
  isHost,
  playing,
  canPlay,
  hasSong,
  isBlocked,
  onResume,
  onControl,
  controlPending,
  votes,
  required,
  voted,
  onVoteSkip,
  voting,
  rated,
  rating,
  onRate,
  ratingValue,
  setRatingValue,
}) {
  const { song, isMuted, toggleMute } = usePlayer();
  const { currentTime, duration } = usePlayerTime();
  const missingVotes = Math.max(required - votes, 0);

  return (
    <section
      aria-label="Reproductor de la sala"
      className="SurfaceLight rounded-(--ds-radius-lg) p-6"
    >
      <p className="sr-only" role="status">
        {song ? `Sonando: ${song.title}, de ${song.artist}` : ""}
      </p>
      <div className="flex items-center gap-4">
        <div className="Light relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-(--ds-radius-lg)">
          {song?.coverUrl && (
            <img
              src={song.coverUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <img
            src={playing ? pauseIcon : playIcon}
            alt=""
            aria-hidden="true"
            className="relative h-6 w-6 drop-shadow-[0_1px_2px_var(--ds-scrim-dark)]"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-foreground TextLarge truncate">
            {song ? song.title : "Nada reproduciendo"}
          </p>
          <p className="text-muted-foreground TextMedium truncate">
            {song ? song.artist : "La sala todavía no empezó a reproducir"}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={isMuted}
          aria-label={isMuted ? "Activar sonido" : "Silenciar"}
          title={
            isMuted
              ? "Silenciaste este dispositivo. La sala sigue sonando para los demás."
              : "Silencia el audio solo en este dispositivo."
          }
          className="Plaster flex h-10 w-10 shrink-0 items-center justify-center rounded-(--ds-radius-lg) hover:brightness-110"
        >
          <img
            src={isMuted ? volumeXIcon : volume2Icon}
            alt=""
            aria-hidden="true"
            className="h-5 w-5 invert"
          />
        </button>
      </div>

      <div className="mt-4">
        <ProgressBar
          currentTime={currentTime}
          duration={duration}
          onSeek={NOOP}
          size="sm"
          disabled
          describedBy="room-progress-hint"
        />
        <p
          id="room-progress-hint"
          className="text-muted-foreground TextMedium mt-1 text-center"
        >
          La sala suena sincronizada: no se puede adelantar ni retroceder
        </p>
      </div>

      {isBlocked && (
        <button
          type="button"
          onClick={onResume}
          className="Fucsia Button mt-4 w-full rounded-lg px-4 py-2 hover:brightness-110"
        >
          Tocar para escuchar
        </button>
      )}

      <div className="mt-4 flex items-center justify-center gap-4">
        {isHost ? (
          <HostControls
            playing={playing}
            canPlay={canPlay}
            hasSong={hasSong}
            disabled={controlPending}
            onControl={onControl}
          />
        ) : (
          <button
            type="button"
            onClick={onVoteSkip}
            disabled={voted || !hasSong || voting}
            className="Volume Button rounded-full px-5 py-2 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {voted ? "Ya votaste para saltar" : "Votar para saltar"}
          </button>
        )}
      </div>

      <p
        className="text-foreground TextRegluar mt-4 text-center"
        aria-live="polite"
        aria-atomic="true"
      >
        Votos para saltar:{" "}
        <span className="TextFucsia">
          {votes} / {required}
        </span>
        {hasSong && missingVotes > 0 && (
          <span className="sr-only">
            . {missingVotes === 1 ? "Falta 1 voto" : `Faltan ${missingVotes} votos`} para saltar
          </span>
        )}
      </p>

      {!isHost && (
        <RateHost
          rated={rated}
          rating={rating}
          onRate={onRate}
          ratingValue={ratingValue}
          setRatingValue={setRatingValue}
        />
      )}
    </section>
  );
}

function HostControls({ playing, canPlay, hasSong, disabled, onControl }) {
  return (
    <>
      <button
        type="button"
        onClick={() => onControl("stop")}
        disabled={disabled || !hasSong}
        aria-label="Detener la reproducción"
        className={CONTROL_BUTTON}
      >
        <img src={stopIcon} alt="" aria-hidden="true" className="h-6 w-6" />
      </button>

      <button
        type="button"
        onClick={() => onControl(playing ? "pause" : "play")}
        disabled={disabled || !canPlay}
        aria-label={playing ? "Pausar para todos" : "Reproducir para todos"}
        title={
          canPlay
            ? undefined
            : "La playlist fuente de la sala no tiene canciones para reproducir."
        }
        className={CONTROL_BUTTON}
      >
        <img
          src={playing ? pauseIcon : playIcon}
          alt=""
          aria-hidden="true"
          className="h-8 w-8"
        />
      </button>

      <button
        type="button"
        onClick={() => onControl("next")}
        disabled={disabled || !canPlay}
        aria-label="Siguiente canción para todos"
        className={CONTROL_BUTTON}
      >
        <img src={nextTrackIcon} alt="" aria-hidden="true" className="h-6 w-6" />
      </button>
    </>
  );
}

function RateHost({ rated, rating, onRate, ratingValue, setRatingValue }) {
  const [selected, setSelected] = useState(0);
  const shown = ratingValue || selected;
  const heartsLabel = (value) => `${value} ${value === 1 ? "corazón" : "corazones"}`;

  if (rated) {
    return (
      <p className="text-muted-foreground TextMedium mt-3 flex items-center justify-center gap-2">
        <MaskIcon
          src={fullHeartIcon}
          className="h-4 w-4 text-(--ds-salmon)"
        />
        Calificaste al anfitrión
      </p>
    );
  }

  return (
    <div className="mt-3 flex items-center justify-center gap-2">
      <span id="rate-host-label" className="text-muted-foreground TextMedium">
        Califica al anfitrión
      </span>

      <div
        role="group"
        aria-labelledby="rate-host-label"
        className="flex items-center gap-1"
        onMouseLeave={() => setRatingValue(0)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setRatingValue(0);
        }}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setSelected(star)}
            onMouseEnter={() => setRatingValue(star)}
            onFocus={() => setRatingValue(star)}
            disabled={rating}
            aria-pressed={star === selected}
            title={heartsLabel(star)}
            aria-label={heartsLabel(star)}
            className="rounded p-1 hover:brightness-110 disabled:opacity-50"
          >
            <MaskIcon
              src={star <= shown ? fullHeartIcon : emptyHeartIcon}
              className="h-4 w-4 text-(--ds-salmon)"
            />
          </button>
        ))}
      </div>

      <div className="flex h-8 w-8 shrink-0 items-center justify-center">
        {selected > 0 && (
          <button
            type="button"
            onClick={() => onRate(selected)}
            disabled={rating}
            title={`Enviar calificación: ${heartsLabel(selected)}`}
            aria-label={`Enviar calificación: ${heartsLabel(selected)}`}
            className="Fucsia flex h-8 w-8 items-center justify-center rounded-full hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <img src={checkIcon} alt="" aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}