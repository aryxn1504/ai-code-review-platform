FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5000

# Install ts-node globally or locally to run TypeScript directly, or use npm run dev
RUN npm install -g ts-node typescript nodemon

CMD ["npm", "run", "dev"]
