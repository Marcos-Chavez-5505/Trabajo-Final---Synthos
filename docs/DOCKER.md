Cuándo leer este documento: tocás el compose, los Dockerfiles, las imágenes, las variables de entorno del contenedor, o necesitás migrar/sembrar la base desde Docker.

# Docker: backend + frontend

Esta dockerización empaqueta **dos artefactos de runtime**:

- **API Node** (Express + Socket.IO + Prisma).
- **Frontend compilado** (Vite → estáticos servidos con `serve`).

No es un entorno de desarrollo. No reemplaza `npm run dev` ni el hot reload: para desarrollar seguís usando el host. Docker reemplaza el **run** y el **build de producción**.

## Qué dockeriza y qué no

| Pieza | ¿Imagen? | Detalle |
|---|---|---|
| Código del backend | ✅ | `Backend/src` |
| Librerías del backend | ✅ | `node_modules` de producción (podado), `@prisma/client` generado |
| Schema, migraciones y seeds | ✅ presentes | Se copia `Backend/prisma` completo |
| JSON del seed | ✅ | `Backend/prisma/data/songs.json` |
| Frontend compilado | ✅ | Solo `Frontend/dist`; las librerías quedan bundleadas por Vite |
| `serve` | ✅ | Versión pinneada en `Frontend/Dockerfile` |
| `shared/` | ✅ compilado | Se consume como código fuente en el builder del frontend; no es una imagen aparte |
| Postgres | ❌ | El compose no lo crea: usa el Postgres del **host** en `5432` (puede ser el contenedor `SYNTHOS_POSTGRES` de `Backend/docker-compose.yml`) |
| pgAdmin | ❌ | Solo existe en `Backend/docker-compose.yml` (otro compose, para desarrollo) |
| `mobile/` (Expo) | ❌ | Se sigue corriendo en el host |
| nginx | ❌ | Se usa `serve -s dist` |

## Requisitos

- Docker + Compose v2.
- Postgres corriendo en el host, escuchando en `5432`. Puede ser el contenedor `SYNTHOS_POSTGRES` que levanta `Backend/docker-compose.yml`.
- `Backend/.env` con, como mínimo: `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL`, `JWT_SECRET`. `IMAGEKIT_PRIVATE_KEY` es opcional al arrancar: sin ella el server levanta y solo fallan las subidas de avatar/portada. **No viaja en el repo** (está en `.gitignore`): se crea copiando `Backend/.env.example`.
- No inventar valores: si falta una variable, el compose falla de forma explícita.

## Desde cero en otra máquina

`npm run docker:up` solo **no alcanza** en un clon limpio: faltan el `.env` (ignorado por git) y el Postgres. Orden completo:

```bash
# 1) Crear el .env y completar POSTGRES_*, DATABASE_URL y JWT_SECRET
cp Backend/.env.example Backend/.env        # PowerShell: Copy-Item
# editar Backend/.env

# 2) Levantar solo el Postgres del repo (lee Backend/.env automáticamente)
cd Backend
docker compose up -d db
cd ..

# 3) Schema + datos (contra el Postgres del host en 5432)
npm run docker:migrate
npm run docker:seed

# 4) App
npm run docker:up
```

Para una base nueva alcanza con que los tres `POSTGRES_*` coincidan entre sí:

```env
POSTGRES_USER=synthos
POSTGRES_PASSWORD=synthos
POSTGRES_DB=SYNTHOS_DB
DATABASE_URL=postgresql://synthos:synthos@localhost:5432/SYNTHOS_DB
JWT_SECRET=un-string-largo
```

- `DATABASE_URL` la usa el backend cuando corre en el host; dentro de Docker el compose la reemplaza por `host.docker.internal`.
- `IMAGEKIT_PRIVATE_KEY` solo hace falta para subir avatares y portadas de playlist.
- `PORT`, `NODE_ENV` y `FRONTEND_URL` no están en `.env.example`; el código usa `3000`, `development` y `http://localhost:5173`.
- Si vas a levantar también pgAdmin (`cd Backend && docker compose up -d`), completá `PGADMIN_DEFAULT_EMAIL` y `PGADMIN_DEFAULT_PASSWORD` en `.env`.

Si `docker:migrate` falla con `connection refused`, el Postgres todavía no terminó de arrancar: repetí el comando o comprobá desde `Backend/` con `docker compose exec db pg_isready -U <POSTGRES_USER>`.

> El Postgres de `Backend/docker-compose.yml` es un contenedor más de Docker, pero **otro proyecto de Compose**: `npm run docker:down` no lo baja. Para bajarlo: `cd Backend && docker compose down`. Nunca uses `down -v` si querés conservar los datos: borra el volumen de datos (`pgdata` en el compose).

## Comandos (desde la raíz)

