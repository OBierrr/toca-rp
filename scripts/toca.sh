#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
compose=(docker compose --project-name toca-rp --env-file .env -f compose.yaml)
case "${1:-help}" in
 validate) "${compose[@]}" config --quiet ;;
 up) "${compose[@]}" config --quiet; "${compose[@]}" up -d --build --wait ;;
 start) "${compose[@]}" up -d --no-build --wait ;;
 stop) "${compose[@]}" stop ;;
 status) "${compose[@]}" ps ;;
 logs) "${compose[@]}" logs --tail=100 -f app ;;
 admin) "${compose[@]}" exec app node scripts/admin.mjs create ;;
 reset-password) "${compose[@]}" exec app node scripts/admin.mjs reset ;;
 *) printf '%s\n' 'Uso: bash scripts/toca.sh {validate|up|start|stop|status|logs|admin|reset-password}' ;;
esac
