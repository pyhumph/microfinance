#!/bin/bash

echo "Setting up loan system..."

# Install date-fns if not already installed
npm install date-fns

# Run migrations
echo "Running migrations..."
npx sequelize-cli db:migrate

echo "Loan system setup complete!"
echo "You can now start the backend server with: npm start" 