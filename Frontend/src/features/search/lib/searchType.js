export const SEARCH_TYPES = ['todos', 'canciones', 'albumes', 'personas']

export const SEARCH_TABS = [
  { key: 'todos', label: 'Todos', tipo: 'todos' },
  { key: 'canciones', label: 'Canciones', tipo: 'canciones', filtro: 'title' },
  { key: 'artistas', label: 'Artistas', tipo: 'canciones', filtro: 'artist' },
  { key: 'generos', label: 'Géneros', tipo: 'canciones', filtro: 'genre' },
  { key: 'albumes', label: 'Álbumes', tipo: 'albumes' },
  { key: 'personas', label: 'Personas', tipo: 'personas' },
]

export function resolveSearchType(tipoParam) {
  return SEARCH_TYPES.includes(tipoParam) ? tipoParam : 'todos'
}

export function resolveSearchTab(tipo, filtro) {
  if (tipo !== 'canciones') return tipo
  if (filtro === 'artist') return 'artistas'
  if (filtro === 'genre') return 'generos'
  return 'canciones'
}

export function searchTabHref(key, query) {
  const tab = SEARCH_TABS.find((item) => item.key === key)
  const params = new URLSearchParams()

  params.set('tipo', tab.tipo)
  if (query) params.set('q', query)
  if (tab.filtro) params.set('filtro', tab.filtro)

  return `/buscar?${params.toString()}`
}
