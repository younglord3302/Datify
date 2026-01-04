#!/bin/bash

echo "Running all tests for Dating App..."

# API Tests
echo "Running API tests..."
cd ../apps/auth-service && go test ./handlers/...
cd ../apps/profile-service && npm test
cd ../apps/discovery-service && npm test
cd ../apps/messaging-service && npm test
cd ../apps/billing-service && npm test
cd ../apps/notification-service && npm test
cd ../apps/api-gateway && npm test

# Load Tests
echo "Running load tests..."
cd ../apps/messaging-service && npm run load-test

# E2E Tests
echo "Running E2E tests..."
cd ../apps/web && npm run e2e

# Security Scans
echo "Running security scans..."
cd security && ./npm-audit.sh
./zap-scan.sh

echo "All tests completed!"