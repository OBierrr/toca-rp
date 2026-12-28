# Guia de adaptação para outras comunidades

Você pode aproveitar as ideias, adaptar a interface ou usar a aplicação como base para um novo projeto. Comece pelo caminho de menor custo para sua equipe.

## Quero só entender as ideias

Leia [IDEIAS](IDEIAS.md), veja as [telas](TELAS.md) e discuta os fluxos com sua comunidade. As decisões mais valiosas podem ser aplicadas em qualquer stack: consentimento separado no mapa, cargos comunitários sem privilégio, convite para conversar e controle de presença em eventos.

## Quero aproveitar o visual

1. Sirva `dist/` localmente com `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` e abra o localhost:8080.
2. Encontre o HTML base em `dist/index.html`, os estilos de cor/raio/layout em `dist/styles.css` e o chat em `dist/chat.css`.
3. Os dados fictícios ficam em `dist/app.js` e `dist/chat.js`. Não use o armazenamento local como autenticação nem como banco multiusuário.
4. Se quiser a versão conectada, use `web/index.html`, `web/live.js`, `web/live.css`, `web/geo.js` e `web/nearby.js` junto aos estilos/imagens de `dist/`.
5. Troque a identidade visual e avatares por criações próprias ou autorizadas, conforme [ARTES](ARTES.md).

## Quero importar apenas funções

| Função | Comece por | Cuidado ao integrar |
| --- | --- | --- |
| Chat | `web/live.js`, `dist/chat.css`, `server/domain.mjs`, endpoints `/api/conversations` | Autenticação, participantes, bloqueios, aceite, persistência, limites e leitura. Substitua a camada de sessão pela sua. |
| Furmap | `web/geo.js`, `web/nearby.js`, `server/nearby.mjs`, `migrations/002_nearby.sql` | Preserve redução antes do envio, consentimentos distintos e retenção de 24h. A lógica usa perfil/blocks da aplicação. Não publique posições reais de exemplo. |
| Perfil/galeria | `renderProfile`, funções `saveProfile` / `saveFursona`, `security.mjs` | Dono versus visitante, autoria, validação e moderação. |
| Encontros | `eventCard`, `saveEvent`, `rsvp`, migração 001 | Preserve a transação de capacidade e fila; configure timezone, locais e política de fotografias. |
| Vitrine | `creatorCard`, `saveCreator`, regras de galeria | O contato não é uma transação financeira: não apresente garantia inexistente. |

As funções não são bibliotecas isoladas para copiar e executar sem dependências. Leia [ARQUITETURA](ARQUITETURA.md) e porte a autorização, esquema, validação, tratamento de erros e testes junto da funcionalidade.

## Quero criar meu fork completo

- Troque nome, textos regionais, logotipo e paleta: `dist/index.html`, `web/index.html`, `dist/app.js`, `web/live.js`, `dist/styles.css`, `web/live.css`.
- Ajuste cidades (`server/security.mjs`), interesses, rótulos de papéis (`web/live.js`, `server/security.mjs`) e fuso horário (`date` e campos de evento em `web/live.js`). A tela Furmap também possui centro inicial em Rio Preto no arquivo `web/nearby.js`.
- Mude o nome de projeto Compose, porta, scripts de operação, prefixos de volumes/backups e testes de isolamento juntos se for executar várias instalações. Não compartilhe volumes entre elas.
- Gere novos segredos com `scripts/setup.py` ou o atalho Mac. Ajuste `APP_ORIGIN`, contato de suporte, convite e regra de entrada. Defina quem modera.
- Substitua as regras de convivência e o aviso de privacidade de acordo com a operação real. A base atual usa declaração 18+ e conteúdo SFW; avalie requisitos, políticas, acesso aos dados e proteção de pessoas antes de abrir.
- Revise os [limites](ARQUITETURA.md#limites), faça os testes e execute [ACEITE](ACEITE.md) com duas contas antes da abertura.

## Desenvolvimento

`npm ci` instala as dependências registradas. `npm run demo` oferece um ambiente efêmero com dados fictícios. `npm run check` verifica sintaxe e invariantes do Compose; `npm test` executa a suíte. Para integração com PostgreSQL nativo, use o [guia de VPS](VPS.md) numa máquina local/VM com Docker. O guia [MAC](MAC.md) facilita o primeiro acesso no Mac.

Cuide dos dados desde o primeiro commit: não compartilhe `.env`, dumps, uploads, logs ou capturas com pessoas reais. Use novas credenciais e exemplos reservados (`example.com`).
