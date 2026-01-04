FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

# Generate Prisma client
RUN npx prisma generate

EXPOSE 3004

CMD ["npm", "start"]