# Migration Runner Container
# Executes TypeScript migration scripts between MariaDB source and PostgreSQL target

FROM node:20-alpine

# Install system dependencies
# - git: Clone repository at runtime
# - postgresql-client: psql commands for PostgreSQL operations
# - mysql-client: mysql commands for MariaDB operations
RUN apk add --no-cache \
    git \
    postgresql-client \
    mysql-client

# Enable corepack and install pnpm
# Package manager version specified in package.json: pnpm@10.28.0
RUN corepack enable && \
    corepack prepare pnpm@latest --activate

# Set working directory
WORKDIR /app

# Set production environment
ENV NODE_ENV=production

# Volume mount points for persistent data:
# - /app/checkpoint: Checkpoint files for resumable migrations
# - /app/migration-output: Migration output files and logs
# - /app (optional): Mount repository to skip git clone step
VOLUME ["/app/checkpoint", "/app/migration-output"]

# Copy entrypoint script
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Set entrypoint
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]

# Default command: keep container running for exec commands
CMD ["tail", "-f", "/dev/null"]
