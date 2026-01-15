#!/bin/sh
set -e

# Migration Runner Entrypoint
# Handles repository setup and migration script execution

echo "=== Migration Runner Starting ==="

# Check if repository is mounted or needs cloning
if [ ! -f "/app/package.json" ]; then
    echo "No package.json found - repository needs to be cloned or mounted"

    if [ -n "$GIT_REPO_URL" ]; then
        echo "Cloning repository from: $GIT_REPO_URL"

        # Clone to temporary directory
        git clone "$GIT_REPO_URL" /tmp/repo

        # Move contents to /app
        mv /tmp/repo/* /tmp/repo/.* /app/ 2>/dev/null || true
        rm -rf /tmp/repo

        echo "Repository cloned successfully"
    else
        echo "ERROR: No repository found at /app and GIT_REPO_URL not set"
        echo ""
        echo "Options:"
        echo "  1. Mount repository: -v \$(pwd):/app"
        echo "  2. Set GIT_REPO_URL environment variable"
        exit 1
    fi
fi

# Verify we're in a valid Node.js project
if [ ! -f "/app/package.json" ]; then
    echo "ERROR: package.json not found at /app"
    exit 1
fi

echo "Repository found at /app"

# Install dependencies if node_modules doesn't exist
if [ ! -d "/app/node_modules" ]; then
    echo "Installing dependencies with pnpm..."
    pnpm install --frozen-lockfile
    echo "Dependencies installed successfully"
else
    echo "Dependencies already installed (node_modules found)"
fi

# Create checkpoint and output directories if they don't exist
mkdir -p /app/checkpoint
mkdir -p /app/migration-output

echo "=== Migration Runner Ready ==="
echo ""
echo "Environment:"
echo "  NODE_ENV: $NODE_ENV"
echo "  PostgreSQL: ${POSTGRES_HOST:-not set}:${POSTGRES_PORT:-5432}/${POSTGRES_DB:-not set}"
echo "  MariaDB: ${MARIADB_HOST:-not set}:${MARIADB_PORT:-3306}/${MARIADB_DATABASE:-not set}"
echo ""
echo "Available commands:"
echo "  pnpm migrate --all              # Run full migration"
echo "  pnpm migrate --all --verbose    # Run with verbose output"
echo "  pnpm migrate --dry-run          # Test without writing data"
echo "  pnpm migrate --validate         # Validate migration results"
echo "  pnpm migrate --dogs             # Migrate only dog records"
echo "  pnpm migrate --photos           # Migrate only photo records"
echo "  pnpm migrate --content          # Export content records"
echo ""
echo "Health checks:"
echo "  psql -h \$POSTGRES_HOST -U \$POSTGRES_USER -d \$POSTGRES_DB -c 'SELECT version();'"
echo "  mysql -h \$MARIADB_HOST -u \$MARIADB_USER -p\$MARIADB_PASSWORD -e 'SELECT VERSION();'"
echo ""

# Execute command or keep container running
if [ $# -eq 0 ]; then
    echo "No command provided - keeping container running for exec commands"
    exec tail -f /dev/null
else
    echo "Executing command: $@"
    exec "$@"
fi
