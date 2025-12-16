#!/bin/bash

set -e

echo "[INFO] Starting database seed..."

SQL_CONTENT='
BEGIN;

DELETE FROM transactions;
DELETE FROM transfers;
DELETE FROM sessions;
DELETE FROM accounts;
DELETE FROM users;

INSERT INTO users (id, username, email, full_name, password_hash, created_at, updated_at) VALUES
  ('"'"'660e8400-e29b-41d4-a716-446655440001'"'"', '"'"'alice'"'"', '"'"'alice@example.com'"'"', '"'"'Alice Smith'"'"', '"'"'$2a$10$mWXYWlMF5QtYvD4586IwaeILAPMjNDPSWYy5ZAysL7Oqu.r6pV7i6'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440002'"'"', '"'"'bob'"'"', '"'"'bob@example.com'"'"', '"'"'Bob Johnson'"'"', '"'"'$2a$10$mWXYWlMF5QtYvD4586IwaeILAPMjNDPSWYy5ZAysL7Oqu.r6pV7i6'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440003'"'"', '"'"'charlie'"'"', '"'"'charlie@example.com'"'"', '"'"'Charlie Davis'"'"', '"'"'$2a$10$mWXYWlMF5QtYvD4586IwaeILAPMjNDPSWYy5ZAysL7Oqu.r6pV7i6'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440004'"'"', '"'"'eve'"'"', '"'"'eve@example.com'"'"', '"'"'Eve Martinez'"'"', '"'"'$2a$10$mWXYWlMF5QtYvD4586IwaeILAPMjNDPSWYy5ZAysL7Oqu.r6pV7i6'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440005'"'"', '"'"'dave'"'"', '"'"'dave@example.com'"'"', '"'"'Dave Wilson'"'"', '"'"'$2a$10$mWXYWlMF5QtYvD4586IwaeILAPMjNDPSWYy5ZAysL7Oqu.r6pV7i6'"'"', NOW(), NOW());

INSERT INTO accounts (id, user_id, account_number, account_type, balance, currency, status, created_at, updated_at) VALUES
  ('"'"'660e8400-e29b-41d4-a716-446655440001'"'"', '"'"'660e8400-e29b-41d4-a716-446655440001'"'"', '"'"'001-000001'"'"', '"'"'checking'"'"', 1500.00, '"'"'USD'"'"', '"'"'active'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440002'"'"', '"'"'660e8400-e29b-41d4-a716-446655440001'"'"', '"'"'001-000002'"'"', '"'"'savings'"'"', 10000.00, '"'"'USD'"'"', '"'"'active'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440003'"'"', '"'"'660e8400-e29b-41d4-a716-446655440002'"'"', '"'"'001-000003'"'"', '"'"'checking'"'"', 500.00, '"'"'USD'"'"', '"'"'active'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440004'"'"', '"'"'660e8400-e29b-41d4-a716-446655440002'"'"', '"'"'001-000004'"'"', '"'"'credit'"'"', 0.00, '"'"'USD'"'"', '"'"'active'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440005'"'"', '"'"'660e8400-e29b-41d4-a716-446655440003'"'"', '"'"'001-000005'"'"', '"'"'checking'"'"', 5000.00, '"'"'USD'"'"', '"'"'active'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440006'"'"', '"'"'660e8400-e29b-41d4-a716-446655440003'"'"', '"'"'001-000006'"'"', '"'"'savings'"'"', 2500.00, '"'"'USD'"'"', '"'"'active'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440007'"'"', '"'"'660e8400-e29b-41d4-a716-446655440003'"'"', '"'"'001-000007'"'"', '"'"'credit'"'"', 0.00, '"'"'USD'"'"', '"'"'active'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440008'"'"', '"'"'660e8400-e29b-41d4-a716-446655440004'"'"', '"'"'001-000008'"'"', '"'"'checking'"'"', 1000.00, '"'"'USD'"'"', '"'"'frozen'"'"', NOW(), NOW()),
  ('"'"'660e8400-e29b-41d4-a716-446655440009'"'"', '"'"'660e8400-e29b-41d4-a716-446655440005'"'"', '"'"'001-000009'"'"', '"'"'checking'"'"', 100.00, '"'"'USD'"'"', '"'"'active'"'"', NOW(), NOW());

