# Slimcuts Hair Salon

A sample web application for **Slimcuts**, a hair salon where customers can browse services and **book appointments without creating an account**.

## Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Frontend | React + Vite            |
| Backend  | Node.js + Express       |
| Database | PostgreSQL 18 (Amazon RDS) |
| Hosting  | AWS EC2 (Amazon Linux)  |
| Proxy    | nginx                   |
| Process  | PM2                     |

## Features

- Public homepage with services, stylists, and salon info
- **Book Appointment** button visible to all visitors — no login required
- 3-step booking flow: service → stylist & time → contact details
- Real-time availability checking per stylist and date
- PostgreSQL 18 storage on Amazon RDS

## Quick Start (Local)

**Prerequisites:** Node.js 20+, Docker

```bash
# 1. Start local PostgreSQL
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env
# Edit .env: DB_HOST=localhost, DB_SSL=false, DB_PASSWORD=postgres
npm install
npm run db:init
npm run dev

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## AWS Deployment

See **[deploy/DEPLOYMENT.md](deploy/DEPLOYMENT.md)** for full instructions on:

1. Creating an Amazon RDS PostgreSQL 18 instance
2. Launching an EC2 instance (Amazon Linux 2023)
3. Installing dependencies with `deploy/ec2-setup.sh`
4. Deploying with `deploy/deploy-app.sh`

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── index.js          # Express server
│   │   ├── db.js             # PostgreSQL connection pool
│   │   ├── db-init.js        # Schema + seed data
│   │   └── routes/           # API routes
│   ├── schema.sql
│   └── .env.example
├── frontend/
│   └── src/
│       ├── App.jsx           # Main page
│       └── components/
│           └── BookingModal.jsx
├── deploy/
│   ├── DEPLOYMENT.md         # Full AWS guide
│   ├── ec2-setup.sh          # EC2 dependency installer
│   └── deploy-app.sh         # App build & start script
└── docker-compose.yml        # Local PostgreSQL
```

## License

MIT — sample project for demonstration purposes.
