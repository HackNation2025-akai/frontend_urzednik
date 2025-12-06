#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

# Zatrzymaj i usuń kontener/volume frontendu
docker compose down -v

# Opcjonalnie wyczyść lokalne zależności/dev cache
rm -rf node_modules .vite

