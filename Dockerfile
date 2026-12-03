FROM node:26.13.1-alpine3.24
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json tsconfig.build.json nest-cli.json vitest.config.ts .prettierrc .oxlintrc.json ./
COPY src ./src
COPY test ./test
RUN npm run build && mkdir storage && chown -R node:node /app
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=60s --retries=5 \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.APP_PORT ?? 3000}/api/health`).then((response) => process.exit(response.ok ? 0 : 1), () => process.exit(1))"]
CMD ["sh", "-c", "npm run build && npm run migration:run && exec node dist/main.js"]
