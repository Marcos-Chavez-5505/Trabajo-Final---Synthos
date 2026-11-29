import { useSearchParams } from 'react-router-dom'
import SearchAlbums from '@/features/search/components/SearchAlbums.jsx'
import SearchPeople from '@/features/search/components/SearchPeople.jsx'
import SearchSongs from '@/features/search/components/SearchSongs.jsx'
import SearchTabs from '@/features/search/components/SearchTabs.jsx'

/**
 * Contenedor de /buscar: dibuja la única fila de píldoras y, debajo, el
 * resultado según `?tipo=`. La fila va acá y no dentro de cada pantalla para
 * que no aparezcan dos filas apiladas al cambiar de parámetro.
 */
export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const tipo = searchParams.get('tipo')

  return (
    <>
      <SearchTabs />
      {tipo === 'personas' ? (
        <SearchPeople />
      ) : tipo === 'albumes' ? (
        <SearchAlbums />
      ) : (
        <SearchSongs />
      )}
    </>
  )
}
