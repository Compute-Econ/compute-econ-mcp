FROM node:22-alpine

WORKDIR /app
COPY package.json README.md ./
COPY bin/ ./bin/

RUN chmod +x ./bin/compute-econ-mcp.mjs

ENTRYPOINT ["node", "/app/bin/compute-econ-mcp.mjs"]
