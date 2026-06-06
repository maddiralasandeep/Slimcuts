#!/bin/bash
# Deploy Slimcuts application on EC2
# Run from project root as ec2-user: bash deploy/deploy-app.sh

set -euo pipefail

APP_DIR="${APP_DIR:-/opt/slimcuts}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "=== Deploying Slimcuts ==="

# Ensure backend .env exists
if [ ! -f "$PROJECT_ROOT/backend/.env" ]; then
  echo "ERROR: backend/.env not found. Copy backend/.env.example and fill in RDS values."
  exit 1
fi

# Install backend dependencies
echo ">>> Installing backend dependencies..."
cd "$PROJECT_ROOT/backend"
npm ci --omit=dev

# Initialize database
echo ">>> Initializing database..."
npm run db:init

# Build frontend
echo ">>> Building frontend..."
cd "$PROJECT_ROOT/frontend"
npm ci
npm run build

# Start/restart with PM2
echo ">>> Starting application with PM2..."
cd "$PROJECT_ROOT/backend"
export NODE_ENV=production

pm2 delete slimcuts 2>/dev/null || true
pm2 start src/index.js --name slimcuts
pm2 save

# Enable PM2 startup on reboot
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u ec2-user --hp /home/ec2-user 2>/dev/null || true

echo ""
echo "=== Deployment complete ==="
echo "App is running on port 3001 (proxied via nginx on port 80)"
echo "Check status: pm2 status"
echo "View logs:    pm2 logs slimcuts"
