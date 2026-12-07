# Builds the static web app and serves it with nginx (unprivileged, port 8080).

FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable

# Install dependencies first so this layer is cached until a manifest changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY packages/core/package.json packages/core/
RUN pnpm install --frozen-lockfile

COPY . .
# The commit the image is built from, shown in the app footer.
ARG GIT_SHA=""
ENV GIT_SHA=$GIT_SHA
RUN pnpm --filter @voron-builder/web build

FROM nginxinc/nginx-unprivileged:alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
