<div align="center">
  <img src="docs/media/banner.png" alt="Toca RP — Diferentes fursonas, um mesmo lar. Código aberto e comunidade. Kohaku dá boas-vindas à toca." width="100%">
  <h1>🐾 Toca RP</h1>
  <p><strong>Diferentes fursonas, um mesmo lar.</strong></p>
  <p>Uma base aberta de comunidade furry, criada para aproximar pessoas, valorizar artistas e facilitar encontros locais.</p>
  <p>
    <a href="LICENSE"><img src="docs/media/badges/license.svg" alt="Licença MIT"></a>
    <img src="docs/media/badges/status.svg" alt="Beta de referência">
    <img src="docs/media/badges/node.svg" alt="Node.js 24">
    <img src="docs/media/badges/postgres.svg" alt="PostgreSQL 17">
    <img src="docs/media/badges/docker.svg" alt="Docker, dois serviços">
  </p>
  <p><a href="#experimentar">Experimentar</a> · <a href="#telas">Telas</a> · <a href="docs/IDEIAS.md">Ideias</a> · <a href="docs/ARQUITETURA.md">Código</a> · <a href="docs/ADAPTAR.md">Adaptar</a> · <a href="CONTRIBUTING.md">Contribuir</a></p>
</div>

---

<div align="center">
  <a href="https://obierrr.github.io/toca-rp/"><img src="docs/media/experimentar.png" alt="Kohaku convida você: venha conhecer a Toca! Experimentar a demo — sem cadastro, dados fictícios." width="100%"></a>
  <p><strong><a href="https://obierrr.github.io/toca-rp/">🐾 Abrir a demonstração interativa</a></strong> · Gratuita, sem cadastro e sem instalar nada.</p>
</div>

## De onde veio essa toca?

<img src="docs/media/kohaku-dev.png" alt="Kohaku, kitsune com laptop, acenando" width="215" align="right">

A Toca RP começou como um projeto para furries de São José do Rio Preto e região. A ideia era construir um lugar acolhedor para fazer amizades, compartilhar arte, apresentar fursonas e organizar encontros.

Com menos tempo disponível para continuar desenvolvendo a comunidade, decidi abrir o trabalho para que outras pessoas possam aproveitar o código, as telas e as ideias. Se você está criando uma comunidade furry, espero que encontre aqui algo útil para levar ao seu próprio projeto.

**Não é preciso começar do zero.** Você pode fazer um fork, reaproveitar uma funcionalidade ou simplesmente se inspirar nos fluxos. O Kohaku, minha fursona, acompanha esta apresentação como mascote.

<br clear="all">

> [!NOTE]
> Este é um beta de referência, com interface e backend implementados. O repositório é um acervo para estudo, testes e adaptação; não é uma comunidade pública em operação nem um serviço com manutenção ou segurança certificadas. O projeto foi concebido para adultos (18+) e conteúdo SFW.

## 🐾 O que já foi desenvolvido

