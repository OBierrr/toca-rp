#!/usr/bin/env python3
"""Generate this project's configuration without changing host services."""
import os
import re
import secrets
from pathlib import Path
from urllib.parse import urlsplit

root = Path(__file__).resolve().parent.parent
file = root / '.env'
if file.exists():
    raise SystemExit('O .env já existe. Nenhum segredo foi alterado.')
origin = input('Origem do site [http://localhost:3817]: ').strip() or 'http://localhost:3817'
u = urlsplit(origin)
if u.scheme not in ('https', 'http') or not u.netloc or u.username or u.password or u.path not in ('', '/') or u.query or u.fragment:
    raise SystemExit('Informe somente uma origem HTTP/HTTPS válida, sem caminho.')
contact = input('E-mail de suporte/moderação: ').strip()
if not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+', contact):
    raise SystemExit('Informe um e-mail válido.')
config = f'APP_ORIGIN={u.scheme}://{u.netloc}\nAPP_PORT=3817\nPOSTGRES_PASSWORD={secrets.token_hex(32)}\nINVITE_CODE={secrets.token_hex(24)}\nREGISTRATION_OPEN=false\nMODERATION_CONTACT={contact}\n'
fd = os.open(file, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
with os.fdopen(fd, 'w') as stream:
    stream.write(config)
print('Configuração criada em .env. O convite do beta está nesse arquivo. Guarde os segredos em local protegido.')
