# ─────────────────────────────────────────────────────────────────────────────
# MacFlow Site — production-образ (Next.js standalone).
#
# Сборка:
#   docker build -t macflow-site \
#     --build-arg NEXT_OUTPUT=standalone \
#     --build-arg NEXT_PUBLIC_API_BASE_URL=https://api.example.com \
#     .
#
# Публичные NEXT_PUBLIC_* вшиваются в бандл на этапе build. Серверные
# переменные (SITE_ACCESS_*, AUTH_SECRET) передаются контейнеру в runtime.
# ─────────────────────────────────────────────────────────────────────────────

FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production

# Build-time переменные. Значения по умолчанию безопасны для сборки,
# но для production их нужно передать явно (см. docker-compose.prod.yml).
ARG NEXT_OUTPUT=standalone
ARG NEXT_PUBLIC_USE_MOCK_DATA=false
ARG NEXT_PUBLIC_API_BASE_URL=
ARG NEXT_PUBLIC_S3_BASE_URL=
ARG NEXT_PUBLIC_CDN_BASE_URL=
ARG NEXT_PUBLIC_PAYMENT_PROVIDER=sandbox
ARG NEXT_PUBLIC_LEGAL_SELLER=
ARG NEXT_PUBLIC_LEGAL_INN=
ARG NEXT_PUBLIC_LEGAL_ADDRESS=
ARG NEXT_PUBLIC_LEGAL_EMAIL=
ARG NEXT_PUBLIC_LEGAL_DOMAIN=
ARG NEXT_PUBLIC_YM_ID=
ARG NEXT_PUBLIC_GA_ID=

ENV NEXT_OUTPUT=$NEXT_OUTPUT \
    NEXT_PUBLIC_USE_MOCK_DATA=$NEXT_PUBLIC_USE_MOCK_DATA \
    NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_S3_BASE_URL=$NEXT_PUBLIC_S3_BASE_URL \
    NEXT_PUBLIC_CDN_BASE_URL=$NEXT_PUBLIC_CDN_BASE_URL \
    NEXT_PUBLIC_PAYMENT_PROVIDER=$NEXT_PUBLIC_PAYMENT_PROVIDER \
    NEXT_PUBLIC_LEGAL_SELLER=$NEXT_PUBLIC_LEGAL_SELLER \
    NEXT_PUBLIC_LEGAL_INN=$NEXT_PUBLIC_LEGAL_INN \
    NEXT_PUBLIC_LEGAL_ADDRESS=$NEXT_PUBLIC_LEGAL_ADDRESS \
    NEXT_PUBLIC_LEGAL_EMAIL=$NEXT_PUBLIC_LEGAL_EMAIL \
    NEXT_PUBLIC_LEGAL_DOMAIN=$NEXT_PUBLIC_LEGAL_DOMAIN \
    NEXT_PUBLIC_YM_ID=$NEXT_PUBLIC_YM_ID \
    NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

# standalone уже содержит server.js и только нужные node_modules.
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3000/ru').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
