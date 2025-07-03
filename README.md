# Microfinance System

This is a full-stack Microfinance System consisting of:

- 🔧 **Backend (`mfs-backend`)**: Built with PHP to manage loan disbursement, repayments, member registration, and reports.
- 🖥️ **Frontend (`mfs-frontend`)**: Built with Next.js and Tailwind CSS to provide a modern dashboard interface.

---

## ✅ Prerequisites

- MySQL installed and running
- PHP installed (for backend)
- Node.js and npm installed (for frontend)

---

## Setup Guide

### 📁 1. Clone the Repository

```bash
git clone https://github.com/your-username/microfinance-system.git
cd microfinance-system
```

### 2. Install mysql

```
sudo apt update
sudo apt install mysql-server
```

### Start mysql server

sudo service mysql start

### Create a MySQL User

mysql -u root -p

CREATE USER 'devuser'@'localhost' IDENTIFIED BY 'devpassword';
GRANT ALL PRIVILEGES ON _._ TO 'devuser'@'localhost';
FLUSH PRIVILEGES;
EXIT;

## Run the backend

cd mfs-backend

### Create database

node scripts/init-db.js

### Run migrations

- npx sequelize-cli init
- npx sequelize-cli db:migrate

php -S localhost:8080

## Run the frontend

Step into frontend directory
cd ../mfs-frontend/

Install dependencies
npm install

Start development server
nppm run dev

## For DisbursementChart

npm install @mui/x-charts @mui/material
