# ─── Stage 1: Dependency Install ─────────────────────────────────────────────
FROM node:18-alpine AS deps
WORKDIR /usr/src/app

# Copy only package manifests first for better layer caching
COPY package*.json ./
RUN npm ci --omit=dev

# ─── Stage 2: Production Runtime ─────────────────────────────────────────────
FROM node:18-alpine AS production
WORKDIR /usr/src/app

# Create non-root user for security
RUN addgroup -S shopsense && adduser -S shopsense -G shopsense

# Copy production node_modules from deps stage
COPY --from=deps /usr/src/app/node_modules ./node_modules

# Copy application source
COPY . .

# Remove test/dev files from production image
RUN rm -rf tests coverage .env.example

# Set ownership
RUN chown -R shopsense:shopsense /usr/src/app
USER shopsense

# Expose application port
EXPOSE 5000

# Health check – verifies API is responding
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/health || exit 1

# Launch the server
CMD ["node", "server.js"]
