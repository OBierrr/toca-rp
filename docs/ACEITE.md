# Roteiro do primeiro teste na VPS

Use duas contas de adultos e dois navegadores separados. Não use dados privados de clientes ou do servidor.

1. Verificar que app e db ficam saudáveis e que só 3817 no loopback é publicado. Confirmar que o banco não aceita conexões pela internet.
2. Criar administrador pelo console. Tentar cadastro sem convite e sem declaração de maioridade: ambos devem falhar. Criar a segunda conta com convite.
3. Completar as boas-vindas sem fursona e sem fursuit. Selecionar interesses e verificar sugestões; editar interesses depois pelo menu da conta.
4. Alterar avatar, cidade, cargos e pensamento. Ver como visitante. Esvaziar o pensamento: o dono vê o convite cinza e a outra conta não vê balão.
5. Criar duas fursonas, escolher principal, adicionar referências com créditos e links. Verificar autoria, editar e excluir uma delas.
6. Criar vitrine e alternar encomendas abertas/fila fechada/trocas. Usar o filtro e iniciar contato. Confirmar que não existe checkout.
7. Encontrar pessoas por cidade, interesse e papel. Desabilitar aparecer em descobertas e verificar que o perfil sai dos resultados.
8. Criar encontro com capacidade 1, local público, acessibilidade, regras de fursuit e fotografias. Ambas as contas tentam presença: uma confirma, outra espera. Cancelar a primeira e verificar promoção da segunda. Aumentar capacidade e verificar a fila. Só o organizador edita ou publica avisos.
9. Silenciar um encontro e publicar um aviso pela outra conta. A conta silenciada não recebe o aviso, mas continua podendo ler a página. Desativar uma categoria de notificações e conferir sua persistência.
10. Publicar texto e imagem com créditos. Curtir e comentar. Tentar excluir conteúdo alheio: deve falhar. Confirmar texto contendo caracteres de HTML como texto comum.
11. Solicitar conversa. Antes do aceite, somente uma mensagem inicial pode ser enviada. Aceitar, responder e verificar em dois navegadores. Recusar outra solicitação e conferir que o remetente não consegue insistir.
12. Bloquear a outra conta e verificar que ela não pode enviar/ler a conversa nem interagir com o perfil. Desbloquear pelo menu de privacidade.
13. Denunciar publicação e conversa. Conferir a denúncia na moderação; apenas a evidência denunciada de mensagens é disponibilizada. Tentar abrir moderação como membro comum: deve falhar.
14. Suspender a segunda conta e confirmar que perde a sessão. Reativar e conferir que exige novo login. Registrar um motivo em todas as ações administrativas.
15. Testar em celular real: cadastro, menus, modal de perfil, edição de galeria, teclado no chat, formulário de evento e scroll.
16. Parar e ligar com `toca.sh`. Os dados devem permanecer. Fazer backup e ensaiar restauração isolada; conferir login, mídias, personagens, mensagens e presenças.
17. Observar RAM, CPU, logs e disco na VPS junto com os serviços do servidor. Não ampliar o beta se houver pressão de recursos ou crescimento não controlado dos uploads.

Aprovação: registrar data, versão, responsável e falhas encontradas antes de convidar mais pessoas.

## Aceite adicional — Furmap

- Abrir Furmap sem receber prompt de localização e sem carregar mapas externos.
- Negar localização: a lista e o mapa continuam acessíveis.
- Usar localização: apenas buscar, sem publicar seu perfil no mapa.
- Ativar aparecer: ler a explicação e marcar confirmação; a outra conta vê apenas uma área aproximada.
- Testar bloqueio, perfil oculto e parar de aparecer: a outra conta deixa de ver o perfil no recurso.
- Conferir expiração de 24 horas, renovação manual e ausência de posição ao vivo.
- Abrir/fechar mapa de ruas, conferir atribuição OpenStreetMap e testar zoom, pan e lista em celular.
- Confirmar permissão do navegador e do macOS, HTTPS na VPS e funcionamento em localhost no Mac.
