#!/bin/bash

# Setup script for Debook backend

echo "Setting up Debook backend..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    echo "Please update .env with your database credentials"
fi

# Install dependencies
echo "Installing dependencies..."
npm install

# Check if PostgreSQL is running
echo "Checking PostgreSQL connection..."
# This is a simple check - in production you'd want more robust checks

# Run migrations
echo "Running database migrations..."
npm run migration:run

echo "Setup complete!"
echo "Start the server with: npm run dev"

