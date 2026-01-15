#!/bin/bash

docker volume create rhosyngsd_postgres_data 
docker volume create rhosyngsd_photo_data 
rm -f scripts/migration/checkpoint.json  

docker-compose -f docker-compose.migration.yml up -d postgres
docker-compose -f docker-compose.migration.yml up -d mariadb
sleep 5
docker-compose -f docker-compose.migration.yml up -d
sleep 5
docker-compose -f docker-compose.migration.yml exec migration-runner pnpm migrate --all
