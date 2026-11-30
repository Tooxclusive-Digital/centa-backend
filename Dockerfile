# Railway builds and runs the backend from this image (see railway.json).
FROM node:22-bookworm

WORKDIR /app

ENV PLAYWRIGHT_BROWSERS_PATH=/root/.cache/ms-playwright

# Dependencies first, so a code-only change reuses these layers.
# --ignore-scripts skips the browser downloads in our postinstall and in
# playwright-chromium and puppeteer: Chromium is installed once, below.
COPY package*.json ./
RUN npm ci --ignore-scripts

# Chromium for the PDFs (pdf.service, offer letters, performance reports),
# with the system libraries and fonts it needs.
RUN npx playwright install --with-deps chromium \
    && rm -rf /var/lib/apt/lists/*

COPY . .

RUN npm run build
RUN test -f dist/src/main.js || (echo "ERROR: dist/src/main.js not found" && exit 1)

ENV NODE_ENV=production

# Railway sets PORT (8000). main.ts listens on '::' for the IPv6-only
# private network the dashboard uses.
EXPOSE 8000

CMD ["node", "dist/src/main.js"]
