# syntax=docker/dockerfile:1.7
FROM node:20.19.5-alpine3.21 AS development
WORKDIR /workspace
RUN chown node:node /workspace
USER node
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node apps/api/package.json apps/api/package.json
COPY --chown=node:node apps/web/package.json apps/web/package.json
RUN npm ci
COPY --chown=node:node apps/api apps/api
EXPOSE 3000
CMD ["npm", "run", "start:dev", "-w", "@boilerplate/api"]

FROM development AS build
RUN npm run build -w @boilerplate/api

FROM node:20.19.5-alpine3.21 AS production-dependencies
WORKDIR /workspace
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm ci --omit=dev --workspace @boilerplate/api

FROM node:20.19.5-alpine3.21 AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=production-dependencies --chown=node:node /workspace/node_modules ./node_modules
COPY --from=build --chown=node:node /workspace/apps/api/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health/liveness || exit 1
CMD ["node", "dist/main.js"]
