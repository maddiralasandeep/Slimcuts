#!/bin/bash
# Slimcuts - Amazon Linux 2023 EC2 setup script
# Run as: sudo bash ec2-setup.sh

set -euo pipefail

echo "=== Slimcuts EC2 Setup (Amazon Linux 2023) ==="

# 1. System updates
echo ">>> Updating system packages..."
dnf update -y

# 2. Install Node.js 20 via NodeSource
echo ">>> Installing Node.js 20..."
dnf install -y tar gzip
curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
dnf install -y nodejs

# 3. Install nginx
echo ">>> Installing nginx..."
dnf install -y nginx

# 4. Install PM2 globally for process management
echo ">>> Installing PM2..."
npm install -g pm2

# 5. Install git
echo ">>> Installing git..."
dnf install -y git

# 6. Create app directory
APP_DIR="/opt/slimcuts"
echo ">>> Creating app directory at $APP_DIR..."
mkdir -p "$APP_DIR"
chown -R ec2-user:ec2-user "$APP_DIR"

# 7. Configure nginx
echo ">>> Configuring nginx..."
cat > /etc/nginx/conf.d/slimcuts.conf << 'NGINX'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
NGINX

# Remove default server block if present
rm -f /etc/nginx/conf.d/default.conf 2>/dev/null || true

# 8. Enable and start nginx
systemctl enable nginx
systemctl start nginx

# 9. Open firewall (if firewalld is active)
if systemctl is-active --quiet firewalld; then
  echo ">>> Configuring firewalld..."
  firewall-cmd --permanent --add-service=http
  firewall-cmd --permanent --add-service=https
  firewall-cmd --reload
fi

echo ""
echo "=== Setup complete ==="
echo "Node version: $(node -v)"
echo "npm version:  $(npm -v)"
echo ""
echo "Next steps:"
echo "  1. Clone/copy the app to $APP_DIR"
echo "  2. Create backend/.env with RDS credentials"
echo "  3. Run: cd $APP_DIR && bash deploy/deploy-app.sh"
