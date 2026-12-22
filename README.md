# Bem vindo ao meu portfólio!

## Portfólio jogável

O mapa em `/play` usa as mesmas fontes da página `/games`: os jogos publicados ficam em `src/data/published-games.ts`, e os créditos em `src/data/game-credits.config.json` com os metadados de `src/data/game-credits.generated.json`. Para incluir um publicado, adicione o registro em `published-games.ts`. Para incluir um crédito, altere o catálogo e execute `npm run sync:games`, como descrito abaixo. As duas páginas recebem a alteração; não é preciso cadastrar ilhas ou coordenadas.

Cada jogo único gera uma ilha. Um jogo presente nas duas seções ocupa uma só ilha com as duas identificações; URLs equivalentes da mesma loja são deduplicadas pelo identificador do jogo. Título, imagem, descrição, tecnologias e informações dos créditos vêm dessas fontes compartilhadas. Os links de perfis continuam fixos em `src/data/projects.ts`.

Posições, tamanhos e contornos são determinísticos. O gerador reserva o ponto inicial, mantém canais entre as ilhas e expande os limites do mapa conforme o catálogo cresce. O terreno contínuo forma ilhas baixas, praias suaves e bancos de areia submersos. `npm run test:archipelago` verifica a integração dos catálogos, inclusão e remoção de jogos, deduplicação, geração do mapa e continuidade do terreno, sem rede.

## Créditos de jogos e estúdios

A página `/games` mantém os jogos publicados e integra os créditos compactos no bloco de experiências profissionais, seguidos pelos estúdios em uma área recolhível aberta por padrão.

O cadastro fica em `src/data/game-credits.config.json`. Para incluir um jogo, adicione um `id` único, `source` (`steam` ou `app-store`) e o `storeId` numérico da loja. Opcionalmente, use `studioId` para vincular o crédito ao estúdio em que o trabalho foi realizado. Esse vínculo é editorial: a empresa listada atualmente na loja pode ser uma publicadora ou ter mudado desde a participação no projeto.

Para adicionar um estúdio, inclua `id`, `name`, `logo` e `url` no array `studios` do mesmo arquivo. `logo` é o caminho relativo a `public` (sem barra inicial), por exemplo `assets/images/studios/studio.png`. Não é necessário alterar os componentes. Na ausência da imagem, o componente exibe um ícone genérico. Os ícones atuais foram obtidos dos sites oficiais da [Fantasy Flight Games](https://www.fantasyflightgames.com/) e da [Big Huge Games](https://bighugegames.com/) e ficam em `public/assets/images/studios`.

Para um jogo ainda sem página, use `source: "tbd"` e `title`, sem `storeId`, no cadastro de créditos, e `null` em `liveUrl` e `gameUrl` em `published-games.ts`. O card aparece com "TBD", sem link. Quando a página existir, atualize os dois arquivos juntos; enquanto só um tiver o link, o mapa mostra duas ilhas para o mesmo jogo.

Execute `npm run sync:games` após alterar o cadastro. Nome, arte, gêneros, plataformas e ano são importados das APIs públicas da Steam e da Apple, em inglês, sem chaves. Para jogos mobile, a fonte da Apple informa a plataforma iOS; outras plataformas não são inferidas. As imagens são servidas pelos CDNs das lojas, com um ícone de fallback se não carregarem.

O resultado fica em `src/data/game-credits.generated.json` e deve ser versionado junto com o cadastro. Os builds (`npm run build` e `npm run build:dev`) também atualizam os dados. Em caso de falha da API, o importador mantém os dados salvos para o mesmo jogo e avisa no terminal. Um jogo novo sem dados em cache interrompe o build para evitar um card vazio. O site publicado usa essa cópia e não faz consultas às APIs no navegador, evitando problemas de CORS, chaves e indisponibilidade durante a visita.

O ano exibido é o lançamento do jogo, não o período de participação. Cargos e datas de trabalho não são inferidos das lojas. `npm run test:game-credits` verifica a importação e a recuperação do cache sem acesso à rede.
