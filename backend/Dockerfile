# Stage 1: Install dependencies
FROM node:22-bookworm-slim AS dependencies

WORKDIR /app

COPY package*.json ./

RUN npm ci


# Stage 2: Install production dependencies
FROM node:22-bookworm-slim AS production-dependencies

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev


# Stage 3: Production runtime
FROM node:22-bookworm-slim AS runtime

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY --from=production-dependencies /app/node_modules ./node_modules

COPY --chown=node:node . .

RUN mkdir -p /app/uploads \
    && chown -R node:node /app/uploads

USER node

EXPOSE 3000

CMD ["npm", "start"]
