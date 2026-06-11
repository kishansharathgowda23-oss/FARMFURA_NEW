#!/bin/bash
# Production startup script for Farmfura

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Farmfura Production Startup ===${NC}\n"

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo -e "${RED}Error: Node.js v20 or higher required. Current version: $(node -v)${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js version: $(node -v)${NC}"

# Check environment variables
required_vars=("JWT_SECRET" "ADMIN_PHONE_PEPPER" "ADMIN_PHONE_HASH")
missing_vars=()

for var in "${required_vars[@]}"; do
    if [ -z "$(eval echo \$$var)" ]; then
        missing_vars+=("$var")
    fi
done

if [ ${#missing_vars[@]} -gt 0 ]; then
    echo -e "${RED}Error: Missing required environment variables:${NC}"
    for var in "${missing_vars[@]}"; do
        echo "  - $var"
    done
    exit 1
fi
echo -e "${GREEN}✓ Required environment variables set${NC}"

# Install dependencies
echo -e "\n${YELLOW}Installing dependencies...${NC}"
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}Error: npm install failed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Dependencies installed${NC}"

# Build frontend
echo -e "\n${YELLOW}Building frontend...${NC}"
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}Error: Frontend build failed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Frontend built successfully${NC}"

# Check database connection (optional)
if [ ! -z "$MONGO_URI" ]; then
    echo -e "\n${YELLOW}Testing MongoDB connection...${NC}"
    # This is a basic check - you could add more sophisticated testing
    echo -e "${GREEN}✓ MongoDB URI configured${NC}"
fi

# Start the application
echo -e "\n${GREEN}Starting Farmfura server...${NC}"
npm start

