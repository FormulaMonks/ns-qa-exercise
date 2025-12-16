FROM golang:1.23-alpine AS builder

RUN apk add --no-cache nodejs npm

WORKDIR /app

COPY backend/package.json ./
RUN npm install

RUN mkdir -p swagger-ui && cp -r node_modules/swagger-ui-dist/* swagger-ui/

COPY backend/go.mod backend/go.sum ./
RUN go mod download

COPY backend/ .

RUN CGO_ENABLED=0 GOOS=linux go build -o main .

FROM alpine:latest

RUN apk --no-cache add ca-certificates

WORKDIR /root/

COPY --from=builder /app/main .
COPY --from=builder /app/swagger-ui ./swagger-ui
COPY openapi.yaml ./openapi.yaml

EXPOSE 8080

CMD ["./main"]