```bash
npm run docker:build     # construye backend y frontend
npm run docker:up        # levanta backend + frontend (rebuild incluido)
npm run docker:logs      # sigue los logs del backend
npm run docker:down      # baja los contenedores
npm run docker:migrate   # aplica migraciones pendientes (perfil tools)
npm run docker:seed      # puebla la base (idempotente, perfil tools)
```

Equivalentes sin npm:

```bash
docker compose --env-file Backend/.env build
docker compose --env-file Backend/.env up -d --build
docker compose --env-file Backend/.env down
docker compose --env-file Backend/.env --profile tools run --rm migrate
docker compose --env-file Backend/.env --profile tools run --rm seed
```

## Variables y puertos

| Variable | Dónde se usa | Nota |
|---|---|---|
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Interpolación del compose | No las toma del `env_file:` del servicio. Hay que pasar `--env-file Backend/.env` (o definirlas en un `.env` junto al compose) |
| `DATABASE_URL` | Contenedor | El compose la pisa para apuntar a `host.docker.internal:5432`; el valor de `Backend/.env` apunta a `localhost` y no sirve dentro del contenedor |
| `FRONTEND_URL` | Socket.IO del backend | Si no está definida, el código usa `http://localhost:5173`. Para túneles u otros orígenes, agregarla a `Backend/.env` |
| `VITE_API_URL` | Build del frontend | Se hornea en build time. Default: `http://localhost:3000/api` |
| `PORT` | Backend | Default `3000` |
| `ROOM_*` | Backend | Presencia, pausa, expulsión, caché y debounce de salas. Tienen default; ver `Backend/.env.example` |
| `SYNTHOS_DOWNLOAD_TOKEN` | Backend | Token de Expo/EAS para `GET /api/app/apk`; sin él ese endpoint responde 500 |
| `SYNTHOS_EAS_PROJECT_DIR` | Backend | Ruta al proyecto Expo desde la que corre `eas-cli`; default `<raíz>/mobile` |

Puertos publicados:

- Backend: `3000`.
- Frontend: `5173`.
- Postgres: **no** lo publica este compose; es el del host en `5432` (por ejemplo, el contenedor `SYNTHOS_POSTGRES` de `Backend/docker-compose.yml`, que publica `5432`).

### La trampa de `env_file`

`env_file` inyecta variables **dentro del contenedor**, pero Compose **no** las usa para interpolar `${...}` en el propio archivo. Por eso:

```bash
# INCORRECTO: falla con "falta POSTGRES_USER" (o deja la URL vacía)
docker compose up

# CORRECTO
docker compose --env-file Backend/.env up
# o
npm run docker:up
```

Ojo: `docker compose config` imprime los valores de `env_file` en claro. No compartas esa salida.

## Base de datos: migraciones y seed

La imagen final del backend **no tiene el CLI de Prisma** (se poda para reducir tamaño) ni copia `prisma.config.ts`. Por eso las migraciones y el seed corren en contenedores de un solo uso que reutilizan la etapa `builder`, donde sí están `prisma`, `prisma.config.ts` y los seeds.

**Base nueva o con migraciones pendientes:**

```bash
npm run docker:migrate
npm run docker:seed
```

**Base existente que ya tiene `room_kicked`** (creada a mano o con `db push`). La migración `20261120095925_add_room_kicked` no es idempotente:

```bash
docker compose --env-file Backend/.env --profile tools run --rm migrate \
  npx prisma migrate resolve --applied 20261120095925_add_room_kicked
npm run docker:migrate
```

**Datos del seed:**

- `Backend/prisma/data/songs.json` (catálogo de artistas, álbumes, canciones, géneros, moods y letras).
- `Backend/prisma/seed.js` → catálogo.
- `Backend/prisma/seedRooms.js` → salas y calificaciones de prueba.
- `Backend/prisma/seedUsers.js` → usuarios, favoritos, playlists y membresías.

El orden y la idempotencia están definidos en `prisma.config.ts`. Los tres scripts viajan dentro de la imagen del backend, pero **no se ejecutan solos**: el `CMD` es únicamente `node Backend/src/index.js`.

## Cambiar la URL del frontend

`VITE_API_URL` se reemplaza en **build time**, no en runtime. Para apuntar a otra IP/host hay que reconstruir:

```bash
VITE_API_URL=http://192.168.1.50:3000/api npm run docker:build
```

## Mobile (no dockerizado)

### Por qué no está dockerizado

