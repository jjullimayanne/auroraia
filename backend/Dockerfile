FROM node:20-bookworm-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    python3 make g++ curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY src ./src
COPY scripts ./scripts

RUN mkdir -p /app/data /app/models/piper \
    && bash scripts/setup-piper.sh

ENV NODE_ENV=production
ENV DB_PATH=/app/data/aurora.db
ENV PIPER_BIN=/app/models/piper/piper/piper
ENV PIPER_MODEL=/app/models/piper/pt_BR-faber-medium.onnx
ENV PIPER_CONFIG=/app/models/piper/pt_BR-faber-medium.onnx.json
ENV PIPER_PYTHON=/app/.venv-piper/bin/python
ENV PIPER_SCRIPT=/app/scripts/piper-speak.py

EXPOSE 3000

CMD ["node", "src/server.js"]
