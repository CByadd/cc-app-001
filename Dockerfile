FROM node:18-alpine

WORKDIR /app

# Install dependencies first for better Docker caching
COPY package*.json ./
RUN npm install

# Copy application source code
COPY . .

# Build the Next.js production build
RUN npm run build

# Expose Next.js port
EXPOSE 3000

# Start server
CMD ["npm", "run", "start"]
