#!/bin/bash

set -a; . ./.env; set +

# 1. Create the user with password
sudo -u postgres psql -c "CREATE USER rhosyn WITH PASSWORD 'd2e30b75ca48065ea27d112016b797ed';"

# 2. Create the database owned by that user
sudo -u postgres psql -c "CREATE DATABASE rhosyngsd OWNER rhosyn;"

# 3. Grant all privileges on the database to the user
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE rhosyngsd TO rhosyn;"

# 4. If your app needs to create extensions (like uuid-ossp), grant superuser temporarily or:
sudo -u postgres psql -d rhosyngsd -c "GRANT ALL ON SCHEMA public TO rhosyn;"