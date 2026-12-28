#!/bin/bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
source scripts/mac-common.sh
trap mac_finish EXIT
printf '%s\n' '🐾 Toca RP — parar no Mac' ''
mac_require_local_docker
if ! docker info >/dev/null 2>&1; then printf '%s\n' 'O Docker local já está parado. Não há nada para desligar.'; exit 0; fi
if [[ ! -f .env ]]; then printf '%s\n' 'Esta pasta ainda não foi configurada. Não há nada para desligar.'; exit 0; fi
docker compose --project-name toca-rp --env-file .env -f compose.yaml stop
printf '\n%s\n' 'Toca RP desligado. Seu banco, imagens e contas continuam salvos.' 'Para ligar novamente, abra Iniciar-Toca-RP.command.'
