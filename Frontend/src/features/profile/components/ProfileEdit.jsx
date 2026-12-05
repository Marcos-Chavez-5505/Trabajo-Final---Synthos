import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth, useProfileEdit } from '@synthos/shared'
import Avatar from '@/components/ui/Avatar.jsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toastMessages } from '@/lib/toastMessages.js'
import { prepareProfileImage, previewUrlFor } from '@/lib/images/prepareImage.js'
import closeIcon from '@synthos/shared/assets/icons/close.svg'
import pencilLineIcon from '@synthos/shared/assets/icons/pencil_line.svg'

const ACCEPT = 'image/jpeg,image/png,image/webp'
const MAX_BIO = 250

export default function ProfileEdit({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 rounded-3xl border border-(--ds-volume) SurfaceLight p-8 text-(--ds-lighter) sm:max-w-136"
      >
        <ProfileEditForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function ProfileEditForm({ onClose }) {
  const { user } = useAuth()
  const {
    username,
    setUsername,
    bio,
    setBio,
    error,
    saving,
    pending,
    setPending,
    removing,
    setRemoving,
    handleSubmit,
    avatarSrc: savedAvatarSrc,
    canRemove,
  } = useProfileEdit(onClose)

  const [preparing, setPreparing] = useState(false)
  const fileInputRef = useRef(null)
  const pickRef = useRef(0)
  const previewRef = useRef(null)

  useEffect(() => {
    if (error) toastMessages.profileEditError(error)
  }, [error])

  const preview = useMemo(() => (pending ? previewUrlFor(pending) : null), [pending])

  useEffect(() => {
    if (preview) {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
      previewRef.current = preview
    }
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
      previewRef.current = null
    }
  }, [preview])

  const avatarSrc = removing ? null : (preview ?? savedAvatarSrc)
  const busy = saving || preparing
  // Una bio guardada antes del límite puede superarlo: hay que acortarla para guardar.
  const bioTooLong = bio.length > MAX_BIO

  async function handleFileChange(event) {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (!file) return

    const pick = ++pickRef.current

    setPreparing(true)

    try {
      const prepared = await prepareProfileImage(file)

      if (pick !== pickRef.current) return

      setPending(prepared)
      setRemoving(false)
    } catch (cause) {
      if (pick !== pickRef.current) return

      toastMessages.profileEditError(cause)
      setPending(null)
      setRemoving(false)
    } finally {
      if (pick === pickRef.current) setPreparing(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader className="relative gap-0 pr-10 text-left">
        <DialogTitle className="Header3">Editar perfil</DialogTitle>
        <DialogDescription className="sr-only">
          Cambia tu foto, tu nombre de usuario y tu biografía.
        </DialogDescription>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer rounded p-1 hover:brightness-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <img src={closeIcon} alt="" aria-hidden="true" className="size-6" />
        </button>
      </DialogHeader>

      <div className="mt-6 grid items-start gap-6 sm:grid-cols-[10rem_1fr]">
        <div className="group relative mx-auto size-40 shrink-0 overflow-hidden rounded-full sm:mx-0">
          <Avatar src={avatarSrc} name={username} className="size-full" />

          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface/60 opacity-0 backdrop-blur-[1px] transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
              aria-label="Elegir foto de perfil"
              className="Button cursor-pointer rounded px-2 text-foreground hover:brightness-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              Elegir foto
            </button>

            <img src={pencilLineIcon} alt="" aria-hidden="true" className="size-6" />

            {removing ? (
              <button
                type="button"
                onClick={() => setRemoving(false)}
                disabled={busy}
                className="Button cursor-pointer rounded px-2 text-foreground hover:brightness-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                Mantener foto
              </button>
            ) : canRemove ? (
              <button
                type="button"
                onClick={() => setRemoving(true)}
                disabled={busy}
                className="Button cursor-pointer rounded px-2 text-foreground hover:brightness-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                Eliminar foto
              </button>
            ) : null}
          </div>

          {preparing && (
            <div
              role="status"
              aria-label="Preparando foto"
              className="absolute inset-0 flex items-center justify-center bg-surface/70 backdrop-blur-sm"
            >
              <span className="size-6 animate-spin rounded-full border-2 border-current border-t-transparent text-foreground" />
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={handleFileChange}
            disabled={busy}
          />
        </div>

        <div className="flex min-w-0 flex-col sm:min-h-40">
          <label htmlFor="profile-edit-username" className="TextMedium mb-1 shrink-0 px-1 text-muted-foreground">
            Nombre de usuario
          </label>
          <input
            id="profile-edit-username"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Nombre de usuario"
            className="TextRegluar Placeholder h-10 w-full shrink-0 rounded bg-(--ds-shadow) px-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />

          {user?.email && (
            <p className="TextMedium mt-2 shrink-0 truncate px-1 text-muted-foreground">{user.email}</p>
          )}

          <label htmlFor="profile-edit-bio" className="TextMedium mt-3 mb-1 shrink-0 px-1 text-muted-foreground">
            Biografía
          </label>
          <textarea
            id="profile-edit-bio"
            value={bio}
            maxLength={MAX_BIO}
            onChange={(event) => setBio(event.target.value)}
            aria-describedby="bio-count"
            placeholder="Contá algo sobre vos"
            rows={3}
            className="TextRegluar Placeholder min-h-22 w-full flex-1 resize-none rounded bg-(--ds-shadow) px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div
            id="bio-count"
            className={`TextMedium mt-1 shrink-0 px-1 text-right font-bold ${
              bioTooLong ? 'text-destructive' : 'text-muted-foreground'
            }`}
          >
            {bio.length}<span className="text-accent"> / </span>{MAX_BIO}
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="Volume Button h-10 cursor-pointer rounded-full px-6 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={busy || bioTooLong}
          className="Fucsia Button h-10 cursor-pointer rounded-full px-6 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100"
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}