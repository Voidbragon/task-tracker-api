FROM node:26.13.1-alpine3.24 AS base
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false

FROM base AS dependencies
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS tools
COPY tsconfig.json tsconfig.build.json nest-cli.json vitest.config.ts .prettierrc .oxlintrc.json ./
COPY src ./src
COPY test ./test

FROM tools AS build
RUN npm run build

FROM base AS runtime
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
RUN mkdir storage && chown node:node storage
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=5 \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.APP_PORT ?? 3000}/api/health`).then((response) => process.exit(response.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/main.js"]