| Área | O que a comunidade encontra | Saiba como funciona |
| --- | --- | --- |
| 🏡 Mural e artes | Publicações, comentários, curtidas, seguir pessoas, imagens com créditos. | [Arquitetura](docs/ARQUITETURA.md) |
| 🦊 Perfil e fursonas | Papéis como #Artista e #Fursuiter, pensamento opcional, vários personagens, galerias. | [Perfis](docs/TELAS.md#perfil-e-fursonas) |
| 🐾 Afinidades | Buscar por região, interesse e papel comunitário. | [Ideias](docs/IDEIAS.md) |
| 🗺️ Furmap | Descobrir furries próximos mediante permissão e compartilhar região aproximada por 24h. | [Furmap](docs/FURMAP.md) |
| 💬 Conversas | Botão flutuante, últimos contatos, janela central e pedidos de conversa. | [Chat](docs/TELAS.md#conversas) |
| 🎨 Criadores | Vitrines, portfólios, encomendas abertas, fila fechada e trocas de arte. | [Criadores](docs/TELAS.md#criadores) |
| 📅 Encontros | Presenças, limite de vagas, espera, avisos e políticas de foto e fursuit. | [Encontros](docs/TELAS.md#encontros) |
| 🌱 Boas-vindas | Preferências de interesses e recomendações, sem exigir fursona ou fursuit. | [Ideias](docs/IDEIAS.md) |
| 🔔 Preferências | Notificações dentro do site por categoria; silenciar encontros. | [Preferências](docs/TELAS.md#boas-vindas-e-preferências) |
| 🛡️ Moderação | Pedidos de conversa, bloqueio bilateral, denúncias e ações da equipe. | [Segurança](SECURITY.md) |

<a name="telas"></a>

## 🖼️ Conheça as telas

Capturas feitas com contas e conteúdo fictícios na aplicação conectada, usando a API real com banco PostgreSQL embutido. Nenhum dado de membro real foi usado.

<p align="center">
  <a href="docs/screenshots/mural.png"><img src="docs/screenshots/mural.png" alt="Mural da Toca RP com publicações e sugestões da comunidade" width="100%"></a>
  <sub>O cantinho da comunidade: arte, publicações e pessoas para conhecer.</sub>
</p>

| Perfil e fursonas | Conversas privadas |
| :---: | :---: |
| [<img src="docs/screenshots/perfil.png" alt="Perfil de Kohaku com pensamento e papéis" width="100%">](docs/screenshots/perfil.png) | [<img src="docs/screenshots/chat.png" alt="Janela central de conversa com Luna" width="100%">](docs/screenshots/chat.png) |
| **Identidade própria** — cada pessoa e seus personagens. | **Conversa no seu ritmo** — pedidos e consentimento. |
| **Furmap** | **Encontros** |
| [<img src="docs/screenshots/furmap.png" alt="Área Furmap com opções de localização e compartilhamento" width="100%">](docs/screenshots/furmap.png) | [<img src="docs/screenshots/encontro-detalhes.png" alt="Encontro com vagas, avisos e regras" width="100%">](docs/screenshots/encontro-detalhes.png) |
| **Proximidade com cuidado** — região aproximada, opt-in. | **Da tela para o mundo** — atividades mais organizadas. |
| **Descoberta** | **Vitrine de criadores** |
| [<img src="docs/screenshots/afinidades.png" alt="Busca por interesses e cidade" width="100%">](docs/screenshots/afinidades.png) | [<img src="docs/screenshots/criadores.png" alt="Vitrine com portfólio e disponibilidade" width="100%">](docs/screenshots/criadores.png) |
| **Encontre sua galera** — arte, jogos e encontros. | **Dê visibilidade aos artistas** — sem intermediar pagamentos. |

**[Veja a galeria completa, incluindo contatos, várias fursonas, configurações e boas-vindas →](docs/TELAS.md)**

<a name="experimentar"></a>

## 🚀 Experimente a toca

### 1. Demonstração online (GitHub Pages)

**[Experimente a Toca RP no navegador →](https://obierrr.github.io/toca-rp/)**

Explore as telas do beta como Kohaku: publique, comente, edite o perfil, crie fursonas, teste encontros, conversas simuladas, criadores, notificações, Furmap e a moderação de exemplo. Não é necessário instalar nada. As alterações são locais à aba e desaparecem ao recarregar ou reiniciar. O mapa usa regiões fictícias e não solicita a localização real. Esta versão serve para conhecer os fluxos, sem executar o backend ou compartilhar dados com outros visitantes.

[Como a demonstração online funciona e como publicá-la em um fork](docs/DEMO-ONLINE.md).

### 2. Demonstração completa local sem Docker

Para conhecer o beta com a API e o banco de dados de teste, instale Node.js 24, baixe/clone este repositório (botão **Code** do GitHub), entre na pasta `toca-rp` e rode:

```bash
npm ci
npm run demo
```

Abra o endereço `DEMO_URL` exibido no terminal. Use a conta fictícia `kohaku@example.com` e a senha `test-password-12345`. Para explorar a moderação, use `moderadordemo@example.com` com a mesma senha. Essas contas existem exclusivamente nessa demonstração local; a instalação real começa sem usuários. A demonstração usa um banco em memória e pasta de mídias temporária, roda em loopback numa porta livre e perde os dados ao encerrar normalmente com Ctrl+C. Não exponha essa sessão na internet.

### 3. Protótipo visual original

Se só quiser navegar no primeiro design (Python 3, sem npm nem banco):

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Abra [http://localhost:8080](http://localhost:8080). Esse protótipo usa dados simulados no navegador e não contém todas as funções do beta conectado.

### 4. Instalação persistente com Docker

No macOS, use `Iniciar-Toca-RP.command` depois de instalar o Docker Desktop. O passo a passo está no [guia Mac](docs/MAC.md).

Em Linux/VPS ou ambiente com Bash, Python 3 e Docker Compose v2:

```bash
python3 scripts/setup.py
bash scripts/toca.sh validate
bash scripts/toca.sh up
bash scripts/toca.sh admin
```

Abra [http://localhost:3817](http://localhost:3817) na máquina onde o Docker está rodando. Use o [guia de VPS](docs/VPS.md) para acesso remoto privado, HTTPS, backup e restauração. A senha administrativa é escolhida no console, com 12–128 caracteres. O `.env` contém o convite e segredos gerados para a sua instalação.

Para parar apenas o projeto e preservar dados:

```bash
bash scripts/toca.sh stop
```

## ⚙️ Como a base está organizada

```mermaid
flowchart LR
    Browser[Navegador] --> App[Node.js / API HTTP]
    subgraph Toca[Docker Compose: toca-rp]
        App --> DB[(PostgreSQL 17)]
        App --> Uploads[(Volume de mídias)]
    end
    Browser -.->|Mapa opcional| Map[OpenStreetMap]
```

Dois serviços Docker: aplicação e banco. A interface usa HTML/CSS/JavaScript sem framework; Leaflet apresenta regiões no Furmap; Sharp prepara uploads. O PostgreSQL está isolado na rede do projeto. A publicação padrão é somente no loopback da máquina. Veja a [arquitetura](docs/ARQUITETURA.md) para descobrir as rotas, funções, tabelas e arquivos de cada área.

| Pasta | Para que serve |
| --- | --- |
| [`dist/`](dist/) | Protótipo visual e estilos/artes compartilhados. |
| [`demo/`](demo/) | Dados fictícios e adaptações exclusivas da demonstração online. |
| [`web/`](web/) | Interface conectada, preferências, Furmap e mapa local. |
| [`server/`](server/) | API HTTP, autenticação, regras, banco, geolocalização aproximada. |
| [`migrations/`](migrations/) | Esquema e evolução SQL. |
| [`scripts/`](scripts/) | Administração, setup, demo, backups e operação. |
| [`tests/`](tests/) | Testes de integração, interface e scripts. |
| [`docs/`](docs/) | Documentação, telas, artes e decisões do produto. |

## 📚 Guia para outras equipes

| Documento | O que você encontra |
| --- | --- |
| [Ideias e próximas oportunidades](docs/IDEIAS.md) | Conceitos, recursos entregues e propostas futuras. |
| [Demonstração online](docs/DEMO-ONLINE.md) | Publicação estática, simulações e limites. |
| [Galeria de telas](docs/TELAS.md) | Capturas e explicações das interações. |
| [Arquitetura e mapa de código](docs/ARQUITETURA.md) | Rotas, funções, persistência e decisões técnicas. |
| [Como adaptar à sua comunidade](docs/ADAPTAR.md) | Aproveitar o visual, funções individuais ou fazer um fork. |
| [Furmap e privacidade](docs/FURMAP.md) | Redução da precisão, consentimentos e retenção. |
| [Plano original](docs/PLANO.md) | Etapas, requisitos e critérios de aceite. |
| [Mac](docs/MAC.md) · [VPS](docs/VPS.md) | Instalação, operação e cuidados. |
| [Testes](docs/VALIDACAO.md) · [Aceite](docs/ACEITE.md) | Evidências e verificações que faltam em ambiente real. |
| [Artes e créditos](docs/ARTES.md) | Permissões de ilustrações e identidade do mascote. |

## 🌿 Privacidade, testes e próximos passos

A localização começa desligada. Buscar pessoas não publica sua posição, e compartilhar exige consentimento separado. Papéis comunitários não concedem privilégios de equipe. O chat pede aceite e o bloqueio é aplicado no servidor. A maioridade é autodeclarada; as mensagens não têm criptografia ponta a ponta. Não há pagamentos, notificações push, confirmação de e-mail ou recuperação automatizada de senha.

Para verificar o código:

```bash
npm ci
npm run check
npm test
```

Os testes executam o SQL real com PGlite e exercitam a API HTTP, a interface e a operação. A primeira publicação open source preserva o beta original, adiciona documentação e uma demo descartável. A validação da instalação nativa, segurança, acessibilidade, restauração e políticas de uso continua necessária antes de abrir uma comunidade real. Veja [VALIDACAO](docs/VALIDACAO.md).

## 🤝 Um convite à comunidade

Se algo da Toca RP ajudar sua ideia a crescer, já valeu a pena. Forks, melhorias, sugestões e outros projetos inspirados aqui são bem-vindos.

- [Como contribuir](CONTRIBUTING.md)
- [Código de convivência](CODE_OF_CONDUCT.md)
- [Relatar vulnerabilidades de forma responsável](SECURITY.md)
- [Licença MIT do código](LICENSE) e [permissões das artes](docs/ARTES.md)

<div align="center">
  <img src="docs/media/kohaku-dev.png" alt="Kohaku acena para os amigos da comunidade" width="140">
  <p><strong>O futuro da comunidade também está nas suas patas. 🐾</strong></p>
  <sub>Diferentes fursonas, um mesmo lar.</sub>
</div>
