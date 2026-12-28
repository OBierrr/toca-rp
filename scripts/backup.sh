#!/usr/bin/env bash
set -euo pipefail
umask 077
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
compose=(docker compose --project-name toca-rp --env-file .env -f compose.yaml)
backup_dir="$(pwd)/backups/$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$backup_dir/media"
app_id="$("${compose[@]}" ps -aq app)"
[[ -n "$app_id" ]] || { printf '%s\n' 'O container app ainda não existe.' >&2; exit 1; }
"${compose[@]}" exec -T db pg_isready -U toca_rp -d toca_rp >/dev/null
running="$(docker inspect --format '{{.State.Running}}' "$app_id")"
cleanup() { if [[ "$running" == true ]]; then "${compose[@]}" start app >/dev/null; fi; }
trap cleanup EXIT
if [[ "$running" == true ]]; then "${compose[@]}" stop app >/dev/null; fi
"${compose[@]}" exec -T db pg_dump -U toca_rp -d toca_rp --format=custom > "$backup_dir/database.dump"
docker cp "$app_id:/data/uploads/." "$backup_dir/media/"
tar -C "$backup_dir/media" -czf "$backup_dir/media.tar.gz" .
rm -rf -- "$backup_dir/media"
cp .env "$backup_dir/config.env"
(cd "$backup_dir" && sha256sum database.dump media.tar.gz > SHA256SUMS)
printf '%s\n' "Backup concluído: $backup_dir" 'Contém dados privados e segredos. Mantenha uma cópia protegida fora da VPS.'
