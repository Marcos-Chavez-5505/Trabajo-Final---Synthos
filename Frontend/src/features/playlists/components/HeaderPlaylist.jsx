import { useEffect, useState } from 'react'
import { usePlaylistCover } from '@synthos/shared'
import AvatarStack from '@/components/ui/AvatarStack.jsx'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { toastMessages } from '@/lib/toastMessages.js'
import { prepareProfileImage } from '@/lib/images/prepareImage.js'
import cameraIcon from '@synthos/shared/assets/icons/camera.svg'
import fullHeartIcon from '@synthos/shared/assets/icons/full_heart.svg'
import headphonesIcon from '@synthos/shared/assets/icons/headphones.svg'
import addToQueueIcon from '@synthos/shared/assets/icons/add_to_queue.svg'
import pencilLineIcon from '@synthos/shared/assets/icons/pencil_line.svg'
import playIcon from '@synthos/shared/assets/icons/play.svg'
import threeDotsIcon from '@synthos/shared/assets/icons/three_dots.svg'
import trashIcon from '@synthos/shared/assets/icons/trash.svg'
import userIcon from '@synthos/shared/assets/icons/user.svg'
import userGroupIcon from '@synthos/shared/assets/icons/user_group.svg'
import PlaylistEdit from '@/features/playlists/components/PlaylistEdit.jsx'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Los <img> no heredan currentColor: para teñir el SVG del trash se usa la
// misma máscara que en `UserSearch` (`bg` + `mask-image`).
const TRASH_ICON_MASK = {
  maskImage: `url("${trashIcon}")`,
  maskPosition: 'center',
  maskRepeat: 'no-repeat',
  maskSize: 'contain',
  WebkitMaskImage: `url("${trashIcon}")`,
  WebkitMaskPosition: 'center',
  WebkitMaskRepeat: 'no-repeat',
  WebkitMaskSize: 'contain',
}

/** Header visual reutilizable para playlists y álbumes.
 *  Albums solo consumen los estilos/visuales; la lógica de edición viene
 *  del padre mediante props (que pueden ser undefined).
 *
 * Props:
 *  - playlist: objeto de playlist (name, description, coverUrl, isFavorites, role, isCollaborative, members, etc.)
 *  - coverSrc: URL actual de la portada (o fallback headphonesIcon)
 *  - hasCoverImage: si hay portada real (imagen subida o carátula de canción)
 *  - visibleCount: cantidad de canciones visibles (excluye las que se están quitando)
 *  - canEditCover: si el usuario actual puede editar la portada
 *  - isMobile: boolean derivado del breakpoint en el componente padre
 *  - onApplyEdit: callback para persistir nombre/descripción
 *  - onUploadCover: callback para subir una portada ya preparada
 *  - onRemoveCover: callback para quitar la portada
 *  - onDelete: callback opcional para borrar playlist (undefined para álbumes)
 *  - onInvite: callback opcional para invitar personas
 *  - onPlay: callback opcional para reproducir (undefined si no hay canciones)
 *  - onAddToQueue: callback opcional para encolar todas las canciones
 */
