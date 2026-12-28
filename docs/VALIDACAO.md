# Verificação para a abertura do código — 28/12/2026

- Fonte recuperada: beta 0.2.0, incluindo os scripts Mac e correção de entrada de senha.
- `npm ci`, `npm run check` e `npm test`: 32 testes passaram na preparação da distribuição aberta. Sem Docker Engine neste ambiente.
- `npm run demo`: ambiente local descartável iniciado com a mesma API e SQL (PGlite); criação de contas fictícias, perfil, galeria, vitrine, publicação, encontro, conversa e compartilhamento aproximado exercitados durante a carga dos exemplos.
- Navegador Chromium real em modo headless: entrada com a conta fictícia, feed, contatos, chat, perfil, fursonas, descoberta, criadores, encontro/detalhes, Furmap/lista, preferências, boas-vindas, artes, notificações e moderação renderizados sem erros JavaScript observados durante a captura das 17 telas. Recursos externos bloqueados na captura; mapa de ruas, geolocalização física e layout móvel não foram validados nessa sessão.
- Alterações de distribuição: README/guia de arquitetura/ideias/adaptação, demo local, licença e atribuições, modelos de contribuição, CI; perfil inicial do administrador agora é neutro, sem avatar pessoal pré-carregado. Dados de teste e artes permanecem separados da instalação real.

Não foi testada uma instalação nativa em Docker nesta revisão. Na execução local anterior do autor, o build e os dois healthchecks tiveram sucesso, mas a correção posterior do formulário de senha exige validar o comportamento no Mac real. Antes de exposição pública, execute o roteiro de aceite e uma revisão de segurança e privacidade.

---

## Registro histórico — 15/10/2026

## Aprovado no ambiente de desenvolvimento

- `npm run check`: sintaxe JavaScript e shell; estrutura do Compose com exatamente dois serviços; banco sem porta pública; publicação da aplicação em loopback; limites de recursos e aplicação sem root.
- `npm test`: 32 testes automatizados de integração/operação/interface (15 da base, 9 do Furmap, 6 dos atalhos do Mac e 2 do fluxo de senha administrativa), usando endpoints HTTP reais e o SQL da aplicação executado por PostgreSQL embutido (PGlite).
- Senha administrativa: entrada vazia, curta ou longa demais solicita outra tentativa sem revelar o conteúdo; limites de 12 e 128 caracteres aceitos e falhas do terminal propagadas. A leitura oculta também foi exercitada em pseudoterminal Linux; o Terminal do macOS precisa de verificação local.
- Fluxos de interface testados com JSDOM: boas-vindas, editar/remover pensamento e visão de visitante, fursonas, vitrine, criação/participação em evento, descoberta e preferências.
- Segurança e isolamento: convite e maioridade, sessão/CSRF/origem, perfil sem e-mail público, papéis de equipe, propriedade de imagens/personagens/publicações, bloqueio bilateral, acesso a mensagens apenas por participantes, solicitação com uma mensagem inicial, evidência de denúncias, suspensão com revogação de sessão.
- Furmap: consentimentos separados, busca sem publicação/persistência, redução antes do envio, validação adicional no servidor, distâncias por faixas, bloqueios, perfis ocultos/suspensos, expiração de 24 horas e remoção imediata. Leaflet real foi executado contra DOM simulado, sem serviços de localização ou imagens externas reais.
- Uploads: rejeição de SVG/texto, reprocessamento de imagem, exigência de autoria e impedimento de reutilizar uma imagem alheia como própria.
- Eventos: pedidos concorrentes não ultrapassam capacidade; cancelamento promove espera; só organizador publica avisos; preferências de notificações são respeitadas.
- Operação: setup não sobrescreve segredos; backup usa somente o projeto toca-rp e preserva o estado ligado/desligado, inclusive em falha de dump. A execução desses testes operacionais usa um substituto de Docker e não containers reais.
- `npm audit --omit=dev`: 0 vulnerabilidades conhecidas reportadas na consulta das dependências de produção desta entrega. Isso não constitui auditoria de segurança do sistema.
- Atalhos Mac: configuração/reutilização, criação única do administrador, abertura do Docker fechado, recusa de contexto remoto/configuração de VPS e parada exclusiva do projeto. Testes com comandos substitutos, sem Finder ou Docker Desktop reais.
- `git diff --check`: sem problemas de espaços/conflitos.

## Ainda obrigatório na VPS

Este ambiente NÃO dispõe de Docker Engine nem do plugin Docker Compose. Portanto NÃO foram executados:

1. Build do Dockerfile e instalação das dependências dentro da imagem.
2. Inicialização e healthchecks dos dois containers com PostgreSQL 17 nativo.
3. Teste de reinício com volumes Docker e restauração real de pg_dump/pg_restore.
4. Verificação visual com navegador real, celular e teclado virtual; permissões de localização do macOS/navegador e imagens reais do mapa.
5. Integração com proxy, certificados HTTPS, DNS e medição de impacto na VPS compartilhada.

A migração usa SQL compatível com PostgreSQL e os testes exercitam esse SQL; o mecanismo embutido e o DOM simulado não substituem as verificações acima. Não classificar esta entrega como lançamento público auditado. Executar `docs/ACEITE.md` em beta fechado e só ampliar depois de aprovar operação, suporte e moderação.

## Evolução de produto ainda pendente

Idade/e-mail não têm verificação externa. Recuperação automática por e-mail, notificações push, pagamentos, chamadas, moderação automática, exportação/exclusão autônoma de conta e criptografia de ponta a ponta não estão implementados. Suporte, retenção e solicitações sobre dados são responsabilidade do operador no beta.
