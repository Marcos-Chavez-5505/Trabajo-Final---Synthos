import { useState } from 'react'
import { toastMessages } from '@/lib/toastMessages.js'

/**
 * Formulario de creación de playlist. Se muestra dentro del popover de
 * `/playlists`; la edición de una playlist vive en su propio diálogo
 * (`PlaylistEdit`).
 *
 * Presentacional con la lógica del submit: el service lo llama quien lo usa
 * (AGENTS.md, regla 5).
 */
export default function PlaylistCreateForm({ onCreate, onCancel }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    setSaving(true)

    try {
      await onCreate({ name, description })
    } catch (cause) {
      toastMessages.playlistCreateError(cause)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1">
        <label htmlFor="playlist-create-name" className="block TextMedium text-muted-foreground">
          Nombre
        </label>
        <input
          id="playlist-create-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nombre"
          maxLength={50}
          className="w-full rounded px-3 py-2 Volume TextRegluar outline-none bg-(--ds-surface)/20 ring-0 ring-transparent focus-visible:ring-2 focus-visible:ring-ring Placeholder"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="playlist-create-description" className="block TextMedium text-muted-foreground">
          Descripción
        </label>
        <textarea
          id="playlist-create-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Descripción"
          rows={6}
          maxLength={200}
          className="TextRegluar w-full rounded bg-(--ds-surface)/20 px-3 py-2 outline-none ring-0 ring-transparent focus-visible:ring-2 focus-visible:ring-ring resize-none Placeholder"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded px-4 py-2 Fucsia Button hover:brightness-110 disabled:opacity-50 disabled:hover:brightness-100"
        >
          {saving ? 'Creando…' : 'Crear'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded px-4 py-2 Volume Button hover:brightness-110"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
