import { useState } from "react";
import Avatar from "@/components/ui/Avatar.jsx";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import RecommendationSection from '@/features/recommendation/components/RecommendationSection.jsx';
import { useAuth, useFollow, useProfileView } from '@synthos/shared';
import FollowStats from '@/features/social/components/FollowStats.jsx';
import HostRatingBadge from '@/features/social/components/HostRatingBadge.jsx';
import ProfileEdit from '@/features/profile/components/ProfileEdit.jsx';
import ProfileBio from '@/features/profile/components/ProfileBio.jsx';
import { RecommendationProvider } from '@synthos/shared';
import pencilLineIcon from '@synthos/shared/assets/icons/pencil_line.svg';
import threeDotsIcon from '@synthos/shared/assets/icons/three_dots.svg';

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const { editing, setEditing } = useProfileView();
  const follow = useFollow(user?.id ?? null);
  const [menuOpen, setMenuOpen] = useState(false);

  if (loading) return null;

  if (!user) {
    return (
      <div className="p-6 md:p-10">
        <p className="TextRegluar">Iniciá sesión para ver tu perfil.</p>
      </div>
    );
  }

  return (
    <RecommendationProvider userId={user.id}>
      <div className="px-6 py-8 md:px-10">
        <div className="mx-auto max-w-5xl">
          {/* Cabecera: foto, nombre, seguidores, calificación y bio */}
          <header className="relative flex flex-col gap-6 pr-10 md:flex-row md:items-center md:gap-8">
            <div className="shrink-0 self-start rounded-full border-6 border-(--ds-surface-light) md:self-auto">
              <Avatar
                src={user.avatarUrl}
                name={user.username}
                className="size-40"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-(length:--ds-size-header2) leading-(--ds-lh-header2) font-bold md:text-(length:--ds-size-header1) md:leading-(--ds-lh-header1)">
                {user.username}
              </h1>

              {/* En lg la bio sale del flujo: su largo no altera la altura del bloque */}
              <div className="relative mt-2 flex flex-col gap-y-2">
                <FollowStats
                  basePath="/perfil"
                  followerCount={follow.followerCount}
                  followingCount={follow.followingCount}
                />

                <ProfileBio
                  bio={user.bio}
                  className="lg:absolute lg:top-0 lg:right-0 lg:max-w-xs"
                />
              </div>

              <HostRatingBadge
                hostRating={user.hostRating}
                hostRatingsCount={user.hostRatingsCount}
                alwaysShow
              />
            </div>

            {/* Menú de opciones del perfil */}
            <Popover open={menuOpen} onOpenChange={setMenuOpen}>
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    aria-label="Opciones del perfil"
                    className="absolute top-0 right-0 cursor-pointer rounded p-1 hover:brightness-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  />
                }
              >
                <img
                  src={threeDotsIcon}
                  alt=""
                  aria-hidden="true"
                  className="size-5"
                />
              </PopoverTrigger>

              <PopoverContent align="end" className="w-52 gap-0 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setEditing(true);
                  }}
                  className="TextRegluar flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left hover:bg-(--ds-volume)"
                >
                  <img
                    src={pencilLineIcon}
                    alt=""
                    aria-hidden="true"
                    className="size-5"
                  />
                  Editar perfil
                </button>
              </PopoverContent>
            </Popover>
          </header>

          <hr className="mt-10 border-t border-(--ds-wall)" />

          {/* Recomendaciones */}
          <section className="mx-auto mt-10 max-w-176">
            <h2 className="Header3">Recomendaciones</h2>
            <RecommendationSection emptyMessage="Todavía no te recomendaron ninguna canción." />
          </section>
        </div>
      </div>

      <ProfileEdit open={editing} onOpenChange={setEditing} />
    </RecommendationProvider>
  );
}