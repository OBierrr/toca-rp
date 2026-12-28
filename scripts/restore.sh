#!/usr/bin/env bash
set -euo pipefail
umask 077
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
[[ "${2:-}" == --confirm ]] || { printf '%s\n' 'Uso: bash scripts/restore.sh /caminho/do/backup --confirm' 'A restauração substitui o banco atual do Toca RP.' >&2; exit 1; }
backup_dir="$(realpath -- "${1:?Informe a pasta do backup}")"
[[ -f "$backup_dir/database.dump" && -f "$backup_dir/media.tar.gz" ]] || { printf '%s\n' 'Backup incompleto.' >&2; exit 1; }
(cd "$backup_dir" && sha256sum -c SHA256SUMS)
compose=(docker compose --project-name toca-rp --env-file .env -f compose.yaml)
app_id="$("${compose[@]}" ps -aq app)"
[[ -n "$app_id" ]] || { printf '%s\n' 'Crie os containers antes de restaurar.' >&2; exit 1; }
# Validate archive paths before extracting operator-selected backup bytes.
while IFS= read -r entry; do case "$entry" in /*|../*|*/../*) printf '%s\n' 'Caminho inseguro no backup.' >&2; exit 1;; esac; done < <(tar -tzf "$backup_dir/media.tar.gz")
restore_dir="$(mktemp -d)"
trap 'rm -rf -- "$restore_dir"' EXIT
tar --no-same-owner --no-same-permissions -xzf "$backup_dir/media.tar.gz" -C "$restore_dir"
"${compose[@]}" stop app
"${compose[@]}" exec -T db pg_restore -U toca_rp -d toca_rp --clean --if-exists --no-owner --exit-on-error < "$backup_dir/database.dump"
for media_file in "$restore_dir"/*.webp; do
 [[ -f "$media_file" && ! -L "$media_file" ]] || continue
 [[ "$(basename -- "$media_file")" =~ ^[a-f0-9]{32}\.webp$ ]] || { printf '%s\n' 'Nome de mídia inválido.' >&2; exit 1; }
 chmod 644 "$media_file"
 docker cp "$media_file" "$app_id:/data/uploads/$(basename -- "$media_file")"
done
"${compose[@]}" start app
printf '%s\n' 'Banco e mídias restaurados. Valide login e imagens. Arquivos antigos sem referência podem permanecer no volume.'
