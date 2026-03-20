FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .
# PUBLIC_ env vars must exist at build time — they're inlined into the client bundle
COPY .env.docker .env
RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/build build/
COPY --from=builder /app/package.json .
COPY --from=builder /app/node_modules node_modules/

EXPOSE 3000

ENV PORT=3000

CMD ["node", "build"]
