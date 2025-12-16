#!/bin/bash

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}[INFO]${NC} Cleaning SimpleBanking environment..."

docker compose down -v --remove-orphans 2>/dev/null || true

docker ps -a --format "{{.Names}}" | grep "^simplebanking-" | xargs -r docker rm -f 2>/dev/null || true

docker network rm simplebanking-network 2>/dev/null || true

docker volume ls --format "{{.Name}}" | grep "simplebanking-postgres-data" | xargs -r docker volume rm 2>/dev/null || true

echo -e "${GREEN}[PASSED]${NC} Cleanup completed"
