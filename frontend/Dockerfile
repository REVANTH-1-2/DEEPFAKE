# Stage 1: Build React static assets
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json tsconfig.json vite.config.ts postcss.config.js tailwind.config.js index.html ./
RUN npm install --legacy-peer-deps
COPY src ./src
RUN npm run build

# Stage 2: Serve React via Nginx
FROM nginx:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
