FROM oven/bun:1.5.0-alpine AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY src ./src
RUN bun run build

FROM alpine:3.24
RUN apk --no-cache add libgcc libstdc++ \
    && addgroup -g 1000 bun \
    && adduser -u 1000 -G bun -s /bin/sh -D bun
WORKDIR /app
COPY --from=build --chown=bun:bun /app/dist/index ./index
ENV PORT=3000
EXPOSE 3000
USER bun
CMD ["./index"]
