# Slimcuts — AWS Deployment Guide

This guide walks through deploying the Slimcuts hair salon app on **Amazon EC2** (Amazon Linux 2023) with **Amazon RDS PostgreSQL 18**.

## Architecture

```
Internet → EC2 (nginx :80) → Node.js API (:3001) → RDS PostgreSQL 18
                              ↳ serves React static build
```

Customers book appointments through the public website — **no login or account required**.

---

## Part 1: Amazon RDS Setup

### 1.1 Create the RDS instance

1. Open the [RDS Console](https://console.aws.amazon.com/rds/).
2. Click **Create database**.
3. Choose:
   - **Engine**: PostgreSQL 18
   - **Templates**: Free tier (for testing) or Production
   - **DB instance identifier**: `slimcuts-db`
   - **Master username**: `slimcuts_admin`
   - **Master password**: (store securely)
   - **DB name**: `slimcuts`
4. Under **Connectivity**:
   - VPC: same VPC as your EC2 instance
   - **Public access**: No (recommended)
   - VPC security group: create new → `slimcuts-rds-sg`
5. Create the database.

### 1.2 Configure RDS security group

Allow inbound PostgreSQL (port **5432**) **only from the EC2 security group**:

| Type       | Port | Source              |
|------------|------|---------------------|
| PostgreSQL | 5432 | EC2 security group  |

Do **not** open port 5432 to `0.0.0.0/0`.

### 1.3 Note the endpoint

After creation, copy the **Endpoint** from the RDS instance details, e.g.:

```
slimcuts-db.xxxxx.us-east-1.rds.amazonaws.com
```

---

## Part 2: EC2 Instance Setup

### 2.1 Launch EC2 instance

1. Open the [EC2 Console](https://console.aws.amazon.com/ec2/).
2. **Launch instance**:
   - **AMI**: Amazon Linux 2023
   - **Instance type**: `t3.micro` (free tier) or larger
   - **Key pair**: create or select one for SSH
   - **Security group** (`slimcuts-ec2-sg`):

| Type  | Port | Source    |
|-------|------|-----------|
| SSH   | 22   | Your IP   |
| HTTP  | 80   | 0.0.0.0/0 |
| HTTPS | 443  | 0.0.0.0/0 |

3. Launch and note the **public IP**.

### 2.2 Connect via SSH

```bash
ssh -i your-key.pem ec2-user@<EC2_PUBLIC_IP>
```

### 2.3 Run the setup script

Copy the project to the server (or clone from git), then run:

```bash
# Upload project files, then on EC2:
cd /path/to/Hair-salon-sample-app
sudo bash deploy/ec2-setup.sh
```

This installs Node.js 20, nginx, PM2, and git.

### 2.4 Copy application files

**Option A — Git clone:**

```bash
sudo mkdir -p /opt/slimcuts
sudo chown ec2-user:ec2-user /opt/slimcuts
cd /opt/slimcuts
git clone <your-repo-url> .
```

**Option B — SCP from your machine:**

```bash
scp -i your-key.pem -r ./Hair-salon-sample-app/* ec2-user@<EC2_IP>:/opt/slimcuts/
```

### 2.5 Configure environment

```bash
cd /opt/slimcuts/backend
cp .env.example .env
nano .env
```

Set these values:

```env
PORT=3001
NODE_ENV=production

DB_HOST=slimcuts-db.xxxxx.us-east-1.rds.amazonaws.com
DB_PORT=5432
DB_NAME=slimcuts
DB_USER=slimcuts_admin
DB_PASSWORD=your_secure_password
DB_SSL=true
```

### 2.6 Deploy the application

```bash
cd /opt/slimcuts
bash deploy/deploy-app.sh
```

### 2.7 Verify

```bash
# Health check
curl http://localhost/api/health

# PM2 status
pm2 status

# nginx status
sudo systemctl status nginx
```

Open `http://<EC2_PUBLIC_IP>` in your browser. You should see the Slimcuts homepage with **Book Appointment** buttons visible immediately (no login).

---

## Part 3: Manual Step-by-Step (without scripts)

If you prefer running commands manually on Amazon Linux 2023:

```bash
# Update system
sudo dnf update -y

# Install Node.js 20
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo dnf install -y nodejs

# Install nginx and git
sudo dnf install -y nginx git

# Install PM2
sudo npm install -g pm2

# Backend setup
cd /opt/slimcuts/backend
cp .env.example .env
# Edit .env with RDS credentials
npm install
npm run db:init

# Frontend build
cd /opt/slimcuts/frontend
npm install
npm run build

# Start API (serves frontend in production)
cd /opt/slimcuts/backend
NODE_ENV=production pm2 start src/index.js --name slimcuts
pm2 save
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u ec2-user --hp /home/ec2-user

# Configure nginx reverse proxy
sudo tee /etc/nginx/conf.d/slimcuts.conf << 'EOF'
server {
    listen 80;
    server_name _;
    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
EOF

sudo rm -f /etc/nginx/conf.d/default.conf
sudo systemctl enable nginx
sudo systemctl restart nginx
```

---

## Part 4: HTTPS (optional but recommended)

Use **Let's Encrypt** with Certbot:

```bash
sudo dnf install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

Update the nginx `server_name` to your domain before running certbot.

---

## Local Development

```bash
# Start local PostgreSQL
docker compose up -d

# Backend
cd backend
cp .env.example .env
# Set DB_HOST=localhost, DB_SSL=false, DB_PASSWORD=postgres
npm install
npm run db:init
npm run dev

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173` — the Vite dev server proxies `/api` to the backend.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `database: disconnected` on `/api/health` | Check RDS security group allows EC2 SG on port 5432; verify `.env` credentials |
| Blank page on EC2 | Ensure `npm run build` ran in `frontend/` and `NODE_ENV=production` is set |
| Port 80 not reachable | Check EC2 security group allows HTTP inbound; verify nginx is running |
| PM2 not surviving reboot | Run `pm2 save` and the `pm2 startup` command from deploy script |
| Time slot conflict (409) | Slot was booked by another customer; pick a different time |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/services` | List salon services |
| GET | `/api/stylists` | List stylists |
| GET | `/api/appointments/availability?stylistId=&date=` | Available time slots |
| POST | `/api/appointments` | Book appointment (no auth) |
