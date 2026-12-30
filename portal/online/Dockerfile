FROM node:24-bookworm-slim
WORKDIR /app/portal/online
COPY portal/online/package*.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY portal/online/*.cjs portal/online/*.js portal/online/lobby.html portal/online/style.css ./
COPY fener-ve-poyraz/index.html /app/fener-ve-poyraz/
COPY kutu-yarismasi/motor.js /app/kutu-yarismasi/
COPY portal/game-touch.css /app/portal/
COPY portal/fonts/ /app/portal/fonts/
COPY portal/brand/simge-*.png /app/portal/brand/
COPY portal/audio/fener-music-v2.mp3 /app/portal/audio/
COPY portal-fonts.css /app/
COPY img/kuzgo.webp img/kuzgo-blink.webp /app/img/
RUN npm test && mkdir /data && chown node:node /data
USER node
ENV HOST=0.0.0.0 PORT=8787 KO_DB=/data/online.sqlite
EXPOSE 8787
CMD ["node","server.cjs"]
