FROM node:18-alpine
WORKDIR /app
COPY package.json package.json
COPY tsconfig.json tsconfig.json
RUN npm install
COPY . .
RUN npx prisma generate || true
RUN npm run build
EXPOSE 4000
CMD ["node", "dist/index.js"]
