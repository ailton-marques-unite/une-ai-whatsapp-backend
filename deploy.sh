#!/bin/bash

echo "🐳 Starting UNE AI WhatsApp Backend Deployment..."

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Remove old images (optional)
echo "🧹 Cleaning up old images..."
docker system prune -f

# Build and start services
echo "🏗️ Building and starting services..."
docker-compose up -d --build

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 30

# Run database migrations
echo "📊 Running database migrations..."
docker-compose exec app npm run migrate

# Check health
echo "🏥 Checking application health..."
docker-compose ps

echo "✅ Deployment completed!"
echo "🌐 Application available at: http://localhost:3001"
echo "🗄️ Database available at: localhost:5432"
