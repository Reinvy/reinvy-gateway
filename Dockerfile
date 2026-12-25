FROM node:24-alpine
WORKDIR /home/node
COPY --chown=node:node . .
RUN --mount=type=secret,id=build_ca,target=/etc/ssl/certs/ca-certificates.crt \
    export NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt && \
    npm ci --omit=dev --no-audit --no-fund --fetch-retries=1 && npm cache clean --force
EXPOSE 3000
USER node
CMD ["node", "src/server.js"]
