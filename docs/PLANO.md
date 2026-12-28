# Toca RP — plano de implementação e abertura do beta

Objetivo: transformar a interface aprovada em uma comunidade local 18+, inteiramente SFW, com dados reais e operação independente dos sistemas do servidor. Este pacote entrega uma primeira implementação de beta; “implementado” não significa auditado ou aprovado para abertura irrestrita.

## Arquitetura decidida

- Container `app`: Node.js 24, interface, API HTTP e arquivos de mídia. O mesmo domínio atende tudo; não há CORS aberto.
- Container `db`: PostgreSQL 17, acessível apenas pela rede interna do projeto.
- Projeto Compose fixo `toca-rp`, volumes próprios `toca-rp_pgdata` e `toca-rp_uploads`; nenhum banco, diretório, segredo ou rede de outros projetos é utilizado.
- Aplicação publicada inicialmente apenas em `127.0.0.1:3817`. HTTPS vem do proxy existente, configurado uma única vez com um domínio próprio. Um túnel SSH serve para o primeiro teste privado.
- Sem Redis, filas externas, pagamentos ou outro container obrigatório. O chat e as notificações usam consultas periódicas, adequadas ao beta pequeno.
- A demonstração original continua em `dist/`. A interface conectada está em `web/`; não importa dados fictícios do navegador para o banco real.

## Etapas e critérios de aceite

| Etapa | Entregas | Critérios de aceite |
|---|---|---|
| 1. Fundação | Migrações, cadastro por convite, login, sessões, perfis, regras 18+/SFW | Senha protegida por scrypt; sessão pode ser revogada; e-mail nunca aparece em perfis públicos; uma pessoa não altera a outra; cargo de equipe é administrativo |
| 2. Fursonas | Vários personagens, espécie, descrição, referências e galeria com créditos | Criar/editar/excluir apenas personagens próprios; cada imagem exige crédito e declaração de autorização; avatar e pensamento permanecem independentes; pensamento vazio fica oculto para visitantes |
| 3. Afinidades | Busca por apelido, cidade aproximada, interesses e papéis comunitários | Cidade e interesse combinam no filtro; bloqueios se aplicam nos resultados; endereço e coordenadas da residência não são coletados |
| 4. Criadores | Página de portfólio, serviços, links, status de encomendas | Aberta/fechada/trocas disponíveis; sem checkout, intermediação ou selo de garantia; papéis comunitários não concedem acesso administrativo |
| 5. Encontros | Local público, data/fuso, capacidade, presença, espera, avisos e acessibilidade | Contagem não ultrapassa capacidade com requisições concorrentes; cancelamento promove a primeira pessoa da espera; só organizador administra o evento; política de fotografias explícita |
| 6. Boas-vindas | Apresentação opcional, interesses e recomendações | Não exige fursuit, desenho, documento público ou nome civil; aceita participar só para conhecer pessoas; recomendações por interesses declarados e cidade |
| 7. Notificações | Mensagens, comentários, avisos de eventos e configurações | Preferências respeitadas ao gerar notificações; silenciar um encontro não silencia os demais; leitura só pelo destinatário |
| 8. Interações e moderação | Mural, artes, comentários, seguir, solicitações de conversa, bloqueio bilateral e denúncias | Conversa privada só para participantes; pedido não aceito permite uma mensagem inicial; bloqueio impede contato; moderador vê evidência de mensagens somente quando denunciada; suspensão revoga sessões |
| 9. Operação | Dockerfile, Compose, setup, healthchecks, backup e restauração | Exatamente dois serviços; PostgreSQL sem porta pública; serviço com limites; desligar/ligar mantém dados; restauração inclui banco e mídia |

## Atualização Furmap

Geolocalização adicionada ao beta com consentimentos de busca e compartilhamento separados, regiões aproximadas, mapa de ruas opcional e publicação por 24 horas. Detalhes técnicos e critérios de privacidade em `FURMAP.md`. Não há posição ao vivo nem histórico de trajetos.

## O que foi deliberadamente adiado

- Verificação documental de idade e e-mail, recuperação automática por e-mail, notificações push/e-mail, chamadas e sincronização WebSocket. Recuperação de acesso no beta é administrativa após verificação manual da identidade.
- Pagamentos, avaliação de prestadores, caronas, envio de anexos no chat e classificação automática de conteúdo SFW.
- Automação de exclusão de conta e exportação de dados. No beta, solicitações são atendidas pelo administrador; o aviso de privacidade precisa indicar um contato real.

Esses itens não são anunciados como disponíveis. A declaração de maioridade é autodeclaratória e não comprova idade. A moderação humana e o contato de suporte precisam ser definidos antes de convidar pessoas.

## Ordem de implantação

1. Revisar o domínio, os recursos livres e a existência do Docker na VPS; não instalar nem reiniciar serviços do servidor por estes scripts.
2. Executar setup e criar `.env` com segredos exclusivos; revisar as informações públicas e o contato de moderação.
3. Validar `docker compose config`, subir os dois serviços e criar o administrador pelo console local.
4. Testar por túnel SSH; verificar com duas contas e dois navegadores; nunca reutilizar a conta da prévia como autenticação real.
5. Fazer backup e restaurar numa instalação de teste isolada antes de aceitar conteúdo importante.
6. Configurar um domínio próprio no proxy HTTPS e testar sessões, upload, limites e acesso externo.
7. Convidar um grupo pequeno e acompanhado de adultos; recolher feedback de artistas, fursuiters, makers e recém-chegados.
8. Só ampliar após corrigir os problemas do beta e definir moderação, política de privacidade e rotina de manutenção.

## Verificações de entrega

A suíte de API cobre autorização, isolamento entre contas, sessões/CSRF, bloqueios, solicitações privadas, propriedade de conteúdo, créditos, capacidade/espera, preferências e notificações. Quando Docker não estiver disponível, usa PostgreSQL embutido via PGlite para executar o mesmo SQL. Isso NÃO substitui build e teste dos containers com PostgreSQL nativo. A instalação real precisa executar `scripts/smoke.mjs` e a conferência visual em desktop/celular. Limites do ambiente são registrados em `VALIDACAO.md`.

## Condições para abrir o beta

- [ ] Build e healthchecks dos dois containers aprovados na VPS.
- [ ] HTTPS, domínio próprio e `APP_ORIGIN` idênticos; cookie seguro em produção.
- [ ] Duas contas reais exercitaram os seis recursos, inclusive em celular.
- [ ] Backup e restauração testados, com cópia fora da VPS.
- [ ] Moderador responsável, regras e contato de suporte definidos.
- [ ] Aviso de privacidade e procedimento de idade/exclusão revisados para a operação real.
- [ ] Recursos da VPS e impacto nos sistemas do servidor observados durante o teste.
