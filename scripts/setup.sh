#!/bin/bash

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m'

log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[PASSED]${NC} $1"; }
log_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
log_error() { echo -e "${RED}[FAILED]${NC} $1"; }
log_step() { echo -e "${PURPLE}[STEP]${NC} $1"; }

is_devcontainer() {
    [ -d "/workspace" ] && [ "$(pwd | grep -c workspace)" -gt 0 ]
}

echo "SimpleBanking QA Exercise Setup"
echo "==============================="
echo ""

if is_devcontainer; then
    log_info "Environment: DevContainer"
    export BASE_URL="http://simplebanking-frontend:3000"
    export PLAYWRIGHT_HEADLESS="true"
else
    log_info "Environment: localhost"
    export BASE_URL="http://localhost:3000"
    export PLAYWRIGHT_HEADLESS="false"
fi

log_step "Step 1/6: Cleaning previous installation..."
if is_devcontainer; then
    docker compose down --remove-orphans 2>/dev/null || true
else
    ./scripts/clean.sh 2>/dev/null || docker compose down --remove-orphans 2>/dev/null || true
fi

log_step "Step 2/6: Building Docker images..."
docker compose build
log_success "Docker images built"

log_step "Step 3/6: Starting services..."
docker compose up -d
log_success "Services started"

if is_devcontainer; then
    log_info "Connecting DevContainer to services network..."
    devcontainer_name=$(docker ps --format "{{.Names}}" | grep -E "devcontainer" | head -1)
    if [ -n "$devcontainer_name" ]; then
        docker network connect simplebanking-network "$devcontainer_name" 2>/dev/null || true
        log_success "DevContainer connected to network"
    fi
fi

log_info "Waiting for services..."
timeout=120
elapsed=0
while [ $elapsed -lt $timeout ]; do
    if docker compose ps postgres 2>/dev/null | grep -q "healthy"; then
        log_success "PostgreSQL healthy"
        if docker compose ps backend 2>/dev/null | grep -q "healthy"; then
            log_success "Backend healthy"
            break
        fi
    fi
    sleep 5
    elapsed=$((elapsed + 5))
    echo -n "."
done
echo ""

log_step "Step 4/6: Seeding database..."
./scripts/seed.sh
log_success "Database seeded"

log_step "Step 5/6: Installing test dependencies..."
cd tests && npm install && cd ..
log_success "Test dependencies installed"

log_step "Step 6/6: Running E2E tests..."
if is_devcontainer; then
    log_info "Verifying frontend connectivity..."
    if curl -sf http://simplebanking-frontend:3000 > /dev/null; then
        log_success "Frontend accessible"
    else
        log_error "Cannot reach frontend"
        exit 1
    fi
fi

cd tests
if npm test; then
    log_success "E2E tests passed!"
else
    log_warning "Some tests failed"
fi
cd ..

echo ""
echo "========================================"
echo "  SimpleBanking Setup Complete!"
echo "========================================"
echo ""
echo -e "${BLUE}URLs:${NC}"
echo "  Frontend:    http://localhost:3000"
echo "  Backend API: http://localhost:8080"
echo "  Swagger UI:  http://localhost:8080/swagger"
echo ""
echo -e "${BLUE}Test Users:${NC} alice, bob, charlie, eve, dave"
echo -e "${BLUE}Password:${NC}   Test123!"
echo ""
