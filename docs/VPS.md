# Instalar o Toca RP em dois containers

Esta instalação é do beta conectado. O protótipo estático e a demo descartável são modos de teste independentes. Não há usuários fictícios, senhas padrão ou respostas automáticas na aplicação real.

## 1. Antes de executar

Necessários: Docker Engine, plugin Docker Compose v2 atual e Python 3. Ubuntu 24.04 costuma ter Python 3. Não execute scripts de instalação global do Docker na VPS compartilhada sem avaliar os serviços existentes. Este pacote não instala nem reinicia Docker, Nginx, Supabase ou serviços de outros projetos.

Confira o espaço em disco e os recursos livres. Os limites padrão são 512 MiB/1 CPU para a aplicação e 384 MiB/0,5 CPU para o banco. Isso limita processos em execução, não o consumo temporário do build. Disco, kernel e daemon Docker continuam compartilhados; não há promessa de isolamento absoluto.

Escolha uma pasta exclusiva, por exemplo `/opt/toca-rp`, e extraia o pacote nela. Não coloque arquivos nos diretórios do servidor.

## 2. Gerar a configuração

Dentro da pasta do projeto:

```bash
python3 scripts/setup.py
```

No primeiro teste, aceite `http://localhost:3817`. Informe um contato de moderação ativo. O script gera senha do banco e convite exclusivos em `.env` com permissão 0600; não substitui um arquivo existente. Não envie esse arquivo para Git ou conversas.

O cadastro está fechado por convite compartilhado do beta. Consulte `INVITE_CODE` no seu `.env` para entregá-lo individualmente às pessoas convidadas. Trocar esse valor revoga o código antigo, não as contas existentes. Cada pessoa usa sua própria senha. Não mude `REGISTRATION_OPEN` para `true` antes de preparar a operação de moderação.

## 3. Subir

```bash
bash scripts/toca.sh validate
bash scripts/toca.sh up
bash scripts/toca.sh status
```

São criados apenas os serviços `toca-rp-app` e `toca-rp-db` (o nome completo exibido pelo Docker pode incluir sufixo numérico). O PostgreSQL não tem porta publicada. A aplicação fica em `127.0.0.1:3817`. A rede e os volumes são exclusivos do projeto Compose `toca-rp`.

Não há `container_name`, modo privilegiado, socket do Docker montado ou redes externas compartilhadas. Não execute `docker system prune`, `docker volume prune`, `docker compose down -v` ou comandos gerais de limpeza para administrar este projeto.

Se 3817 estiver ocupado, altere `APP_PORT` e a porta de `APP_ORIGIN` no `.env` antes de subir.

## 4. Criar o administrador

```bash
bash scripts/toca.sh admin
```

O comando pergunta e-mail, apelido e senha em terminal interativo. A senha não é exibida nem passada na linha de comando. O avatar pode ser configurado depois no perfil. Não existe promoção automática do primeiro cadastro da internet para administrador.

A conta administrativa aparece com #Dev. O administrador pode designar moderadores pelo painel. Cargos comunitários (#Artista, #Fursuiter, #FursuitMaker, #Organizador e #Fotógrafo) não concedem permissões administrativas.

## 5. Primeiro acesso privado

No seu computador, abra um túnel SSH:

```bash
ssh -L 3817:127.0.0.1:3817 SEU_USUARIO@IP_DA_VPS
```

Depois acesse `http://localhost:3817`. Não use o IP público no navegador com `APP_ORIGIN` configurado para localhost; as requisições de escrita verificam a origem exata.

Validação básica sem instalar Node no host:

```bash
curl --fail http://127.0.0.1:3817/healthz
```

Se tiver Node 24 no computador/host, há um teste HTTP somente de leitura:

```bash
node scripts/smoke.mjs http://localhost:3817
```

Crie uma segunda conta, com o convite, em outro navegador ou janela privada. Faça o roteiro de `ACEITE.md`.

## 6. Domínio e HTTPS

