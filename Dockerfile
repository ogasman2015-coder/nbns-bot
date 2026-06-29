# ─────────────────────────────────────────────
# NBNS Discord Bot — Docker Container
# Used by Render.com (or any Docker host)
# ─────────────────────────────────────────────

FROM node:20-alpine

# Create app directory
WORKDIR /app

# Copy package files first (Docker layer caching)
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy source code
COPY . .

# Run the bot
CMD ["node", "src/index.js"]
