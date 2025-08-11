FROM oven/bun:1.2.20

WORKDIR /app

# Copy package files
COPY package.json bun.lockb* ./

# Install dependencies
RUN bun install --production --frozen-lockfile

# Copy source code
COPY . .

EXPOSE 18080
CMD ["bun", "run", "server.ts"]