Use um domínio próprio do projeto. Aponte-o para o proxy existente apenas depois de verificar como a empresa publica seus serviços. Os scripts não alteram DNS, firewall ou proxy.

Se o proxy Nginx roda no próprio host, o destino pode ser `http://127.0.0.1:3817`. Exemplo de bloco a ser ADAPTADO e inserido como novo virtual host, sem substituir configurações existentes:

```nginx
server {
    listen 443 ssl;
    server_name comunidade.seudominio.com;
    # Configure aqui os certificados válidos desse domínio.
    client_max_body_size 6m;
    location / {
        proxy_pass http://127.0.0.1:3817;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 35s;
    }
}
```

Esse trecho sozinho não instala certificados nem configura o redirecionamento de HTTP para HTTPS. Valide o arquivo com `nginx -t` antes de qualquer recarga. Se o proxy roda em outro container, `127.0.0.1` aponta para o próprio proxy; será necessário revisar o encaminhamento para o host. Este pacote não conecta automaticamente o projeto às redes do servidor.

No `.env`, configure exatamente:

```dotenv
APP_ORIGIN=https://comunidade.seudominio.com
```

Aplique a mudança com `bash scripts/toca.sh start`. Com origem HTTPS, o cookie passa a ser `Secure`; o domínio deve servir HTTPS de verdade. Senhas e sessões não devem trafegar por HTTP na internet. O backend não confia arbitrariamente em `X-Forwarded-For`; o proxy pode aplicar limites adicionais por IP real.

## 7. Operação diária

```bash
bash scripts/toca.sh stop     # para apenas este projeto
bash scripts/toca.sh start    # liga/recria com a configuração atual, sem novo build
bash scripts/toca.sh status
bash scripts/toca.sh logs
```

Parar ou recriar os containers preserva os volumes. `unless-stopped` respeita a parada manual até você mandar ligar. Reiniciar o daemon Docker, a VPS ou remover volumes afeta mais do que este projeto; esses comandos não estão nos scripts fornecidos.

Para atualizar código, faça backup antes e use `bash scripts/toca.sh up`. As migrações devem ser preservadas e evoluídas com novos arquivos, sem editar dados manualmente no banco do servidor. O executor aplica uma vez cada arquivo numerado de `migrations/` e registra a versão. Novas migrações devem ser testadas com um backup restaurado antes de atualizar a instalação real.

## 8. Backup e restauração

```bash
bash scripts/backup.sh
```

O script para a aplicação brevemente, gera dump do PostgreSQL e copia as mídias, preservando a consistência entre eles. O banco precisa estar rodando. Se a aplicação já estava parada, ela permanece parada; se estava ligada, volta a ser ligada ao final, inclusive em erro. O backup inclui `.env`, dados pessoais e mensagens privadas. Mantenha-o protegido e copie para fora da VPS.

Para restaurar um backup confiável do próprio projeto:

```bash
bash scripts/restore.sh /opt/toca-rp/backups/AAAAMMDDTHHMMSSZ --confirm
```

Isso substitui o banco atual e sobrepõe os arquivos de mídia. Arquivos antigos sem referência podem permanecer no volume. A restauração verifica checksums e exige que os containers já existam e o banco esteja acessível. Em caso de falha, mantém a aplicação parada para você verificar; não tenta esconder uma restauração incompleta. Não reabre automaticamente o cadastro e não troca segredos do `.env` atual.

Antes de restaurar, preserve um backup do estado atual. Faça um ensaio em VPS/VM separada, sem conectar volumes do servidor e sem rodar duas cópias sobre o mesmo volume.

## 9. Recuperação de acesso

No beta, a recuperação é administrativa. Confirme manualmente a identidade do titular, depois execute:

```bash
bash scripts/toca.sh reset-password
```

A redefinição revoga as sessões da conta. Não há envio automático de e-mail nem verificação documental de idade. O texto de privacidade do site é uma descrição técnica inicial e precisa ser revisado pelo operador para definir retenção, suporte e tratamento de solicitações antes da expansão.