INSERT INTO transactions (id, account_id, type, amount, balance_before, balance_after, description, status, created_at) VALUES
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440001'"'"', '"'"'deposit'"'"', 1500.00, 0.00, 1500.00, '"'"'Initial deposit'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'7 days'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440002'"'"', '"'"'deposit'"'"', 10000.00, 0.00, 10000.00, '"'"'Initial deposit'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'6 days'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440003'"'"', '"'"'deposit'"'"', 600.00, 0.00, 600.00, '"'"'Initial deposit'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'5 days'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440005'"'"', '"'"'deposit'"'"', 5300.00, 0.00, 5300.00, '"'"'Initial deposit'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'4 days'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440006'"'"', '"'"'deposit'"'"', 3000.00, 0.00, 3000.00, '"'"'Initial deposit'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'3 days'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440008'"'"', '"'"'deposit'"'"', 1000.00, 0.00, 1000.00, '"'"'Initial deposit'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'2 days'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440009'"'"', '"'"'deposit'"'"', 150.00, 0.00, 150.00, '"'"'Initial deposit'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'1 day'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440003'"'"', '"'"'withdrawal'"'"', 50.00, 600.00, 550.00, '"'"'ATM withdrawal'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'12 hours'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440005'"'"', '"'"'withdrawal'"'"', 300.00, 5300.00, 5000.00, '"'"'ATM withdrawal'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'8 hours'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440003'"'"', '"'"'withdrawal'"'"', 50.00, 550.00, 500.00, '"'"'ATM withdrawal'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'6 hours'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440006'"'"', '"'"'withdrawal'"'"', 500.00, 3000.00, 2500.00, '"'"'Savings withdrawal'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'4 hours'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440009'"'"', '"'"'withdrawal'"'"', 50.00, 150.00, 100.00, '"'"'ATM withdrawal'"'"', '"'"'completed'"'"', NOW() - INTERVAL '"'"'2 hours'"'"'),
  (gen_random_uuid(), '"'"'660e8400-e29b-41d4-a716-446655440008'"'"', '"'"'withdrawal'"'"', 50.00, 1000.00, 1000.00, '"'"'Attempted ATM withdrawal'"'"', '"'"'failed'"'"', NOW() - INTERVAL '"'"'15 minutes'"'"');

COMMIT;
'

detect_execution_context() {
    if [ -n "$POSTGRES_DB" ] && [ -n "$POSTGRES_USER" ] && command -v psql >/dev/null 2>&1; then
        echo "container"
    elif command -v docker >/dev/null 2>&1 && docker compose ps postgres >/dev/null 2>&1; then
        echo "host-compose"
    elif command -v docker >/dev/null 2>&1 && docker ps --format "{{.Names}}" | grep -q "simplebanking-postgres"; then
        echo "host-direct"
    else
        echo "unknown"
    fi
}


CONTEXT=$(detect_execution_context)
echo "[INFO] Execution context detected: $CONTEXT"

case $CONTEXT in
    "container")
        echo "[INFO] Executing from inside container..."
        echo "$SQL_CONTENT" | psql -U postgres -d simplebanking
        ;;
    "host-compose")
        echo "[INFO] Executing from host via docker compose..."
        echo "$SQL_CONTENT" | docker compose exec -T postgres psql -U postgres -d simplebanking
        ;;
    "host-direct")
        echo "[INFO] Executing from host via docker exec..."
        echo "$SQL_CONTENT" | docker exec -i simplebanking-postgres psql -U postgres -d simplebanking
        ;;
    *)
        echo "[ERROR] Cannot determine execution context or database connection method"
        echo "[ERROR] Please ensure PostgreSQL is running and accessible"
        exit 1
        ;;
esac

if [ $? -eq 0 ]; then
    echo "[PASSED] Database seed completed successfully"
    echo "[INFO] Test credentials: username=alice, password=Test123!"
    echo "[INFO] Database seeded with 5 users, 9 accounts, and 13 transactions"
else
    echo "[FAILED] Database seed failed"
    exit 1
fi