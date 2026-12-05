import { useEffect } from 'react'
import { usePlaylistEdit } from '@synthos/shared'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toastMessages } from '@/lib/toastMessages.js'
import closeIcon from '@synthos/shared/assets/icons/close.svg'

// El hook de edición comparte `editError` entre la validación del nombre y los
// errores de API: la validación sigue inline, la API se reporta por toast.
const EMPTY_NAME_ERROR = 'Ponle un nombre a la playlist.'

// Límite de la UI (el backend guarda la descripción como TEXT y no la valida).
const MAX_DESCRIPTION = 200

/**
 * Edición de playlist en un diálogo flotante.
 *
 * El padre lo remonta con una `key` distinta en cada apertura: así los campos
 * arrancan con los datos actuales de la playlist.
 *
 * Props:
 *  - open / onOpenChange: control del diálogo
 *  - initialName / initialDescription: valores con los que arranca el borrador
 *  - onApply: persiste los cambios (service en el padre, AGENTS.md regla 5)
 */
export default function PlaylistEdit({
  open,
  onOpenChange,
  initialName,
  initialDescription,
  onApply,
}) {
  const {
    draftName,
    setDraftName,
    draftDescription,
    setDraftDescription,
    savingEdit,
    editError,
    handleSaveEdit,
  } = usePlaylistEdit({
    onApply: async (data) => {
      await onApply(data)
      onOpenChange(false)
    },
    initialName,
    initialDescription,
  })

  useEffect(() => {
    if (editError && editError !== EMPTY_NAME_ERROR) toastMessages.playlistUpdateError(editError)
  }, [editError])

  // Una descripción guardada antes del límite puede superarlo: hay que acortarla para guardar.
  const descriptionTooLong = draftDescription.length > MAX_DESCRIPTION

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 rounded-3xl border border-(--ds-volume) SurfaceLight p-8 text-(--ds-lighter) sm:max-w-136"
      >
        <form onSubmit={handleSaveEdit}>
          <DialogHeader className="relative gap-0 pr-10 text-left">
            <DialogTitle className="Header3">Editar playlist</DialogTitle>
            <DialogDescription className="sr-only">
              Cambia el nombre y la descripción de la playlist.
            </DialogDescription>

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Cerrar"
              className="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer rounded p-1 hover:brightness-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <img src={closeIcon} alt="" aria-hidden="true" className="size-6" />
            </button>
          </DialogHeader>

          <div className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="playlist-edit-name" className="TextMedium text-muted-foreground">
                Nombre
              </label>
              <input
                id="playlist-edit-name"
                type="text"
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                maxLength={60}
                autoFocus
                placeholder="Nombre"
                className="TextRegluar Placeholder h-10 w-full rounded bg-(--ds-shadow) px-4 outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="playlist-edit-description" className="TextMedium text-muted-foreground">
                Descripción
              </label>
              <textarea
                id="playlist-edit-description"
                value={draftDescription}
                onChange={(event) => setDraftDescription(event.target.value)}
                aria-describedby="playlist-description-count"
                rows={4}
                maxLength={MAX_DESCRIPTION}
                placeholder="Descripción"
                className="TextRegluar Placeholder w-full resize-none rounded bg-(--ds-shadow) px-4 py-2 outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
              <div
                id="playlist-description-count"
                className={`TextMedium mt-1 shrink-0 px-1 text-right font-bold ${
                  descriptionTooLong ? 'text-destructive' : 'text-muted-foreground'
                }`}
              >
                {draftDescription.length}
                <span className="text-accent"> / </span>
                {MAX_DESCRIPTION}
              </div>
            </div>
          </div>

          {editError === EMPTY_NAME_ERROR && (
            <p role="alert" className="Salmon TextMedium mt-2 rounded px-3 py-2">
              {editError}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={savingEdit}
              className="Volume Button h-10 cursor-pointer rounded-full px-6 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={savingEdit || descriptionTooLong || !draftName.trim()}
              className="Fucsia Button h-10 cursor-pointer rounded-full px-6 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100"
            >
              {savingEdit ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
