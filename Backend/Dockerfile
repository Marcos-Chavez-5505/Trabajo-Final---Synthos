# ============================================================
# ETAPA 1: builder — dev deps + prisma generate
# AJUSTADO: va primero para que la etapa deps pueda copiar el
# cliente generado y podar las dependencias que ya no se usan.
# ============================================================
FROM node:22-bookworm-slim AS builder
WORKDIR /app
# AJUSTADO: Prisma necesita openssl para detectar libssl en migrate/seed
# (los servicios "tools" usan esta etapa). El runtime final no lo necesita.
RUN apt-get update -y \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY Backend/package.json ./Backend/
COPY shared/package.json ./shared/
COPY mobile/package.json ./mobile/
COPY Frontend/package.json ./Frontend/
RUN npm ci --workspace=./Backend
COPY Backend/prisma ./Backend/prisma
COPY Backend/prisma.config.ts ./Backend/
WORKDIR /app/Backend

# AJUSTADO: prisma.config.ts resuelve env("DATABASE_URL") al cargarse.
# Valor solo de build; la URL real se pasa en runtime desde compose.
ARG DATABASE_URL=postgresql://placeholder:placeholder@localhost:5432/placeholder
ENV DATABASE_URL=$DATABASE_URL
RUN npx prisma generate

# ============================================================
# ETAPA 2: deps — dependencias de producción, ya podadas
# ============================================================
FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY Backend/package.json ./Backend/
# AJUSTADO: --ignore-scripts evita que @prisma/engines descargue binarios en
# esta etapa (el runtime no los usa y la descarga es frágil). Los scripts
# nativos que sí hacen falta se reponen más abajo desde el builder.
RUN npm ci --omit=dev --ignore-scripts --workspace=./Backend && npm cache clean --force

# AJUSTADO: el @prisma/client sin generar arrastra prisma/typescript/react-dom.
# Se reemplaza por el cliente generado y se podan esos árboles en esta misma
# etapa, antes de copiar node_modules a la imagen final.
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client
RUN npm prune --omit=dev --workspace=./Backend && npm cache clean --force \
    && rm -rf node_modules/prisma \
       node_modules/typescript \
       node_modules/react-dom \
       node_modules/@types/react-dom \
       node_modules/effect \
       node_modules/@electric-sql \
       node_modules/valibot \
       node_modules/elkjs \
       node_modules/@radix-ui \
       node_modules/@prisma/dev \
       node_modules/@prisma/config \
       node_modules/@prisma/engines \
       node_modules/@prisma/fetch-engine \
       node_modules/@prisma/get-platform \
       node_modules/@prisma/query-plan-executor \
       node_modules/@prisma/streams-local \
       node_modules/@prisma/studio-core \
       node_modules/@types \
       node_modules/@visx \
       node_modules/remeda \
       node_modules/fast-check \
       node_modules/jiti \
       node_modules/csstype \
    && find node_modules/@prisma/client/runtime -type f -name '*mysql*' -delete \
    && find node_modules/@prisma/client/runtime -type f -name '*sqlite*' -delete \
    && find node_modules/@prisma/client/runtime -type f -name '*sqlserver*' -delete \
    && find node_modules/@prisma/client/runtime -type f -name '*cockroachdb*' -delete

# AJUSTADO: deps instala con --ignore-scripts; bcrypt es el único nativo que se
# usa en runtime, así que se copia el binario ya compilado en el builder.
COPY --from=builder /app/node_modules/bcrypt ./node_modules/bcrypt

COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# ============================================================
# ETAPA 3: runtime — solo lo necesario, sin reinstalar nada
# ============================================================
FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules

# AJUSTADO: dotenv se requiere en runtime pero es devDependency.
COPY --from=builder /app/node_modules/dotenv ./node_modules/dotenv

# Código y schema
COPY --from=builder /app/Backend/prisma ./Backend/prisma
COPY Backend/src ./Backend/src
COPY Backend/package.json ./Backend/

USER node
EXPOSE 3000
CMD ["node", "Backend/src/index.js"]
