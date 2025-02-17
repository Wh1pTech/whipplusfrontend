# Step 1: Build stage
FROM node:21 as builder

WORKDIR /app

# Copy package.json and install dependencies
COPY package.json package-lock.json ./
RUN npm install --legacy-peer-deps

# Copy all files and build the project
COPY . .
RUN npm run build

# Step 2: Production stage
FROM node:21

# Copy only the necessary files from the builder
WORKDIR /app

# Copy only the necessary files from the builder
COPY --from=builder /app ./
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["npm", "start"]
