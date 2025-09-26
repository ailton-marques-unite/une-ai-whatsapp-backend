#!/bin/bash

echo "🚀 Setting up UNE AI WhatsApp Backend..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.template .env
    echo "✅ .env file created. Please edit it with your configuration."
else
    echo "✅ .env file already exists."
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p logs uploads database/backups

# Set permissions
echo "🔐 Setting permissions..."
chmod +x deploy.sh
chmod +x setup.sh

# Install dependencies (if running locally)
if [ -f package.json ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "✅ Setup completed!"
echo ""
echo "🎯 Next steps:"
echo "1. Edit .env file with your configuration"
echo "2. Run: docker-compose up -d"
echo "3. Run: docker-compose exec app npm run migrate"
echo "4. Run: docker-compose exec app npm run verify-migration"
echo ""
echo "📚 For more information, see README.md"
