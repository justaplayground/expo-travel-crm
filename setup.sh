#!/bin/bash

echo "🚀 Setting up Travel Agent CRM with Mock Server"
echo "================================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MongoDB is running (optional check)
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB not found in PATH. Make sure MongoDB is installed and running."
    echo "   You can use MongoDB Atlas or install MongoDB locally."
fi

echo "📦 Installing main project dependencies..."
npm install

echo "📦 Installing server dependencies..."
cd server
npm install

echo "🔧 Setting up environment variables..."
if [ ! -f .env ]; then
    cp env.example .env
    echo "✅ Created .env file from template"
    echo "⚠️  Please update the DATABASE_URL in server/.env if needed"
else
    echo "✅ .env file already exists"
fi

echo "🗄️  Setting up database..."
npm run db:generate
npm run db:push

echo "🌱 Seeding database with sample data..."
npm run db:seed

cd ..

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To start the development servers:"
echo "  npm run dev:all    # Start both server and mobile app"
echo "  npm run dev:server # Start only the mock server"
echo "  npm run dev        # Start only the mobile app"
echo ""
echo "The mock server will run on http://localhost:3001"
echo "The mobile app will run on http://localhost:8081 (or your configured port)"
echo ""
echo "📱 You can use the bypass authentication with:"
echo "   Email: admin@local.dev"
echo "   Password: admin123"
echo ""
echo "Happy coding! 🎯"
