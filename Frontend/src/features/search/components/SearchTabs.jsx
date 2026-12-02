import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  SONG_SEARCH_FILTERS,
  SONG_SEARCH_FILTER_LABELS,
  DEFAULT_SONG_SEARCH_FILTER,
} from '@synthos/shared'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

/**
 * Única fila de píldoras de /buscar. Los cuatro primeros chips son los
 * parámetros de la búsqueda de canciones; "Álbumes" y "Personas" son las dos
 * búsquedas que ya existían. Todo vive en la URL, así que el enlace es
 * compartible y el botón "atrás" funciona entre chips.
 *
 * Las píldoras reutilizan el mismo componente que /playlists (Tabs). El valor
 * seleccionado se deriva de la URL y cada cambio navega a la URL del chip.
 */
const SONG_TABS = SONG_SEARCH_FILTERS.map((key) => ({
  key,
  label: SONG_SEARCH_FILTER_LABELS[key],
  tipo: 'canciones',
}))

const RESOURCE_TABS = [
  { key: 'albumes', label: 'Álbumes', tipo: 'albumes' },
  { key: 'personas', label: 'Personas', tipo: 'personas' },
]

const TABS = [...SONG_TABS, ...RESOURCE_TABS]

const SUBTITLES = {
  canciones: {
    all: 'Buscá por título, artista, género o álbum.',
    title: 'Buscá por nombre de canción.',
    artist: 'Buscá por nombre de artista.',
    genre: 'Buscá por género.',
  },
  albumes: 'Buscá por nombre del disco o del artista.',
  personas: 'Buscá por nombre de usuario.',
}

export default function SearchTabs() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const page = searchParams.get('page') ?? '1'
  const tipoParam = searchParams.get('tipo')
  const tipo = tipoParam === 'albumes' || tipoParam === 'personas' ? tipoParam : 'canciones'
  const filtroParam = searchParams.get('filtro')
  const filtro = SONG_SEARCH_FILTERS.includes(filtroParam)
    ? filtroParam
    : DEFAULT_SONG_SEARCH_FILTER

  // Cambiar de chip vuelve a la página 1: la página 4 de un criterio no
  // significa nada en otro.
  const href = (tab) => {
    const params = new URLSearchParams()

    params.set('tipo', tab.tipo)
    if (query) params.set('q', query)
    if (tab.tipo === 'canciones') params.set('filtro', tab.key)

    return `/buscar?${params.toString()}`
  }

  // Una sola píldora activa: el filtro de canciones o el tipo de recurso.
  const activeValue = tipo === 'canciones' ? filtro : tipo

  function handleTabChange(key) {
    const tab = TABS.find((item) => item.key === key)

    if (tab) navigate(href(tab))
  }

  const title =
    tipo === 'albumes'
      ? 'Buscar álbumes'
      : tipo === 'personas'
        ? 'Buscar personas'
        : 'Buscar canciones'
  const subtitle = tipo === 'canciones' ? SUBTITLES.canciones[filtro] : SUBTITLES[tipo]

  return (
    <header className="mb-6 px-6 pt-4">
      <h1 className="text-foreground Header3 mb-1">{title}</h1>
      <p className="text-muted-foreground TextMedium">{subtitle}</p>

      {/* Al cambiar de página la fila se remonta: la píldora nace en su lugar
          y no hereda como animación el salto de scroll del listado. */}
      <Tabs key={page} value={activeValue} onValueChange={handleTabChange} className="mt-4">
        <TabsList aria-label="Parámetros de búsqueda" wrapperClassName="w-auto">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </header>
  )
}
