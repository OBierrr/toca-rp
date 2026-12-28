# Abrir no Mac com dois cliques

Requisito: Docker local instalado, com Docker Compose. Não é necessário instalar Python, Node.js ou PostgreSQL no Mac para usar os atalhos.

1. Extraia o ZIP inteiro. Mantenha os arquivos e pastas juntos.
2. Abra `Iniciar-Toca-RP.command` com dois cliques no Finder.
3. No primeiro acesso, informe seu contato de suporte e crie sua conta administrativa: e-mail, apelido e senha de 12 a 128 caracteres. Nada aparece ao digitar a senha, nem asteriscos. Se ela estiver fora desse intervalo, o script pede outra tentativa. O avatar pode ser configurado depois no perfil.
4. O atalho abre o navegador em `http://localhost:3817` quando aplicação e banco estão saudáveis.
5. Nas próximas vezes, abra o mesmo atalho: ele reutiliza a configuração e os dados, e só pede a conta se ainda não existir administrador ativo.
6. Para desligar apenas esse projeto, abra `Parar-Toca-RP.command`. O Docker Desktop e os outros projetos continuam ligados.

Se o macOS bloquear a abertura por ser um arquivo baixado, use botão direito → Abrir e siga a confirmação do sistema. Não desative a proteção global do Mac. Se a mensagem for especificamente de falta de permissão de execução, no Terminal, dentro da pasta extraída, execute uma vez:

```bash
chmod +x Iniciar-Toca-RP.command Parar-Toca-RP.command
```

O atalho pode iniciar o Docker Desktop se ele estiver fechado e aguarda sua inicialização. Ele aceita apenas contexto Docker com socket Unix local e recusa `DOCKER_HOST` remoto. Não muda contextos, não acessa a VPS e não apaga volumes. Configurações existentes nunca são sobrescritas. Uma configuração de domínio/VPS deve ser operada pelos comandos do guia VPS, não pelo atalho local.

Os scripts são compatíveis com Bash 3.2 do macOS e usam OpenSSL do sistema para os segredos. Não foi possível executar Finder, Docker Desktop ou os containers num Mac real neste ambiente; o comportamento dos atalhos foi testado com comandos substitutos, inclusive reutilização, Docker fechado, contexto remoto e desligamento exclusivo.

A primeira execução precisa de internet para baixar as imagens e dependências. Se houver erro, a janela mantém a mensagem para você ler; não pede para remover o banco. Não compartilhe o `.env`: ele contém segredos e o convite do beta.

Ao atualizar para um pacote novo, preserve o `.env` anterior. Se já houver containers ou volumes Toca RP e o `.env` não estiver na nova pasta, o atalho interrompe a operação sem gerar outra senha. Copie sua configuração da instalação original; não remova volumes para resolver isso.
