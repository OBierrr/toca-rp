# Arquitetura e mapa do código

## Duas formas de executar

- `dist/`: protótipo histórico estático. HTML, CSS, JavaScript e imagens locais, com dados simulados e persistência em localStorage. Nenhum backend, conta real ou segurança de acesso. Abra com `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist`.
- `web/` + `server/`: beta conectado. O Node serve HTML, CSS e JavaScript, recebe requisições `/api/*`, autentica, valida e consulta o banco. As mídias são gravadas em um volume dedicado; o navegador não se conecta ao PostgreSQL.
- `npm run demo`: ambiente descartável da versão conectada, usando a mesma API e migrações com PGlite (PostgreSQL embutido), contas fictícias e mídia temporária. Nenhuma conexão à VPS ou à variável `DATABASE_URL`.

```mermaid
flowchart LR
  Navegador[Navegador: web] -->|HTTP / HTTPS| App[Node.js: API e interface]
  subgraph Stack[Projeto Compose toca-rp]
    App -->|SQL parametrizado| DB[(PostgreSQL 17)]
    App --> Media[(Volume uploads)]
    DB --> PG[(Volume pgdata)]
  end
  Navegador -.->|Só após abrir mapa| OSM[OpenStreetMap tiles]
```

Na instalação padrão, somente `127.0.0.1:3817` é publicado; PostgreSQL permanece na rede interna. O proxy HTTPS, quando configurado pelo operador, fica à frente do app. Não há Redis obrigatório, filas externas nem integração de pagamentos. Chat e notificações usam polling. Consulte [VPS](VPS.md) para operação.

## Onde encontrar cada área

| Área | Interface | Regras e API | Persistência |
| --- | --- | --- | --- |
| Login/sessão | `web/live.js`: `renderAuth`, `initialize` | `server/app.mjs`, `server/security.mjs`: `/api/register`, `/api/login`, `/api/session`, `/api/logout` | `users`, `sessions` |
| Perfil e pensamento | `renderProfile`, editor de perfil, `dist/styles.css` | `domain.mjs`: `publicUser`, `saveProfile`; `security.mjs`: `profile` | `users.profile` |
| Mural e artes | `renderHome`, `postCard` | `app.mjs`: `/api/posts`, comentários, curtidas e `/api/uploads` | `posts`, `comments`, `likes`, `assets` + uploads |
| Fursonas | `fursonaCard`, editor de personagem | `domain.mjs`: `saveFursona`, `ownedAssets`; `/api/fursonas` | `fursonas` |
| Descoberta | `filters`, `personCard` | `domain.mjs`: `discover`, `accessibleUser`; `/api/people`, `/api/recommendations` | `users`, `follows`, `blocks` |
| Furmap | `web/nearby.js`, `web/geo.js` | `server/nearby.mjs`; `/api/nearby/*`; validação da grade | `nearby_locations` (migração 002) |
| Criadores | `creatorCard`, editor de vitrine | `domain.mjs`: `saveCreator`; `/api/creators`, `/api/creator` | `creators`, `assets` |
| Encontros | `eventCard`, editor de eventos | `domain.mjs`: `saveEvent`, `rsvp`, `getEvents`; `/api/events/*` | `events`, `rsvps`, `announcements` |
| Chat | `web/index.html`, `web/live.js`: `refreshThreads`, `openChat`, `refreshChat`, `sendChat`; `dist/chat.css` | `domain.mjs`: `startThread`, `thread`, `sendMessage`; `/api/conversations/*` | `conversations`, `messages`, `blocks` |
| Preferências/alertas | `web/live.js`: configurações, `onboarding`, notificações | `domain.mjs`: `notify`; `/api/prefs`, `/api/onboarding`, `/api/notifications` | `users.prefs`, `users.onboarded`, `notifications` |
| Moderação | rota `#moderacao`, formulário de denúncia | `domain.mjs`: `report`, `app.mjs`: `/api/reports`, `/api/admin/*` | `reports`, `moderation_log`, `users` |

Todos os nomes `app.mjs`, `domain.mjs`, `security.mjs` nessa tabela ficam em `server/`. As funções da interface conectada listadas sem arquivo ficam em `web/live.js`. As interfaces de protótipo correspondentes estão em `dist/app.js` e `dist/chat.js`.

## Fluxos que vale preservar

**Sessões e autorização.** O servidor gera tokens aleatórios, guarda hashes de sessão e a senha em scrypt, valida a origem e CSRF nas operações de escrita. Os cookies HTTP-only usam Secure quando a origem é HTTPS. Permissões de equipe são conferidas no servidor. Contas de administrador são criadas pelo console, sem senha padrão. Os papéis de interesse não liberam moderação.

**Chat.** Clique flutuante → lista de contatos e prévia → janela central. A primeira solicitação admite uma mensagem antes do aceite; após consentimento, os participantes podem conversar. Bloqueio bilateral impede acesso ao thread. A interface atualiza periodicamente. As mensagens persistem no banco, sem criptografia de ponta a ponta.

**Furmap.** `navigator.geolocation.getCurrentPosition` só é solicitado após ação. Coordenadas são reduzidas a uma célula de cerca de 5,5 km no navegador, revalidadas no servidor; busca e compartilhamento são mutuamente independentes. Publicar exige consentimento próprio e expira em 24h. O servidor retorna perfis participantes, centros aproximados da região e bandas de distância. Veja [FURMAP](FURMAP.md).

**Eventos.** A transação de RSVP bloqueia o registro do evento durante a contagem de vagas. Uma desistência promove a próxima pessoa da espera. Alterações de capacidade são checadas contra o número de confirmados. Avisos do organizador respeitam as preferências e silêncios do destinatário.

**Imagens.** Uploads estáticos PNG/JPEG/WebP passam por Sharp, são reprocessados para WebP, sem metadados, com tamanho/cota limitada. A associação de imagem ao conteúdo exige propriedade; galerias e publicações exigem créditos e autorização. A rota de mídia exige sessão. Antes de expansão, revisar autorização de leitura por mídia individual, políticas de exclusão e retenção.

## Projeto e dados

```text
toca-rp/
├── dist/              # Protótipo HTML/CSS/JS e artes reutilizadas
├── web/               # Interface conectada + Leaflet local
├── server/            # API, regras de negócio, PostgreSQL e validação
├── migrations/        # Esquema SQL versionado (001 e 002)
├── scripts/           # Operação, administrador, demo e verificações
├── tests/             # API, DOM simulado e operação
├── docs/              # Guias, decisões, artes e telas
├── .github/           # CI e modelos de contribuição
├── Dockerfile
├── compose.yaml
├── .env.example
└── package.json
```

O banco usa tabelas relacionais para relações e operações concorrentes; partes editáveis de perfil, preferências, personagens e eventos usam JSONB. Os arquivos SQL são a referência do esquema. Mudanças futuras devem adicionar migrações e preservar dados existentes.

## Limites

O código foi pensado para um beta pequeno, não como serviço pronto para operação pública de grande escala. As buscas e listagens são limitadas; alguns filtros e junções ocorrem em memória, há consultas por item e rate limit local ao processo. A interface não tem biblioteca de componentes. Não há verificação de e-mail/idade, criptografia de ponta a ponta, push, suporte automatizado a direitos de dados ou auditoria independente. Consulte [VALIDACAO](VALIDACAO.md) e [ACEITE](ACEITE.md) antes de implantação.
