# Production image: build the SPA, serve it with nginx.
# Build args: VITE_API_URL (browser-visible API base), VITE_APP_BASE_PATH ("/" or /genapp/<slug>/).
# The CtrlC gateway strips the public base path before forwarding, so nginx serves the build at
# its internal root while the built asset and router URLs keep the public base path.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=""
ARG VITE_APP_BASE_PATH="/"
ARG VITE_DEFAULT_LOCALE="th"
ENV VITE_API_URL=$VITE_API_URL \
    VITE_APP_BASE_PATH=$VITE_APP_BASE_PATH \
    VITE_DEFAULT_LOCALE=$VITE_DEFAULT_LOCALE \
    VITE_ENABLE_MOCK=false
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
