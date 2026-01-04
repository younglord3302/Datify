#!/bin/bash

echo "Running npm audit for all services..."

# Function to run npm audit in a directory
run_audit() {
  local dir=$1
  local service=$2
  if [ -f "$dir/package.json" ]; then
    echo "Auditing $service..."
    cd "$dir"
    npm audit --audit-level=moderate
    cd - > /dev/null
  else
    echo "Skipping $service (no package.json found)..."
  fi
}

# Run audit for each service
run_audit "../apps/api-gateway" "API Gateway"
run_audit "../apps/auth-service" "Auth Service"  # Note: auth-service is Go, skip or handle differently
run_audit "../apps/profile-service" "Profile Service"
run_audit "../apps/discovery-service" "Discovery Service"
run_audit "../apps/messaging-service" "Messaging Service"
run_audit "../apps/billing-service" "Billing Service"
run_audit "../apps/notification-service" "Notification Service"
run_audit "../apps/web" "Web App"

echo "npm audit completed."