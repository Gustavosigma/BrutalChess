# Build from the repository root (the server reads dev/index.full.html and chess.min.js):
#   docker build -f server/Dockerfile -t brutalchess-analysis .
FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ARG SF_VARIANT=x86-64-avx2
COPY server/get-stockfish.sh server/
RUN SF_VARIANT=$SF_VARIANT sh server/get-stockfish.sh
COPY chess.min.js ./
COPY dev/index.full.html dev/
COPY server/ server/
RUN mkdir -p /data && chown node:node /data
USER node
ENV PORT=8787 HOST=0.0.0.0 DB_PATH=/data/brutal.db
VOLUME /data
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
STOPSIGNAL SIGTERM
CMD ["node", "--disable-warning=ExperimentalWarning", "server/index.js"]
