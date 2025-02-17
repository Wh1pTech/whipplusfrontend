# Step 1: Build stage
FROM node:21 as builder

WORKDIR /app

# Copy package.json and package-lock.json to install dependencies
COPY package.json package-lock.json ./

ENV NODE_ENV=production

RUN npm ci --legacy-peer-deps

# Copy the rest of the application files
COPY . .

# Run the build for production # or explicitly: RUN npm run build
RUN npm run build || { echo "Build failed!"; exit 1; }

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