- **El runtime es el teléfono, no un servidor.** Docker empaqueta procesos Linux; una app Expo/React Native se compila a APK/IPA y corre en Android/iOS. No existe un `docker run` de un APK.
- **El desarrollo depende del dispositivo y de la red local.** `expo start` levanta Metro y el teléfono se conecta por LAN o túnel; dentro de un contenedor, el teléfono no llega al `localhost` del contenedor. Cámara, sensores, notificaciones y almacenamiento seguro viven en el teléfono.
- **El build nativo ya tiene su camino.** `mobile/` usa Expo SDK 58, tiene `android/` y `eas.json`; el build y firmado oficial es EAS Build (nube) o `npx expo run:android` con Android Studio. Meter JDK + Android SDK + Gradle en una imagen pesa varios GB y no permite correr el emulador con aceleración en Docker Desktop (Windows/Mac).
- **La reproducibilidad ya está cubierta** por el lockfile de la raíz, las versiones pinneadas de Expo y `npx expo install`; un contenedor no agrega nada.
- **El compose ni siquiera copia `mobile/`**: solo usa `mobile/package.json` para resolver el workspace en `npm ci`. Nada de la app termina en las imágenes.

Si en algún momento se quiere containerizar *algo* de mobile, lo razonable sería el build del APK en CI (Linux + JDK + Android SDK) o el servidor de Metro con `--tunnel`; ninguno reemplaza al dispositivo ni al emulador. Para este proyecto, EAS + host es más simple.

La app Expo se sigue corriendo en el host:

```bash
npm install            # o npm install dentro de mobile/
npx expo install       # para dependencias compatibles con Expo
npx expo start
```

Para que el APK/Expo Go llegue a la API, apuntá a `http://<IP_LOCAL_DE_LA_PC>:3000/api`. Si además usa Socket.IO, agregá ese origen en `FRONTEND_URL` dentro de `Backend/.env`.

> [!WARNING]
> `GET /api/app/apk` **no funciona dentro de la imagen Docker**: el runtime no copia `mobile/`
> ni `eas-cli`. Para probar la descarga, corré el backend en el host o montá el proyecto Expo
> y seteá `SYNTHOS_EAS_PROJECT_DIR`. Fuera de eso, el resto de la API no depende de mobile.

## Contenido de las imágenes

- **Backend:** `CMD ["node", "Backend/src/index.js"]`, escucha en `0.0.0.0:3000`. Usuario `node`. Incluye `Backend/src`, `Backend/prisma` y las dependencias de producción podadas.
- **Frontend:** `CMD ["serve", "-s", "dist", "-l", "5173"]`, usuario `node`. Solo `dist/` + `serve@14.2.8`; sin código fuente ni `node_modules`.

Tamaños de referencia del último build: backend ~421 MB, frontend ~251 MB.

## Limitaciones conocidas

- **Poda manual de dependencias** (`Backend/Dockerfile`): es lo que baja la imagen de ~950 MB a ~420 MB, pero es frágil ante cambios de Prisma o de sus dependencias. Si aparece un `Cannot find module` en runtime, revisar esa lista.
- **`deps` instala con `--ignore-scripts`** para no descargar los engines de Prisma. `bcrypt` (el único nativo que se usa en runtime) se copia ya compilado desde `builder`. El `builder` instala `openssl` para que `migrate`/`seed` detecten libssl.
- **Un solo backend**: el estado de salas (presencia, playback, votos) vive en memoria del proceso. No escalar a más de una réplica.
- **Postgres en el host**: `host.docker.internal` funciona en Docker Desktop; en Linux lo resuelve el `extra_hosts` del compose, pero el Postgres debe aceptar conexiones desde la red de Docker.
- **`dotenv` es devDependency** y se copia a mano al runtime porque el código lo requiere. Si se mueve a `dependencies`, quitar ese `COPY` del Dockerfile.
- **No hay secretos en la imagen**: el `.dockerignore` de la raíz excluye `**/.env` y `**/.env.*`. El `ARG DATABASE_URL` del build es solo un placeholder.

## Troubleshooting

- **`required variable POSTGRES_USER is missing a value`** → falta `--env-file Backend/.env` (o `npm run docker:*`).
- **`Bind for 0.0.0.0:5432 failed`** → ya hay un Postgres (nativo o contenedor) usando `5432`. Elegí uno: o el de `Backend/docker-compose.yml` o el local, no ambos.
- **`prisma: not found` dentro del contenedor** → es esperado en la imagen final. Usá los servicios `migrate`/`seed`.
- **El frontend llama a `localhost` desde otro dispositivo** → `VITE_API_URL` quedó horneada para localhost; reconstruir con la IP correcta.
- **Socket.IO rechaza el origen** → definir `FRONTEND_URL` en `Backend/.env` con el origen real.

## Archivos

- `docker-compose.yml` (raíz): backend, frontend y servicios `migrate`/`seed` bajo el perfil `tools`.
- `Backend/docker-compose.yml`: Postgres (`SYNTHOS_POSTGRES`, publica `5432`) + pgAdmin (`8080`); es otro proyecto de Compose, para desarrollo.
- `Backend/Dockerfile`: 3 etapas (`builder`, `deps`, runtime).
- `Frontend/Dockerfile`: 2 etapas (build con Vite, runtime con `serve`).
- `.dockerignore` (raíz): el único activo; ambos builds usan el contexto de la raíz.
