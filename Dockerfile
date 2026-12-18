# Purple Aura website.
#
#   docker compose up --build -d        → http://localhost:8080
#
# Targets:
#   web  nginx serving the live site from the `site` volume (SITE_DIR/current);
#        proxies /api/ to the api service.
#   api  Node service: contact form (Brevo), admin API, and the publisher that
#        rebuilds the site when content is published from /admin/content.
#        It carries the site source and build tools for that reason.
#        Enquiries and content drafts live in /srv/data (a named volume).

FROM node:26-alpine AS build
WORKDIR /app
RUN npm install -g pnpm@10.33.4
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM build AS api
ENV NODE_ENV=production PORT=3000 DATA_DIR=/srv/data SITE_DIR=/srv/site SOURCE_DIR=/app
# Source stays read-only for the service; only what a build writes is writable.
# build/client stays root-owned: it is the pristine code-default site.
RUN mkdir -p /srv/data /srv/site /app/.publish /app/.react-router /app/node_modules/.vite-temp \
 && chown node:node /srv/data /srv/site /app/.publish /app/node_modules /app/node_modules/.vite-temp \
 && chown -R node:node /app/.react-router
USER node
EXPOSE 3000
# Healthy once the live site is in place (nginx waits for this).
HEALTHCHECK --interval=30s --timeout=3s --start-period=120s --start-interval=2s \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1
CMD ["node", "server/index.mjs"]

FROM nginx:1.29-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
