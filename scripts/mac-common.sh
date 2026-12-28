#!/bin/bash
# Shared helpers for Finder .command launchers; compatible with macOS Bash 3.2.
export PATH="$HOME/.docker/bin:/opt/homebrew/bin:/usr/local/bin:/Applications/Docker.app/Contents/Resources/bin:$PATH"
mac_finish() {
 local result=$?
 trap - EXIT
 if [[ $result -ne 0 ]]; then
  printf '\n%s\n' 'Não foi possível concluir. Leia a mensagem acima.' 'Os dados existentes não foram apagados.'
 fi
 if [[ -t 0 && "${TOCA_NO_PAUSE:-0}" != 1 ]]; then
  printf '\n%s' 'Pressione Enter para fechar esta janela... '
  read -r ignored || true
 fi
 exit "$result"
}
mac_require_local_docker() {
 if [[ "$(uname -s)" != Darwin ]]; then printf '%s\n' 'Este atalho é para macOS. Em Linux, use scripts/toca.sh.' >&2; return 1; fi
 if ! command -v docker >/dev/null 2>&1; then printf '%s\n' 'Docker não encontrado. Abra o Docker Desktop e tente novamente.' >&2; return 1; fi
 if [[ -n "${DOCKER_HOST:-}" && "${DOCKER_HOST}" != unix://* ]]; then
  printf '%s\n' 'DOCKER_HOST aponta para outro servidor. Este atalho só opera Docker local.' >&2; return 1
 fi
 local context endpoint
 context="$(docker context show)"
 endpoint="$(docker context inspect --format '{{.Endpoints.docker.Host}}' "$context")"
 if [[ "$endpoint" != unix://* ]]; then
  printf '%s\n' 'O contexto Docker selecionado aponta para outro servidor.' 'Selecione o contexto local no Docker Desktop e tente novamente; nenhum contexto foi alterado.' >&2; return 1
 fi
 docker compose version >/dev/null
}
mac_start_docker() {
 if docker info >/dev/null 2>&1; then return 0; fi
 printf '%s\n' 'Abrindo Docker Desktop...'
 if ! open -a Docker; then printf '%s\n' 'Abra seu aplicativo Docker manualmente e tente novamente.' >&2; return 1; fi
 local attempts=0
 while ! docker info >/dev/null 2>&1; do
  attempts=$((attempts+1))
  if [[ $attempts -ge 90 ]]; then printf '\n%s\n' 'Docker ainda não ficou pronto. Aguarde a inicialização e execute o atalho novamente.' >&2; return 1; fi
  printf '.'
  sleep 2
 done
 printf '\n'
}
