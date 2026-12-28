# Furmap e furries por perto

O Furmap é uma área do beta conectado, acessível apenas a contas autenticadas. O protótipo estático antigo permanece separado. Os dois containers continuam os mesmos: app + PostgreSQL. A nova tabela é criada automaticamente pela migração 002, sem apagar perfis ou mensagens.

## Autorizações separadas

1. **Usar minha localização**: solicita a permissão do navegador/dispositivo após o clique e faz uma busca por proximidade. Não faz o perfil aparecer e não cria registro de posição no banco.
2. **Quero aparecer no Furmap**: abre uma explicação e exige confirmar o compartilhamento. Depois da autorização do dispositivo, publica apenas uma região aproximada por 24 horas.
3. **Parar de aparecer agora**: apaga o registro compartilhado imediatamente. Não exige obter a localização novamente.
4. **Abrir mapa de ruas**: autoriza carregar os blocos visuais do OpenStreetMap. Sem isso, a lista funciona normalmente, sem buscar imagens do provedor externo.

Tudo começa desligado. Negar a localização mantém a lista e o mapa disponíveis. O site não usa IP para inferir localização e não solicita posição ao abrir a página. Não há `watchPosition`, trajetos, atualização em segundo plano ou marcador na posição exata.

## Como aproximamos

- A posição é reduzida no próprio navegador para o centro de uma célula de vários quilômetros. A grade tem cerca de 5,5 km de lado na região de Rio Preto; não identifica rua, casa ou endereço.
- O servidor valida e aplica a mesma redução antes de gravar. Apenas um centro de região por conta é armazenado; novas publicações substituem o anterior.
- O mapa usa círculos amplos (4 km de raio), agrupando perfis na mesma região. Os círculos abrangem a célula e NÃO indicam a localização individual.
- As distâncias são faixas estimadas entre centros aproximados, não metros ou distância exata entre pessoas. A busca oferece 5/10/25/50/100 km; filtros de interesse refinam os resultados.
- Compartilhar uma região não verifica presença física e não significa estar online ou disponível. A posição pode ter mudado desde o compartilhamento; nunca é tratada como localização ao vivo.

## Visibilidade e retenção

Só aparecem pessoas que ativaram essa opção e continuam com descoberta do perfil habilitada. Bloqueios bilaterais, perfis suspensos, ocultos e compartilhamentos expirados são filtrados no servidor.

Depois de 24 horas, o registro deixa de ser visível automaticamente. A limpeza remove expirados nas consultas do recurso, na inicialização e em uma rotina horária da aplicação. Não existe histórico de deslocamento na funcionalidade. Backups anteriores podem conter a região compartilhada; a política de retenção deve cobrir esses backups. A localização usada apenas para buscar não é persistida pelo servidor nem em localStorage.

A resposta pública não mostra atualização/último acesso, e-mail, precisão do dispositivo ou coordenada original. A opção fica disponível em Furmap e tem um acesso a partir das preferências de privacidade. A observação de permissão no navegador, quando suportada e enquanto a página está aberta, interrompe o compartilhamento se o estado mudar de permitido para negado. Fora disso, o botão de parar e a expiração continuam sendo os controles garantidos.

## Mac, HTTPS e mapas externos

A Geolocation API exige contexto seguro: HTTPS no domínio público; localhost serve para o teste local. No Mac pode ser necessário permitir também os Serviços de Localização do sistema para o navegador. Não contorne uma recusa: deixe a pessoa continuar pela lista/mapa.

Leaflet 1.9.4 está incluído localmente com licença. Somente as imagens do mapa vêm de `https://tile.openstreetmap.org`, depois do clique para abrir o mapa. O provedor recebe IP, Referer e área visualizada; não recebe perfil nem coordenada original do dispositivo. A atribuição permanece visível. Não há download em lote, modo offline, proxy de tiles ou prefetch. Para tráfego maior, escolher um provedor com capacidade e condições adequadas antes de expandir.

Referências técnicas primárias:
- https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition
- https://leafletjs.com/reference.html
- https://operations.osmfoundation.org/policies/tiles/

## Atualizar uma instalação local existente

Faça backup, pare o Toca RP e substitua apenas os arquivos de código. Preserve o `.env` da sua instalação, a pasta de backups e os volumes Docker. O ZIP não contém segredos. Execute de novo `Iniciar-Toca-RP.command`: o build incorpora a nova versão e a aplicação aplica a migração 002. Não remova volumes nem use `down -v` para atualizar.

Ainda é necessário testar permissão e mapa num navegador real do Mac/celular. Os testes automatizados verificam o fluxo de consentimento, redução antes do envio, recusa, bloqueio, expiração e limpeza; DOM simulado não substitui a verificação visual e os serviços de localização reais.