export default function HeaderPlaylist({
  playlist,
  coverSrc,
  hasCoverImage = false,
  visibleCount = 0,
  canEditCover = false,
  isMobile = false,
  onApplyEdit,
  onUploadCover,
  onRemoveCover,
  onDelete,
  onInvite,
  onPlay,
  onAddToQueue,
}) {
  const prefersReduced = useReducedMotion()
  const isCreator = playlist?.role === 'creator'
  const isFavorites = Boolean(playlist?.isFavorites)
  const canUserEdit = Boolean(canEditCover && isCreator && !isFavorites)
  const hasMembers = Boolean(playlist?.members?.length)

  // Portada hook
  const {
    coverMenuRef,
    coverInputRef,
    coverMenuOpen,
    setCoverMenuOpen,
    coverBusy,
    openCoverMenu,
    handleCoverFileChange,
    handleRemoveCover,
  } = usePlaylistCover({
    uploadCover: onUploadCover,
    removeCover: onRemoveCover,
    prepareImage: prepareProfileImage,
    toastMessages,
  })

  // Menú de opciones y diálogo de edición.
  const [menuOpen, setMenuOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editSession, setEditSession] = useState(0)

  function handleAddToQueue() {
    setMenuOpen(false)
    onAddToQueue?.()
  }

  function handleStartEdit() {
    setMenuOpen(false)
    setEditSession((value) => value + 1)
    setEditing(true)
  }

  function handleDelete() {
    setMenuOpen(false)
    onDelete?.()
  }

  function handleInvite() {
    setMenuOpen(false)
    onInvite?.()
  }

  // Cerrar el menú de portada al hacer clic fuera, con Escape o al scrollear.
  useEffect(() => {
    if (!coverMenuOpen) return undefined

    function onPointerDown(event) {
      if (!coverMenuRef.current?.contains(event.target)) setCoverMenuOpen(false)
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') setCoverMenuOpen(false)
    }

    function onScrollAway() {
      setCoverMenuOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('scroll', onScrollAway, true)
    window.addEventListener('wheel', onScrollAway, { passive: true })
    window.addEventListener('resize', onScrollAway)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('scroll', onScrollAway, true)
      window.removeEventListener('wheel', onScrollAway)
      window.removeEventListener('resize', onScrollAway)
    }
  }, [coverMenuOpen, coverMenuRef, setCoverMenuOpen])

  const relationIcon = isFavorites
    ? fullHeartIcon
    : playlist?.isCollaborative
      ? userGroupIcon
      : userIcon
  const relationLabel = isFavorites
    ? 'Playlist de favoritos'
    : playlist?.isCollaborative
      ? 'Playlist colaborativa'
      : 'Playlist personal'

  return (
    <header
      className={`-mx-6 flex px-6 py-10 md:-mx-10 md:px-10 ${
        isMobile
          ? 'flex-col items-start gap-6'
          : 'flex-row flex-wrap items-start gap-6 md:gap-10'
      } ${hasCoverImage ? 'HeaderGlow' : ''}`}
      style={hasCoverImage ? { '--cover-url': `url(${coverSrc})` } : undefined}
    >
      <motion.div
        ref={coverMenuRef}
        layout={!prefersReduced}
        transition={{ layout: { type: 'spring', stiffness: 500, damping: 45 } }}
        className={`relative shrink-0 ${isMobile ? 'self-center' : ''}`}
      >
        <div
          className={`CardRadius relative flex h-40 w-40 items-center justify-center sm:h-44 sm:w-44 ${
            hasCoverImage ? 'CoverGlow' : 'Light'
          }`}
          style={hasCoverImage ? { '--cover-url': `url(${coverSrc})` } : undefined}
        >
          {hasCoverImage ? (
            <img
              src={coverSrc}
              alt=""
              aria-hidden="true"
              className="CardRadius absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={headphonesIcon}
              alt=""
              aria-hidden="true"
              className="h-10 w-10 opacity-70"
            />
          )}

          {isFavorites && (
            <img
              src={fullHeartIcon}
              alt=""
              aria-hidden="true"
              className="relative z-10 h-16 w-16 opacity-60"
            />
          )}
        </div>

        <AnimatePresence initial={false}>
          {canUserEdit && !coverMenuOpen && !coverBusy && (
            <motion.button
              key="cover-hit"
              type="button"
              onClick={openCoverMenu}
              aria-label="Cambiar portada"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, pointerEvents: 'none' }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.18, ease: 'easeInOut' }}
              className="CardRadius absolute inset-0 cursor-pointer motion-safe:transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            />
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {canUserEdit && coverMenuOpen && !coverBusy && (
            <motion.div
              key="cover-menu"
              initial={{ opacity: 0, scale: prefersReduced ? 1 : 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: prefersReduced ? 1 : 0.98 }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.18, ease: 'easeInOut' }}
              className="CardRadius absolute inset-0 flex items-center justify-center gap-2 bg-surface/70 backdrop-blur-sm"
            >
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setCoverMenuOpen(false)
                  coverInputRef.current?.click()
                }}
                aria-label="Subir nueva portada"
                className="rounded-full p-2 text-foreground motion-safe:transition-colors hover:bg-foreground/10 focus-visible:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <img src={cameraIcon} alt="" aria-hidden="true" className="h-6 w-6" />
              </button>

              {playlist?.coverUrl && (
                <button
                  type="button"
                  onClick={handleRemoveCover}
                  aria-label="Quitar portada"
                  className="rounded-full p-2 text-foreground motion-safe:transition-colors hover:bg-foreground/10 focus-visible:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <img src={trashIcon} alt="" aria-hidden="true" className="h-6 w-6" />
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {coverBusy && (
          <div
            role="status"
            aria-label="Actualizando portada"
            className="CardRadius absolute inset-0 flex items-center justify-center bg-surface/70 backdrop-blur-sm"
          >
            <span className="size-6 animate-spin rounded-full border-2 border-current border-t-transparent text-foreground" />
          </div>
        )}

        {canUserEdit && (
          <input
            ref={coverInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleCoverFileChange}
            disabled={coverBusy}
          />
        )}
      </motion.div>

      <motion.div
        layout={prefersReduced ? false : 'position'}
        transition={{ layout: { type: 'spring', stiffness: 500, damping: 45 } }}
        className={`relative z-10 min-w-0 ${isMobile ? 'w-full' : 'flex-1'}`}
      >
        <h1 className="Header2 min-w-0 truncate">{playlist?.name}</h1>

        <div className="mt-3 flex items-center gap-2">
          {!isFavorites && hasMembers && (
            <AvatarStack
              members={playlist.members}
              onClick={onInvite ? () => onInvite() : undefined}
              label={
                isCreator
                  ? 'Ver participantes e invitar'
                  : 'Ver participantes'
              }
            />
          )}

          <img
            src={relationIcon}
            alt={relationLabel}
            className={`${isFavorites ? 'ml-0' : 'ml-4'} h-6 w-6 shrink-0 opacity-80`}
          />

          <span aria-hidden="true" className="text-muted-foreground TextMedium">
            •
          </span>
          <p className="text-muted-foreground TextMedium font-bold">
            {visibleCount} {visibleCount === 1 ? 'canción' : 'canciones'}
          </p>
        </div>

        <p className="text-muted-foreground TextRegluar mt-3 w-full max-w-md wrap-break-word md:max-w-xl">
          {playlist?.description}
        </p>
      </motion.div>

      <motion.div
        layout={prefersReduced ? false : 'position'}
        transition={{ layout: { type: 'spring', stiffness: 500, damping: 45 } }}
        className={`relative z-10 flex flex-wrap items-center gap-2 ${
          isMobile ? 'w-full justify-start' : 'self-end'
        }`}
      >
        {((canUserEdit && (onApplyEdit || onInvite || onDelete)) || onAddToQueue) && (
          <Popover open={menuOpen} onOpenChange={setMenuOpen}>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  aria-label="Opciones de la playlist"
                  className="order-2 rounded p-1 opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:order-1"
                />
              }
            >
              <img src={threeDotsIcon} alt="" aria-hidden="true" className="h-5 w-5" />
            </PopoverTrigger>

            <PopoverContent align="end" className="w-56 gap-0 p-1">
              {canUserEdit && onInvite && (
                <button
                  type="button"
                  onClick={handleInvite}
                  className="TextRegluar flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left hover:bg-(--ds-volume)"
                >
                  <img src={userGroupIcon} alt="" aria-hidden="true" className="size-5" />
                  Invitar colaboradores
                </button>
              )}

              {onAddToQueue && (
                <button
                  type="button"
                  onClick={handleAddToQueue}
                  className="TextRegluar flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left hover:bg-(--ds-volume)"
                >
                  <img src={addToQueueIcon} alt="" aria-hidden="true" className="size-5" />
                  Añadir a la cola
                </button>
              )}

              {canUserEdit && onApplyEdit && (
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="TextRegluar flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left hover:bg-(--ds-volume)"
                >
                  <img src={pencilLineIcon} alt="" aria-hidden="true" className="size-5" />
                  Editar playlist
                </button>
              )}

              {canUserEdit && onDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="TextRegluar flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-(--ds-red) hover:bg-(--ds-red)/10"
                >
                  <span
                    aria-hidden="true"
                    className="size-5 shrink-0 bg-(--ds-red)"
                    style={TRASH_ICON_MASK}
                  />
                  Borrar playlist
                </button>
              )}
            </PopoverContent>
          </Popover>
        )}

        <button
          type="button"
          onClick={() => onPlay?.()}
          disabled={!onPlay}
          aria-label={`Reproducir ${playlist?.name ?? ''}`}
          className="Fucsia order-1 h-12 w-12 flex cursor-pointer items-center justify-center rounded-full transition duration-150 hover:brightness-80 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 md:order-2"
        >
          <img src={playIcon} alt="" aria-hidden="true" className="h-6 w-6" />
        </button>

        {!hasMembers && canUserEdit && onInvite ? (
          <button
            type="button"
            onClick={() => onInvite()}
            aria-label="Invitar personas"
            className="Volume TextRegluar order-3 flex h-9 w-9 items-center justify-center rounded-full hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span aria-hidden="true">+</span>
          </button>
        ) : null}
      </motion.div>

      {canUserEdit && onApplyEdit && (
        <PlaylistEdit
          key={editSession}
          open={editing}
          onOpenChange={setEditing}
          initialName={playlist?.name}
          initialDescription={playlist?.description}
          onApply={onApplyEdit}
        />
      )}
    </header>
  )
}