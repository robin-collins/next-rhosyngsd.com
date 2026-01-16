#!/bin/bash
# Database initialization script for rhosyngsd.com
# Run this after Docker Compose is up
#
# This is a shell wrapper around the TypeScript implementation.
# For programmatic usage, use: pnpm db:init

set -e

echo "🐕 Initializing rhosyngsd.com database..."
echo ""

# Load environment variables
# if [ -f .env ]; then
#     export $(grep -v '^#' .env | xargs)
# fi

# Default values
DB_HOST="${POSTGRES_HOST:-localhost}"
DB_PORT="${POSTGRES_PORT:-5432}"
DB_NAME="${POSTGRES_DB:-rhosyngsd}"
DB_USER="${POSTGRES_USER:-rhosyngsd}"

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL..."
until pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" 2>/dev/null; do
    echo "   PostgreSQL is unavailable - sleeping"
    sleep 2
done
echo "✅ PostgreSQL is ready!"
echo ""

# Check if database exists
if PGPASSWORD="$POSTGRES_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
    echo "📦 Database '$DB_NAME' already exists"
else
    echo "📦 Creating database '$DB_NAME'..."
    PGPASSWORD="$POSTGRES_PASSWORD" createdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME"
fi

# Run schema
echo "📋 Applying schema..."
PGPASSWORD="$POSTGRES_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f reference/schema.sql

echo ""
echo "✅ Database initialization complete!"
echo ""
echo "Tables created:"
PGPASSWORD="$POSTGRES_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "\dt"
echo ""
echo "Views created:"
PGPASSWORD="$POSTGRES_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "\dv"
echo ""
echo "Extensions enabled:"
PGPASSWORD="$POSTGRES_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT extname FROM pg_extension WHERE extname != 'plpgsql' ORDER BY extname;"
