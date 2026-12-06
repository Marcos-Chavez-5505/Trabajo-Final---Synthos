import { useNavigate, useSearchParams } from 'react-router-dom'
import { SONG_SEARCH_FILTERS, DEFAULT_SONG_SEARCH_FILTER } from '@synthos/shared'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  SEARCH_TABS,
  resolveSearchTab,
  resolveSearchType,
  searchTabHref,
} from '../lib/searchType.js'
import PeopleFilterDrawer from './PeopleFilterDrawer.jsx'

/**
 * Única fila de píldoras de /buscar. "Todos" es el resumen; "Canciones",
 * "Artistas" y "Géneros" son la búsqueda de canciones por título, artista y
 * género; "Álbumes" y "Personas" son las otras búsquedas. Todo vive en la URL,
 * así que el enlace es compartible y el botón "atrás" funciona entre chips.
 *
 * Las píldoras reutilizan el mismo componente que /playlists (Tabs). El valor
 * seleccionado se deriva de la URL y cada cambio navega a la URL del chip.
 */
const SUBTITLES = {
  todos: 'Canciones, artistas, álbumes y personas en un solo lugar.',
  canciones: {
    all: 'Buscá por título, artista, género o álbum.',
    title: 'Buscá por nombre de canción.',
    artist: 'Buscá por nombre de artista.',
    genre: 'Buscá por género.',
  },
  albumes: 'Buscá por nombre del disco o del artista.',
  personas: {
    username: 'Buscá por nombre de usuario.',
    genre: 'Buscá por el género que más escucha cada persona.',
  },
}

export default function SearchTabs() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const page = searchParams.get('page') ?? '1'
  const tipo = resolveSearchType(searchParams.get('tipo'))
  const filtroParam = searchParams.get('filtro')
  const filtro = SONG_SEARCH_FILTERS.includes(filtroParam)
    ? filtroParam
    : DEFAULT_SONG_SEARCH_FILTER
  const peopleFilter = filtroParam === 'genre' ? 'genre' : 'username'

  // Cambiar de chip vuelve a la página 1: la página 4 de un criterio no
  // significa nada en otro.
  function handleTabChange(key) {
    if (SEARCH_TABS.some((tab) => tab.key === key)) navigate(searchTabHref(key, query))
  }

  function handlePeopleFilterChange(next) {
    const params = new URLSearchParams({ tipo: 'personas' })
    if (query) params.set('q', query)
    if (next === 'genre') params.set('filtro', 'genre')
    navigate(`/buscar?${params.toString()}`)
  }

  const title =
    tipo === 'todos'
      ? query
        ? `Resultados para "${query}"`
        : 'Buscar'
      : tipo === 'albumes'
        ? 'Buscar álbumes'
        : tipo === 'personas'
          ? 'Buscar personas'
          : 'Buscar canciones'
  const subtitle =
    tipo === 'canciones'
      ? SUBTITLES.canciones[filtro]
      : tipo === 'personas'
        ? SUBTITLES.personas[peopleFilter]
        : SUBTITLES[tipo]

  return (
    <header className="mb-6 px-6 pt-4">
      <h1 className="text-foreground Header3 mb-1">{title}</h1>
      <p className="text-muted-foreground TextMedium">{subtitle}</p>

      {/* Al cambiar de página la fila se remonta: la píldora nace en su lugar
          y no hereda como animación el salto de scroll del listado. */}
      <Tabs
        key={page}
        value={resolveSearchTab(tipo, filtro)}
        onValueChange={handleTabChange}
        className="mt-4"
      >
        <TabsList
          aria-label="Parámetros de búsqueda"
          wrapperClassName="w-auto"
          trailing={
            <PeopleFilterDrawer
              open={tipo === 'personas'}
              value={peopleFilter}
              onChange={handlePeopleFilterChange}
            />
          }
        >
          {SEARCH_TABS.map((tab) => (
            <TabsTrigger
              key={tab.key}
              value={tab.key}
              indicatorClassName={tab.key === 'personas' ? 'z-[1]' : undefined}
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </header>
  )
}
