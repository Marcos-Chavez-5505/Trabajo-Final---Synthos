import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { cn } from '@/lib/utils'
import MisPlaylists from '@/features/playlists/components/MisPlaylists.jsx'
import CollabPlaylists from '@/features/playlists/components/CollabPlaylists.jsx'
import MyRooms from '@/features/rooms/components/MyRooms.jsx'
import ProfileSummary from '@/features/profile/components/ProfileSummary.jsx'
import albumIcon from '@synthos/shared/assets/icons/album.svg'
import houseIcon from '@synthos/shared/assets/icons/house.svg'
import listMusicIcon from '@synthos/shared/assets/icons/list_music.svg'
import microphoneIcon from '@synthos/shared/assets/icons/microphone.svg'
import roomIcon from '@synthos/shared/assets/icons/headphones.svg'
import logoSynthos from '@synthos/shared/assets/brand/logo_synthos.svg'
import {
  Sidebar as SidebarRoot,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebarLabelMotion,
} from '@/components/ui/sidebar.tsx'

const NAV_ITEMS = [{ label: 'Home', to: '/home', src: houseIcon }]

const EXPLORAR_ITEMS = [
  { label: 'Álbumes', to: '/albums', src: albumIcon },
  { label: 'Artistas', to: '/artistas', src: microphoneIcon },
  { label: 'Salas', to: '/salas', src: roomIcon },
]

const BIBLIOTECA_ITEMS = [{ label: 'Playlists', to: '/playlists', src: listMusicIcon }]

function isActivePath(pathname, to) {
  if (to === '/') return pathname === '/'
  return pathname === to || pathname.startsWith(`${to}/`)
}

function MenuItem({ item, isActive }) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={<NavLink to={item.to} />}
        isActive={isActive}
        tooltip={item.label}
        className={
          isActive
            ? 'data-active:bg-sidebar-primary data-active:text-sidebar-primary-foreground overflow-x-hidden'
            : ''
        }
      >
        <div className="relative flex size-4 shrink-0 items-center justify-center">
          <img
            src={item.src}
            alt=""
            aria-hidden="true"
            className={`size-4 shrink-0 block mx-auto${isActive ? ' invert' : ''}`}
          />
        </div>
        <SidebarLabel className="flex items-center gap-2">
          {item.label}
        </SidebarLabel>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function SidebarWordmark() {
  const slides = useSidebarLabelMotion()
  const { opacity, clipPath } = slides ?? {}

  return (
    <motion.span
      style={{ opacity, clipPath }}
      className={cn(
        'LogoSynthos TextFucsia truncate text-lg tracking-wider',
        !slides && 'group-data-[collapsible=icon]:hidden',
      )}
    >
      Synthos
    </motion.span>
  )
}

export default function Sidebar() {
  const location = useLocation()

  return (
    <SidebarRoot collapsible="icon">
      <SidebarHeader>
        <div className="flex h-12 w-full items-center gap-2 overflow-hidden rounded-md p-2 transition-[width,height,padding] group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-0!">
          <img src={logoSynthos} alt="" aria-hidden="true" className="size-8 shrink-0" />
          <SidebarWordmark />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="Principal" className="contents">
          <SidebarGroup>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <MenuItem
                  key={item.to}
                  item={item}
                  isActive={isActivePath(location.pathname, item.to)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Explorar</SidebarGroupLabel>
            <SidebarMenu>
              {EXPLORAR_ITEMS.map((item) => (
                <MenuItem
                  key={item.to}
                  item={item}
                  isActive={isActivePath(location.pathname, item.to)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Tu biblioteca</SidebarGroupLabel>
            <SidebarMenu>
              {BIBLIOTECA_ITEMS.map((item) => (
                <MenuItem
                  key={item.to}
                  item={item}
                  isActive={isActivePath(location.pathname, item.to)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroup>

          <MisPlaylists />

          <CollabPlaylists />

          <MyRooms />
        </nav>
      </SidebarContent>

      <SidebarFooter>
        <ProfileSummary />
      </SidebarFooter>

      <SidebarRail />
    </SidebarRoot>
  )
}