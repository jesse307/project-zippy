## Multi-stage Dockerfile for Project Zippy
# Stage 1: build the React client
FROM node:20-alpine AS builder
WORKDIR /app

# copy client sources
COPY client/package.json client/vite.config.js client/index.html client/src ./client/
COPY client/ ./client/

WORKDIR /app/client
# use legacy-peer-deps to avoid dev peer conflicts during build
RUN npm install --legacy-peer-deps --no-audit --no-fund && npm run build

# Stage 2: production server image
FROM node:20-alpine AS runner
WORKDIR /app

# copy server package manifest and install only production deps
COPY package.json package-lock.json* ./
RUN npm install --production --no-audit --no-fund

# copy server source
COPY src ./src

# copy built client from builder
COPY --from=builder /app/client/dist ./public

EXPOSE 3000
ENV NODE_ENV=production

CMD ["node", "src/index.js"]
