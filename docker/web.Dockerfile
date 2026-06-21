# syntax=docker/dockerfile:1.7
FROM node:20.19.5-alpine3.21 AS development
WORKDIR /workspace
RUN chown node:node /workspace
USER node
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node apps/api/package.json apps/api/package.json
COPY --chown=node:node apps/web/package.json apps/web/package.json
RUN npm ci
COPY --chown=node:node apps/web apps/web
EXPOSE 8080
CMD ["npm", "start", "-w", "@boilerplate/web", "--", "--host", "0.0.0.0", "--port", "8080", "--poll", "1000"]

FROM development AS build
RUN npm run build -w @boilerplate/web

FROM nginxinc/nginx-unprivileged:1.27.4-alpine3.21 AS runtime
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=101:101 /workspace/apps/web/dist/web/browser /usr/share/nginx/html
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
