# Desa Kali Bening untuk Coolify atau Docker lain.
# Tidak ada npm install: server hanya memakai modul bawaan Node.js (termasuk SQLite, butuh 22.13+).
FROM node:22-alpine
WORKDIR /app
COPY server.js simpanan.js ./
COPY public ./public

# Progres pemain ada di /app/data/desa.db. Pasang volume di /app/data supaya tidak hilang saat dipasang ulang.
RUN mkdir data && chown node:node data
USER node

ENV PORT=3000
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s CMD wget -qO- "http://127.0.0.1:${PORT}/info" >/dev/null || exit 1
CMD ["node", "server.js"]
