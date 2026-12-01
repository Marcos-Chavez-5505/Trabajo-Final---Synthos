# ============================================================
# ETAPA 1: builder
# El frontend es un workspace del monorepo, así que el contexto de
# build es la raíz: de ahí salen el package-lock.json y el código
# de @synthos/shared, que se consume como código fuente.
# Se instalan las dependencias del workspace Frontend y compila Vite.
# ============================================================
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY Backend/package.json ./Backend/
COPY Frontend/package.json ./Frontend/
COPY shared/package.json ./shared/
COPY mobile/package.json ./mobile/

# AJUSTADO: Frontend no tiene package-lock.json propio; el lockfile
# es el de la raíz, que cubre los cuatro workspaces.
RUN npm ci --workspace=./Frontend

COPY shared ./shared
COPY Frontend ./Frontend

# AJUSTADO: Vite reemplaza VITE_API_URL en build time, no en runtime.
# El socket se deriva de esta misma URL quitando el sufijo /api.
ARG VITE_API_URL=http://localhost:3000/api
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build --workspace=./Frontend

# ============================================================
# ETAPA 2: runtime
# Imagen mínima: solo sirve dist/ con `serve`, sin nginx. El flag
# -s mantiene el fallback de SPA que necesita React Router.
# No incluye Vite, devDependencies ni código fuente.
# ============================================================
FROM node:22-alpine
WORKDIR /app

RUN npm i -g serve@14.2.8 && npm cache clean --force

COPY --from=builder /app/Frontend/dist ./dist

USER node
EXPOSE 5173
CMD ["serve", "-s", "dist", "-l", "5173"]
