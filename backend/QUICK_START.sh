#!/bin/bash

# InvoiceGenex Backend - Quick Start Script
# This script automates the initial setup process

set -e  # Exit on error

echo "======================================"
echo "InvoiceGenex Backend - Quick Start"
echo "======================================"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js
echo "Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found. Please install Node.js 18+${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node --version)${NC}"

# Check npm
echo "Checking npm..."
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm not found${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm $(npm --version)${NC}"

# Check MongoDB
echo ""
echo "Checking MongoDB..."
if command -v mongosh &> /dev/null; then
    echo -e "${GREEN}✓ MongoDB is installed${NC}"
elif command -v mongo &> /dev/null; then
    echo -e "${GREEN}✓ MongoDB is installed (legacy mongo)${NC}"
else
    echo -e "${YELLOW}⚠ MongoDB not found in PATH${NC}"
    echo "   Please ensure MongoDB is running:"
    echo "   - Local: brew services start mongodb-community"
    echo "   - Docker: docker run -d -p 27017:27017 mongo:latest"
    echo ""
fi

# Create .env file if it doesn't exist
echo ""
echo "Setting up environment variables..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Created .env from template${NC}"
    echo -e "${YELLOW}⚠ Edit .env with your MongoDB URI and secrets${NC}"
else
    echo -e "${GREEN}✓ .env already exists${NC}"
fi

# Install dependencies
echo ""
echo "Installing dependencies..."
npm install
echo -e "${GREEN}✓ Dependencies installed${NC}"

# Initialize database
echo ""
echo "Setting up database..."
echo -e "${YELLOW}This will create 13 collections and 60+ indexes${NC}"
npm run db:setup
echo -e "${GREEN}✓ Database initialized${NC}"

echo ""
echo "======================================"
echo -e "${GREEN}Setup Complete!${NC}"
echo "======================================"
echo ""
echo "Next steps:"
echo "1. Edit .env with your MongoDB URI:"
echo "   nano .env"
echo ""
echo "2. Start development server:"
echo "   npm run dev"
echo ""
echo "3. Test the API:"
echo "   curl http://localhost:5000/health"
echo ""
echo "4. Register a user:"
echo "   curl -X POST http://localhost:5000/api/users/register \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"email\": \"user@example.com\", \"password\": \"pass123\", \"name\": \"John\"}'"
echo ""
echo "Documentation:"
echo "- README.md - Full setup guide"
echo "- MONGODB_IMPLEMENTATION_GUIDE.md - Detailed instructions"
echo ""
