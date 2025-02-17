# Install dependencies
FROM node:21 as builder

WORKDIR /app

RUN rm -rf node_modules package-lock.json
COPY package.json ./
RUN npm install --legacy-peer-deps

COPY . .
RUN npm run build

# Run the app
FROM node:21

WORKDIR /app
COPY --from=builder /app ./

EXPOSE 3000
CMD ["npm", "start"]
