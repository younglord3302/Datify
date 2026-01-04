#!/bin/bash

echo "Running OWASP ZAP security scan..."

# Assuming API Gateway is running on localhost:3000
TARGET_URL="http://localhost:3000"

# Run ZAP in Docker for API scan
docker run --rm -v $(pwd)/tests/security/reports:/zap/wrk:rw \
  -t owasp/zap2docker-stable zap-api-scan.py \
  -t $TARGET_URL \
  -f openapi \
  -g gen.conf \
  -r zap-report.html

echo "ZAP scan completed. Report saved to tests/security/reports/zap-report.html"