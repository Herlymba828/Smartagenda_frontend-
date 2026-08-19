FROM node:20-alpine AS deps

WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install

FROM node:20-alpine AS builder
WORKDIR /usr/src/app
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY package*.json ./
COPY tsconfig*.json ./
COPY angular.json ./
COPY src ./src
RUN npm run build

FROM nginx:stable-alpine AS runner
WORKDIR /usr/share/nginx/html
RUN rm -rf ./*

# Copy built Angular app into nginx document root
COPY --from=builder /usr/src/app/dist/smartagenda-frontend/browser/ .

# SPA fallback + reverse proxy /api -> backend
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
