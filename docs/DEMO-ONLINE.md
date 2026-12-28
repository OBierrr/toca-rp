# Demonstração online

A [demo pública da Toca RP](https://obierrr.github.io/toca-rp/) é uma vitrine interativa das telas do beta. Ela reutiliza a interface de `web/` e os estilos de `dist/`. O script `scripts/build-pages.mjs` prepara uma versão estática, com `demo/mock-api.js` substituindo as chamadas da API. Os arquivos da aplicação real são preservados.

## O que experimentar

Você entra diretamente como Kohaku, um perfil fictício com acesso à moderação de exemplo.

- Mural e artes: publicar texto, curtir, comentar, enviar uma imagem local com créditos.
- Perfil: editar apelido, avatar, papéis, pensamento e visualizar o perfil público; criar, editar e excluir fursonas.
- Explorar: filtrar pessoas por cidade, interesse ou papel; visitar perfis, seguir e bloquear.
- Criadores: consultar portfólios, filtrar disponibilidade e editar sua vitrine.
- Encontros: confirmar presença, experimentar lista de espera, criar um encontro, publicar avisos e silenciar notificações.
- Conversas: abrir contatos, aceitar pedidos, mandar mensagens e receber uma resposta simulada.
- Furmap: abrir o mapa esquemático, simular busca por região, raio e consentimento, desligar compartilhamento.
- Preferências, boas-vindas, notificações, denúncias e moderação: experimentar as ações na própria sessão.

As pessoas, eventos, conversas e distâncias são exemplos. A demo não representa uma comunidade ativa. Não há login, cadastro, comunicação entre visitantes, geolocalização real, mapas de terceiros ou banco de dados. Textos e imagens selecionados ficam em memória da aba; recarregar ou usar **Reiniciar** restaura o exemplo. A hospedagem estática pode registrar o acesso ao site conforme as políticas do GitHub.

## Executar a mesma versão localmente

Use Node.js 24 e Python 3:

```bash
npm ci
npm run build:pages
python3 -m http.server 8080 --bind 127.0.0.1 --directory .pages-build
```

Abra [http://localhost:8080](http://localhost:8080). A pasta gerada é ignorada pelo Git e pode ser recriada a qualquer momento. Para verificar os fluxos use `node --test tests/pages-demo.test.mjs`.

## Publicar com GitHub Pages

Em um repositório público que você administra:

1. Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**.
2. Envie o código à branch `main`. O workflow **Publicar demonstração** compila, testa e publica a pasta `.pages-build`. Se necessário, execute-o manualmente na aba Actions.
3. Verifique o endereço exibido no ambiente `github-pages`. Em um fork, ajuste os links da demo no README, neste guia e o link de código-fonte em `scripts/build-pages.mjs` para o novo repositório.

Somente os arquivos estáticos gerados são publicados. Não há necessidade de secrets, VPS, Docker ou PostgreSQL para essa versão. Para uma instalação completa, siga os guias [Mac](MAC.md) ou [VPS](VPS.md), com os dois serviços Docker originais.
