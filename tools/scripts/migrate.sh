#!/bin/bash

# Run Prisma migrations for all services

echo "Running migrations for profile-service..."
cd apps/profile-service
npx prisma migrate deploy

echo "Running migrations for discovery-service..."
cd ../discovery-service
npx prisma migrate deploy

echo "Running migrations for messaging-service..."
cd ../messaging-service
npx prisma migrate deploy

echo "Running migrations for billing-service..."
cd ../billing-service
npx prisma migrate deploy

echo "Running migrations for notification-service..."
cd ../notification-service
npx prisma migrate deploy

echo "Migrations completed."