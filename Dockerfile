# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app

ARG PUBLIC_SUPABASE_URL=http://localhost:54321
ARG PUBLIC_SUPABASE_ANON_KEY=placeholder

ENV PUBLIC_SUPABASE_URL=${PUBLIC_SUPABASE_URL}
ENV PUBLIC_SUPABASE_ANON_KEY=${PUBLIC_SUPABASE_ANON_KEY}
# Private env vars used in server routes via $env/static/private
# These are baked at build time — the Docker image is environment-specific.
# Post-MVP: migrate to $env/dynamic/private for runtime injection.
ARG EQP_API_URL=http://localhost:3000
ENV EQP_API_URL=${EQP_API_URL}
ENV EQP_ENV=production
ENV EQP_SERVICE_NAME=eqp-portal

COPY package*.json ./
# Remove @eqp/shared file: reference that can't resolve in Docker
# The portal doesn't import from @eqp/shared — it has its own API client
RUN sed -i '/@eqp\/shared/d' package.json
RUN npm install --legacy-peer-deps

COPY svelte.config.js vite.config.ts tsconfig.json ./
COPY tailwind.config.js postcss.config.js ./
COPY src ./src
COPY static ./static
RUN npx svelte-kit sync && npm run build

# Stage 2: Production
FROM node:20-alpine AS production

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

COPY --from=builder /app/build ./build
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules

# No secrets — server-side vars injected at runtime
# PUBLIC_ vars baked at build time (see ARGs above)

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:3000/ || exit 1

USER appuser

CMD ["node", "build"]
