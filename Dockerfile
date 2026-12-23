FROM node:24-slim
ARG ACTUAL_VERSION=latest
WORKDIR /app
RUN npm install --omit=dev "@actual-app/api@${ACTUAL_VERSION}"
COPY server.js index.html img/icon.svg ./
EXPOSE 80
CMD ["node", "server.js"]