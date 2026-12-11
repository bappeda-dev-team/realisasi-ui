FROM node:22-alpine AS base

# ==========================================
# BUILD
# ==========================================
FROM base AS builder

WORKDIR /app

COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./

RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm install --frozen-lockfile; \
  else echo "Lockfile not found" && exit 1; \
  fi

COPY src ./src
COPY public ./public
COPY next.config.ts .
COPY tsconfig.json .
COPY postcss.config.mjs .

# ==========================================
# BUILD TIME ENVIRONMENT VARIABLES
# ==========================================
ARG NEXT_PUBLIC_API_ACCESS_TOKEN
ARG NEXT_PUBLIC_API_KEPEGAWAIAN
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_APP_NAME
ARG NEXT_PUBLIC_AUTH_URL
ARG NEXT_PUBLIC_CLIENT_NAME
ARG NEXT_PUBLIC_LOGO_URL

ENV NEXT_PUBLIC_API_ACCESS_TOKEN=${NEXT_PUBLIC_API_ACCESS_TOKEN} \
    NEXT_PUBLIC_API_KEPEGAWAIAN=${NEXT_PUBLIC_API_KEPEGAWAIAN} \
    NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} \
    NEXT_PUBLIC_APP_NAME=${NEXT_PUBLIC_APP_NAME} \
    NEXT_PUBLIC_AUTH_URL=${NEXT_PUBLIC_AUTH_URL} \
    NEXT_PUBLIC_CLIENT_NAME=${NEXT_PUBLIC_CLIENT_NAME} \
    NEXT_PUBLIC_LOGO_URL=${NEXT_PUBLIC_LOGO_URL}

ENV NEXT_TELEMETRY_DISABLED=1

RUN \
  if [ -f yarn.lock ]; then yarn build; \
  elif [ -f package-lock.json ]; then npm run build; \
  elif [ -f pnpm-lock.yaml ]; then pnpm build; \
  else exit 1; \
  fi

# ==========================================
# PRODUCTION
# ==========================================
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=8080 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

RUN mkdir -p .next/cache && \
    chown -R nextjs:nodejs .next

USER nextjs

EXPOSE 8080

CMD ["node", "server.js"]
