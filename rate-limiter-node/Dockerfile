FROM node:24.5.0-bookworm

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install all dependencies (including dev dependencies for building)
RUN npm ci

# Copy source code
COPY . .

# Build TypeScript to JavaScript
RUN npm run build

# Remove dev dependencies after building
RUN npm ci --omit=dev --ignore-scripts

EXPOSE 18080
CMD ["node", "dist/server.js"]
