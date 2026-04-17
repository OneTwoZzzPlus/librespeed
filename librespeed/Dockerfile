FROM node:18-alpine
WORKDIR /usr/src/app
COPY ./app/ ./
RUN npm install --production
CMD ["node", "src/SpeedTest.js", "0.0.0.0", "3000"]