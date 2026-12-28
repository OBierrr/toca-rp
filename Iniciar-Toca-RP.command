#!/bin/bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
source scripts/mac-common.sh
trap mac_finish EXIT
printf '%s\n' '🐾 Toca RP — iniciar no Mac' ''
mac_require_local_docker
mac_start_docker
if [[ ! -f .env ]]; then
 previous_containers="$(docker ps -a --filter label=com.docker.compose.project=toca-rp --format '{{.ID}}')"
 previous_volumes="$(docker volume ls --filter label=com.docker.compose.project=toca-rp --format '{{.Name}}')"
 if [[ -n "$previous_containers" || -n "$previous_volumes" ]]; then
  printf '%s\n' 'Já existe uma instalação Toca RP neste Docker, mas falta o .env nesta pasta.' 'Copie o .env da pasta anterior ou atualize o código dentro daquela pasta. Não remova volumes.' 'Nenhum segredo foi gerado e os containers não foram alterados.' >&2
  exit 1
 fi
 printf '%s\n' 'Primeiro acesso: vou configurar apenas esta cópia local.'
 contact=''
 while [[ ! "$contact" =~ ^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$ ]]; do
  printf '%s' 'Seu e-mail de suporte/moderação: '
  read -r contact
 done
 command -v openssl >/dev/null 2>&1 || { printf '%s\n' 'OpenSSL não encontrado no Mac.' >&2; exit 1; }
 db_secret="$(openssl rand -hex 32)"
 invite_secret="$(openssl rand -hex 24)"
 # Never overwrite a configuration if another launcher created it meanwhile.
 (umask 077; set -o noclobber; cat > .env <<ENV
APP_ORIGIN=http://localhost:3817
APP_PORT=3817
POSTGRES_PASSWORD=$db_secret
INVITE_CODE=$invite_secret
REGISTRATION_OPEN=false
MODERATION_CONTACT=$contact
ENV
 )
 unset db_secret invite_secret
 printf '%s\n' 'Configuração local criada. Nas próximas vezes ela será reutilizada.'
fi
site_origin="$(sed -n 's/^APP_ORIGIN=//p' .env | tr -d '\r' | tail -n 1)"
app_port="$(sed -n 's/^APP_PORT=//p' .env | tr -d '\r' | tail -n 1)"
if [[ "$site_origin" != "http://localhost:$app_port" || ! "$app_port" =~ ^[0-9]+$ ]]; then
 printf '%s\n' 'Este atalho espera uma configuração local: APP_ORIGIN=http://localhost:PORTA e APP_PORT=PORTA.' 'Seu .env foi preservado. Para uma configuração de VPS, siga docs/VPS.md.' >&2
 exit 1
fi
compose=(docker compose --project-name toca-rp --env-file .env -f compose.yaml)
"${compose[@]}" config --quiet
printf '\n%s\n' 'Subindo aplicação e banco. A primeira execução baixa as imagens e pode demorar.'
"${compose[@]}" up -d --build --wait
admin_count="$("${compose[@]}" exec -T db psql -U toca_rp -d toca_rp -tAc "SELECT count(*) FROM users WHERE role='admin' AND suspended=false" | tr -d '[:space:]')"
if [[ ! "$admin_count" =~ ^[0-9]+$ ]]; then printf '%s\n' 'Não foi possível verificar o administrador. Confira os logs do projeto.' >&2; exit 1; fi
if [[ "$admin_count" == 0 ]]; then
 printf '\n%s\n' 'Agora vamos criar sua conta administrativa. A senha não será exibida.'
 "${compose[@]}" exec app node scripts/admin.mjs create
fi
printf '\n%s\n' "Toca RP disponível em $site_origin" 'Entre com a conta que você criou. Pode fechar o Terminal; o Docker mantém o site ligado.' 'Para desligar apenas este projeto, abra Parar-Toca-RP.command.'
open "$site_origin"
