import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { toastMessages } from "@/lib/toastMessages.js";
import Avatar from "@/components/ui/Avatar.jsx";
import RecommendationsSection from '@/features/recommendation/components/RecommendationSection.jsx';
import RecommendSongModal from '@/features/recommendation/components/RecommendSongModal.jsx';
import ProfileBio from '@/features/profile/components/ProfileBio.jsx';
import { useAuth, useFollow, useProfilePublic } from '@synthos/shared';
import FollowButton from '@/features/social/components/FollowButton.jsx';
import FollowStats from '@/features/social/components/FollowStats.jsx';
import HostRatingBadge from '@/features/social/components/HostRatingBadge.jsx';
import { RecommendationProvider } from '@synthos/shared';
import useBreadcrumbLabel from '@/hooks/useBreadcrumbLabel.js';

export default function PublicProfilePage() {
  const [attempt, setAttempt] = useState(0);

  return (
    <PublicProfileContent
      key={attempt}
      onRetry={() => setAttempt((value) => value + 1)}
    />
  );
}

function PublicProfileContent({ onRetry }) {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const { isCurrent, person, hasError } = useProfilePublic(id);
  // El perfil propio no se muestra acá: `/perfil` es la pantalla con edición.
  // Se resuelve con el id de la ruta, sin esperar a `GET /users/:id`.
  const isSelf = Boolean(currentUser) && String(id) === String(currentUser.id);

  useBreadcrumbLabel(
    '/profile/:id',
    !isCurrent ? undefined : (person?.username ?? null)
  );

  const [recOpen, setRecOpen] = useState(false);
  const [recToast, setRecToast] = useState(null);

  const follow = useFollow(person?.id ?? null);

  useEffect(() => {
    if (hasError) toastMessages.profilePublicLoadError();
  }, [hasError]);

  useEffect(() => {
    if (follow.error) toastMessages.followToggleError(follow.error);
  }, [follow.error]);

  if (!id) {
    return (
      <div className="px-6 py-4 md:px-10">
        <p className="text-muted-foreground TextRegluar">
          No encontramos esa persona.
        </p>
        <Link
          to="/buscar?tipo=personas"
          className="text-accent TextRegluar mt-4 inline-block"
        >
          Volver a buscar
        </Link>
      </div>
    );
  }

  // Las recomendaciones, la búsqueda y las listas enlazan a `/profile/:id`. Si
  // el id es el de la sesión, se vuelve al perfil propio (con edición) en vez
  // de mostrar la vista de lectura de uno mismo.
  if (isSelf) return <Navigate to="/perfil" replace />;

  if (!isCurrent) {
    return (
      <div className="px-6 py-4 md:px-10">
        <p className="text-muted-foreground TextRegluar">Cargando perfil…</p>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="px-6 py-4 md:px-10">
        <p className="text-muted-foreground TextRegluar">
          No hay un perfil para mostrar.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="TextRegluar Volume rounded px-4 py-2"
          >
            Reintentar
          </button>
          <Link
            to="/buscar?tipo=personas"
            className="text-accent TextRegluar inline-block rounded px-4 py-2"
          >
            Volver a buscar
          </Link>
        </div>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="px-6 py-4 md:px-10">
        <p className="text-muted-foreground TextRegluar">
          No encontramos esa persona.
        </p>
        <Link
          to="/buscar?tipo=personas"
          className="text-accent TextRegluar mt-4 inline-block"
        >
          Volver a buscar
        </Link>
      </div>
    );
  }

  return (
    <RecommendationProvider userId={person.id}>
      <div className="px-6 py-8 md:px-10">
        <div className="mx-auto max-w-5xl">
          {/* Cabecera: foto, nombre, seguidores, calificación y bio */}
          <header className="relative flex flex-col gap-6 pr-10 md:flex-row md:items-center md:gap-8">
            <div className="shrink-0 self-start rounded-full border-6 border-(--ds-surface-light) md:self-auto">
              <Avatar
                src={person.avatarUrl}
                name={person.username}
                className="size-40"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-(length:--ds-size-header2) leading-(--ds-lh-header2) font-bold md:text-(length:--ds-size-header1) md:leading-(--ds-lh-header1)">
                {person.username}
              </h1>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
                <FollowStats
                  basePath={`/profile/${person.id}`}
                  followerCount={follow.followerCount}
                  followingCount={follow.followingCount}
                />

                <ProfileBio bio={person.bio} className="md:max-w-xs" />
              </div>

              <HostRatingBadge
                hostRating={person.hostRating}
                hostRatingsCount={person.hostRatingsCount}
                alwaysShow
              />
            </div>

          </header>

          {!isSelf && (
            // Fila propia bajo la cabecera. pb-7 reserva el espacio del aviso: aparezca o no, nada se mueve.
            <div className="mt-8 flex items-center gap-3 pb-7">
              {/* Ancho y alto fijos: "Seguir" / "Siguiendo" no empujan al botón vecino */}
              <div className="h-10 w-32 shrink-0 empty:hidden [&>*]:m-0! [&>*]:h-full! [&>*]:w-full! [&_button]:m-0! [&_button]:flex! [&_button]:h-10! [&_button]:w-full! [&_button]:cursor-pointer [&_button]:items-center! [&_button]:justify-center! [&_button]:rounded-full! [&_button]:px-0! [&_button]:py-0!">
                <FollowButton
                  canFollow={follow.canFollow}
                  isFollowing={follow.isFollowing}
                  onToggle={follow.toggle}
                  pending={follow.pending}
                />
              </div>

              {/* Recomendar: el aviso va debajo, en una línea y centrado respecto al botón */}
              <div className="relative shrink-0">
                {follow.loading ? (
                  <button
                    type="button"
                    disabled
                    className="Volume Button h-10 rounded-full px-6 opacity-50"
                  >
                    Cargando…
                  </button>
                ) : follow.isMutual ? (
                  <button
                    type="button"
                    onClick={() => {
                      setRecToast(null);
                      setRecOpen(true);
                    }}
                    className="Volume Button h-10 cursor-pointer rounded-full px-6 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    Recomendar canción
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    title="Solo podés recomendar a personas con follow mutuo"
                    className="Volume Button h-10 cursor-not-allowed rounded-full px-6 opacity-50"
                  >
                    Recomendar canción
                  </button>
                )}

                {recToast ? (
                  <p className="TextMedium absolute top-full left-1/2 mt-2 -translate-x-1/2 whitespace-nowrap text-accent">
                    {recToast}
                  </p>
                ) : (
                  !follow.loading &&
                  !follow.isMutual && (
                    <p className="TextMedium absolute top-full left-1/2 mt-2 -translate-x-1/2 whitespace-nowrap text-muted-foreground">
                      Necesitás seguirse mutuamente para recomendarle una
                      canción.
                    </p>
                  )
                )}
              </div>
            </div>
          )}

          <hr className={`${isSelf ? "mt-10" : "mt-3"} border-t border-(--ds-wall)`} />

          {/* Recomendaciones */}
          <section className="mx-auto mt-10 max-w-176">
            <h2 className="Header3">Recomendaciones</h2>
            <RecommendationsSection
              emptyMessage={
                isSelf
                  ? "Todavía no te recomendaron ninguna canción."
                  : "Todavía no hay recomendaciones de esta persona."
              }
            />
          </section>
        </div>
      </div>

      <RecommendSongModal
        open={recOpen}
        onOpenChange={setRecOpen}
        onSent={() => setRecToast("¡Recomendación enviada!")}
      />
    </RecommendationProvider>
  );
}