# ─────────────────────────────────────────────────────────────────────────────
# Stage 1 — Builder
# Installs all dependencies (including devDeps) and compiles TypeScript
# ─────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

# Copy manifests first to leverage Docker layer caching
COPY package*.json ./

# Install ALL dependencies (dev included) needed for the build
RUN npm ci

# Copy the rest of the source
COPY . .

# Compile TypeScript → dist/index.js via esbuild (defined in package.json "build")
RUN npm run build

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2 — Runner
# Lean production image: only the compiled bundle + production dependencies
# ─────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS runner

# Install dumb-init for proper signal handling (PID 1 problem)
RUN apk add --no-cache dumb-init

ENV NODE_ENV=production

WORKDIR /app

# Copy only the manifests and install production dependencies
COPY package*.json ./
RUN npm ci --omit=dev

# Copy the compiled bundle from builder stage
COPY --from=builder /app/dist ./dist

# Create a non-root user for security best practices
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

# Expose the application port
EXPOSE 3000

# Use dumb-init as PID 1 to handle signals correctly
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "--env-file=.env", "dist/index.js"]
