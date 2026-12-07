# Backend — SYNTHOS

API REST para la aplicacion de musica social. Construido con Express, Prisma y PostgreSQL, con sincronizacion en tiempo real mediante Socket.IO.

## Stack Tecnologico

- **Runtime**: Node.js (CommonJS)
- **Framework**: Express
- **ORM/DB**: Prisma + PostgreSQL
- **Real-time**: Socket.IO (server + client)
- **Imaging**: @imagekit/nodejs
- **Authentication**: JWT (jsonwebtoken), bcrypt, bcryptjs

## Endpoints API Principales

| Recurso | Prefijo |
|---|---|
| Canciones | /api/songs |
| Canciones (id) | /api/songs/:id |
| Canciones (letra) | /api/songs/:id/lyrics |
| Playlists | /api/playlists |
| Playlists (con canciones) | /api/playlists/:id/songs |
| Usuarios | /api/users |
| Usuarios (follow) | /api/users/:id/follow |
| Salas | /api/rooms |
| Salas (members) | /api/rooms/:id/members |
| Salas (vote-skip) | /api/rooms/:id/vote-skip |
| Auth | /api/auth |
| App (APK) | /api/app/apk |

Consultar `docs/ESPECIFICACIONES-BACKEND.md` para el contrato canonico (request/response/errores con curl).

### Descarga del APK

`GET /api/app/apk` redirige (302) al APK del ultimo build `finished` de Android en EAS.
El resultado se cachea 5 minutos en memoria y requiere `SYNTHOS_DOWNLOAD_TOKEN` en `.env`
(se mapea a `EXPO_TOKEN` solo al invocar `eas-cli`).

- `302` con `Location` apuntando al artefacto.
- `404 APK_NOT_FOUND` si todavia no hay builds.
- `500 APK_DOWNLOAD_UNAVAILABLE` si EAS falla o el token es invalido (el detalle queda en el log).

El comando se ejecuta desde `mobile/` porque `eas build:list` resuelve el proyecto por el
`app.json` del directorio de trabajo. `SYNTHOS_EAS_PROJECT_DIR` permite cambiar esa ruta.

## Variables de Entorno

Copiar `.env.example` a `.env` y completar:

```env
DATABASE_URL=postgresql://...
JWT_SECRET=...
PORT=3000
NODE_ENV=development
```

Las salas usan además las variables `ROOM_*` (gracia de presencia, pausa por anfitriona
ausente, expulsión por inactividad, TTL de géneros y debounce de tarjetas). Están
documentadas con sus defaults en `.env.example`.

## Docker

El compose de la raíz levanta **backend + frontend** (no la base) y usa el Postgres
del host en `5432`. Para migrar y sembrar hay servicios de un solo uso con perfil
`tools` que reutilizan la etapa `builder` (que sí tiene el CLI de Prisma).

Desde la raíz:

```bash
npm run docker:build
npm run docker:up
npm run docker:migrate   # base nueva o migraciones pendientes
npm run docker:seed      # idempotente
npm run docker:down
```

Detalle, variables y troubleshooting: `docs/DOCKER.md`.

`Backend/docker-compose.yml` sigue existiendo para levantar un Postgres + pgAdmin
locales; es un flujo separado del compose de la raíz.

En un clon limpio, primero creá `Backend/.env` desde `Backend/.env.example` y levantá
la base; después migrá y sembrá:

```bash
cp Backend/.env.example Backend/.env   # completar POSTGRES_* y JWT_SECRET
cd Backend && docker compose up -d db && cd ..
npm run docker:migrate && npm run docker:seed
```

Ese Postgres (`SYNTHOS_POSTGRES`) queda fuera del compose de la raíz: `npm run docker:down`
no lo baja. Paso a paso completo en `docs/DOCKER.md`.

## Base de datos y migraciones

El proyecto usa Prisma **7.10** con migraciones versionadas en `prisma/migrations/`.
La configuración (schema, migrations y seed) vive en `prisma.config.ts`. Esta versión
ya no acepta `--shadow-database-url` ni `--to-schema-datamodel` en `prisma migrate diff`.

**Base nueva** (solo migraciones, sin datos):

```bash
cd Backend
docker compose up -d
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

> Desde la raíz, el mismo flujo contra el Postgres del host es
> `npm run docker:migrate` + `npm run docker:seed` (ver `docs/DOCKER.md`).

**Base existente que ya tiene `room_kicked`** (creada a mano o con `db push`). La migración
`20261120095925_add_room_kicked` no es idempotente: hay que marcarla como aplicada antes de seguir.

```bash
cd Backend
npx prisma generate
npx prisma migrate resolve --applied 20261120095925_add_room_kicked
npx prisma migrate deploy
```

**Base existente sin `room_kicked`**:

```bash
cd Backend
npx prisma generate
npx prisma migrate deploy
```

> [!WARNING]
> No usar `prisma migrate dev` sobre bases con tablas creadas a mano. Detecta el desfase entre el
> schema y la base y propone un reset que **borra los datos**. `migrate dev` queda solo para crear
> migraciones nuevas en una base de desarrollo ya sincronizada. Para aplicar migraciones usar
> `migrate deploy`; para registrar a mano una migración ya presente, `migrate resolve --applied`.

## Socket.IO

Sala sincronizada requiere backend Node persistente (estado en memoria). Handshake con JWT. Ver `services/socketService.js` en `shared/`.

## Scripts disponibles

| Script | Descripcion |
|---|---|
| `npm run dev` | Inicia con nodemon (NODE_ENV=development) |
| `npm run start` | Produccion con node |
| `npm run vercel-build` | `prisma generate` para despliegue |

## Notas

- El backend es un workspace de la raíz: no tiene lockfile propio. El único lockfile es el de la raíz.
- La sincronizacion de salas exige un **backend Node persistente**; el estado de reproduccion y votos vive en memoria del proceso.
- Si se despliega en Vercel u otro serverless, hay que migrar la sincronizacion a polling o a un servicio externo tipo Ably/Pusher.