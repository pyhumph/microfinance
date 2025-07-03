#!/bin/bash

# Configuration
NEW_USER="devuser"
NEW_PASSWORD="devpassword"
NEW_DATABASE="mfs_db"

# Function to run MySQL commands with sudo
function run_mysql_query() {
  sudo mysql -u root -e "$1"
  if [ $? -ne 0 ]; then
    echo "Error executing MySQL query: $1"
    exit 1
  fi
}

# Main script
echo "MySQL Database Setup Script"
echo "--------------------------"

# Verify sudo access
sudo -v
if [ $? -ne 0 ]; then
  echo "Error: Sudo access is required to run this script"
  exit 1
fi

# Check if MySQL is running
if ! systemctl is-active --quiet mysql; then
  echo "Starting MySQL service..."
  sudo systemctl start mysql
fi

# Create user
echo "Creating MySQL user '$NEW_USER'..."
run_mysql_query "CREATE USER IF NOT EXISTS '$NEW_USER'@'localhost' IDENTIFIED BY '$NEW_PASSWORD';"

# Create database
echo "Creating database '$NEW_DATABASE'..."
run_mysql_query "CREATE DATABASE IF NOT EXISTS \`$NEW_DATABASE\`;"

# Grant privileges
echo "Granting privileges to '$NEW_USER' on '$NEW_DATABASE'..."
run_mysql_query "GRANT ALL PRIVILEGES ON \`$NEW_DATABASE\`.* TO '$NEW_USER'@'localhost';"
run_mysql_query "FLUSH PRIVILEGES;"

echo ""
echo "Setup completed successfully!"
echo "Database: $NEW_DATABASE"
echo "Username: $NEW_USER"
echo "Password: $NEW_PASSWORD"