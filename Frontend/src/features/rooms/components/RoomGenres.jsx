/**
 * Píldoras con los géneros de la sala: una por género, con wrap si no entran.
 *
 * Props:
 *  - genres: string[]
 *  - surface: clase del design system para el fondo de cada píldora. Sobre el
 *    fondo de página es "SurfaceLight"; sobre una tarjeta, "Surface".
 */
export default function RoomGenres({ genres, surface = "Surface" }) {
  if (!Array.isArray(genres) || genres.length === 0) return null;

  return (
    <ul className="flex max-w-full flex-wrap items-center gap-2">
      {genres.map((genre) => (
        <li
          key={genre}
          className={`${surface} TextFucsia TextMedium font-bold rounded-xl px-3 py-1.5`}
        >
          {genre}
        </li>
      ))}
    </ul>
  );
}
