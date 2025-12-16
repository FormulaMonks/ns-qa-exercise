FROM mcr.microsoft.com/devcontainers/go:2.0.3-1.25-bookworm

RUN curl -fsSL https://deb.nodesource.com/setup_24.x | bash - && apt-get install -y nodejs
RUN npx playwright install-deps
RUN go install -v golang.org/x/tools/gopls@latest && \
    go install -v github.com/golangci/golangci-lint/cmd/golangci-lint@latest && \
    go install -v github.com/golang-migrate/migrate/v4/cmd/migrate@latest

WORKDIR /workspace

RUN npm install -g playwright@1.57.0

USER vscode

RUN npx playwright install chromium --with-deps
RUN npx playwright --version