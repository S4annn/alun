FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY server.js ./
USER node
EXPOSE 8787
CMD ["node","server.js"]
