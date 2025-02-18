# Step 1: Build stage
FROM node:21 as builder

WORKDIR /app

# Set the max memory limit for Node.js build process
ENV NODE_OPTIONS="--max_old_space_size=14096"

# Copy package.json and package-lock.json to install dependencies
COPY package.json package-lock.json ./

ENV NODE_ENV=production

# Use --no-cache and verbose logging for better debugging
RUN npm ci --legacy-peer-deps --no-cache --loglevel verbose

# Copy the rest of the application files
COPY . .

# Run the build for production # or explicitly: RUN npm run build
RUN npm run build --loglevel verbose || { echo "Build failed!"; exit 1; }

# Ensure build output exists
RUN ls -lah .next || { echo "Build output missing!"; exit 1; }

# Step 2: Production stage
FROM node:21

WORKDIR /app

# Copy only the necessary files from the builder stage
COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

# Expose the port
EXPOSE 3000

# Run the production server
CMD ["npm", "start"]
