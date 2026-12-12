# Estado tecnico

## 2026-10-22 - v1.0.0: separador Jogador, notificacoes, icones e cartas limpas

- Separador `#my-profile-tab` na barra (grupo `profile` em `VIEW_GROUPS`); `applyLandingRoute` abre sempre o perfil do jogador ligado.
- Novo modulo `notifications.js` (changelog, versao, feed e contagens; testes em `tests/notifications.test.mjs`, `npm run test:notifications`). Feed montado em `getNotificationFeed` a partir de dados ja carregados; eventos e partes de video passam a ler `created_at`. Sem alteracoes Supabase.
- Icones SVG dos numeros do perfil em `STAT_ICONS` / `statIcon`.
- Cartas (campo, perfil e PNG exportado) deixam de mostrar PAC/SHO/PAS/DRI/DEF/PHY; ficam foto, nome e OVR.
- Cache-buster `20261022-v100`.

## 2026-10-07 - Ajustes de convocatoria pelo admin

- Botoes Confirmar nas listas Talvez/Nao vou e Remover na lista Vou; perfis continuam acessiveis pelo nome.
- `saveAdminEventResponse` verifica permissao, evento ativo e jogador, bloqueia cliques repetidos e reutiliza `saveEventResponseForPlayer`, preservando `user_id` existente.
- Policies remotas de `event_responses` verificadas em leitura: RLS ativa, admin autorizado a inserir/atualizar, jogador limitado ao perfil associado.
- Limitacao preexistente identificada: o trigger `enforce_event_max_players` consta de `supabase/schema.sql`, mas nao esta instalado na base remota. A app bloqueia confirmacao quando cheia; confirmacoes simultaneas de sessoes diferentes nao tem garantia atomica no servidor. Nao foi alterado o schema remoto nesta tarefa.
- Adicionados 11 testes em `tests/event-roster.test.mjs`; testes existentes stats/postgame/monthly e convidados tambem passaram.
- JS/CSS usam cache-buster `20261007-adminroster1`; `www/` atualizado com `npm.cmd run build:web`.
- Build repetido com sucesso apos EPERM da sandbox na pasta gerada; sintaxe base/www validada. `git diff --check` passou nos ficheiros desta tarefa; a verificacao global encontra linhas vazias finais preexistentes nas notas 00/05, que foram preservadas.

## 2026-09-13 - Acesso direto ao perfil do jogador

- Adicionado o separador `Meu perfil` à navegação principal.
- O separador aparece apenas quando a sessão está ligada a um jogador e abre sempre o perfil desse jogador.
- A página e a navegação de histórico existentes são reutilizadas sem duplicar uma nova view.
- Cache-buster de `app.js` atualizado para `20260913-myprofile1`.

## Estrutura relevante

Raiz web/base:

- `app.js`
- `index.html`
- `styles.css`
- `app-config.js`
- `assets/`

Bundle/copia web para Capacitor:

- `www/app.js`
- `www/index.html`
- `www/styles.css`
- `www/app-config.js`
- `www/assets/`

Mobile:

- `android/`
- `ios/`
- `capacitor.config.json`

Docs/plans antigos:

- `docs/superpowers/specs/`
- `docs/superpowers/plans/`

Vault:

- `Footer_vault/`

## Commits recentes conhecidos

- `f048acf - Fix history render after radar odds`
- `e2bd3a4 - Revise team generation and radar odds`
- `6c5aefd - Tune photo fade for small cards`
- `37d5422 - Add award unlock progress and soften card photos`
- `bc72c99 - Polish history radar and cache bust cards`
- `167715f - Tighten player card photo layout`
- `ed14771 - Refine mobile player profile layout`
- `97d6027 - Refine awards field layout and payments`

## Assets relevantes nao rastreados

Ha varios assets relevantes ainda nao rastreados. Nao usar `git add .`.

Exemplos conhecidos:

- `Footer v1.png`
- `Footer.png`
- `assets/+1.png`
- `assets/+1X.png`
- `assets/-1.jpg`
- `assets/-1X.jpeg`
- `assets/0.jpg`
- `assets/1.png`
- `assets/MVP.png`
- `assets/exemplo.png`
- `assets/exemplo proporcoes.png`
- `assets/novo 1.png`
- `assets/novo alterado.png`
- `assets/new cards template/...`
- equivalentes em `www/assets/...`

## Bug recente corrigido

Sintoma:

- Historico ficou vazio depois de alteracoes no radar/odds.
- Clicar no historico do jogador abria o Gerar/today com erro amarelo.

Causa:

- Foram usadas chamadas a `clamp(...)`, mas a funcao existente no projecto e `clampNumber(...)`.

Correcao:

- Corrigido em `app.js` e `www/app.js`.
- Clicar num jogo finalizado dentro do perfil passou a abrir `history-game`.

Validacao:

- `node --check app.js` passou.
- `npm.cmd run build:web` passou.
- `node --check www\app.js` passou.
- Smoke test local devolveu HTTP 200 e cache-buster ok.

## Correcao sazonal de 2026-06-04

Sintoma:

- Cartas de campeao de verao apareciam antes do verao.
- Conquista de campeao de primavera aparecia antes de a primavera terminar.

Causa:

- `getSeasonInfo` usava meses inteiros.
- `isSeasonComplete` podia fechar a estacao cedo se todos os jogos registados ja estivessem no passado.
- `getSeasonChampionIds` podia devolver varios jogadores em empate.
- `getActivePlayerCardAward` deixava a carta sazonal ativa fora do jogo seguinte.

Correcao:

- Adicionado `SEASON_DEFINITIONS` com datas reais.
- `isSeasonComplete` passou a depender do fim real da estacao.
- `getSeasonChampionIds` passou a devolver so o melhor jogador.
- Adicionados `getSeasonChampionCardKeyForGame` e `isFirstPlayerGameAfterSeason`.
- Adicionado `FIELD_ONLY_CARD_KEYS` para retirar campeoes de estacao da montra permanente.
- Adicionados `getGameResultText` e `getPlayerResultText` para alinhar historico individual com a perspectiva do jogador.
- `renderPlayersTable` passou a usar `form.recentRecord` em vez de `getPlayerTeamRecentRecord`.
- `renderRecordDots` ganhou opcao cronologica para mostrar o jogo mais recente a direita.
- `renderGamesList` e `renderHistoryGameDetail` passaram a mostrar `getGameTitle(game)`.
- `findEventForGame` associa jogo e convocatoria por data e jogadores confirmados para obter o titulo.
- `renderTeamRadarChart` ganhou opcao `inlineOdds` para o historico.
- `mvp_month` nao fica em `FIELD_ONLY_CARD_KEYS`, para poder aparecer na montra permanente.
- `getMonthlyMvpRows` calcula desempates por MVPs oficiais, vitorias e win rate.
- `getMonthMvpCardKeyForGame` e `isFirstPlayerGameAfterMonth` limitam a carta ao primeiro jogo elegivel do mes seguinte.
- `isMonthComplete` passou a depender do fim real do mes, alem de jogos finalizados.
- Cache-buster actualizado para `20260604-mvpmonth2`.

Validacao:

- `node --check app.js` passou.
- `npm.cmd run build:web` passou.
- `node --check www\app.js` passou.
- Smoke test local em `http://127.0.0.1:5173/` devolveu `STATUS=200` e `CACHE_BUSTER=ok`.

Nota Git:

- `Footer_vault/` nao esta no `.gitignore`.
- Aparece como `?? Footer_vault/` porque ainda nao foi adicionado ao Git.
- Para versionar o vault, adicionar explicitamente so a pasta do vault, sem usar `git add .`.

## Alteracao de data/hora de jogos

Regra:

- A data/hora pode ser alterada por admin na convocatoria depois de lancada.
- A data/hora pode ser alterada por admin no jogo confirmado e no detalhe do historico.
- Quando uma convocatoria ja tem jogo associado, a alteracao sincroniza `event.startsAt` e `game.date`.
- Quando um jogo tem convocatoria associada, a alteracao sincroniza `game.date` e `event.startsAt`.
- Pagamentos seguem automaticamente o mes de `game.date`; overrides de presenca e ajustes financeiros continuam ligados ao `game.id`.

Implementacao:

- `saveEventDateFromList` le o input da convocatoria.
- `updateEventDate` actualiza a convocatoria e, se existir, o jogo associado.
- `updateGameDate` actualiza o jogo e, se existir, a convocatoria associada.
- `findGameForEventData` associa convocatoria e jogo pela data antiga e jogadores confirmados.
- `updatePreviewGameDate` continua a actualizar previews, mas tambem grava a data de jogos ja confirmados quando o input dispara `change`.
- Cache-buster actualizado para `20260615-game-date1`.

Validacao:

- `node --check app.js` passou.
- `npm.cmd run build:web` passou.
- `node --check www\app.js` passou.
- Smoke test local devolveu `STATUS=200` e `CACHE_BUSTER=ok`.

## Dividas de ajuste em pagamentos

Regra:

- Admin pode registar pagamentos e tambem adicionar dividas manuais a jogadores.
- A divida aumenta o saldo actual do jogador, sem alterar presencas nem jogos.
- A divida nao deve contar como caixa recebida nem reduzir a diferenca de caixa do mes.

Implementacao:

- `DEBT_NOTE_PREFIX` marca movimentos de divida com `[DIVIDA]` na nota.
- `isDebtAdjustment` identifica esses movimentos.
- `getPaymentSignedAmount` faz pagamentos contarem positivo e dividas contarem negativo no saldo do jogador.
- `renderPaymentsPanel` tem botoes separados para `Registar pagamento` e `Adicionar divida`.
- `renderPaymentsHistory` mostra cada movimento como `Pagamento` ou `Divida`.
- `buildMonthlyPaymentReport` usa o valor assinado para saldos, mas `totalPaidMonth` conta apenas pagamentos reais para a caixa.
- Cache-buster actualizado para `20260615-payment-debt1`.

Validacao:

- `node --check app.js` passou.
- `npm.cmd run build:web` passou.
- `node --check www\app.js` passou.
- Smoke test local devolveu `STATUS=200` e `CACHE_BUSTER=ok`.

## Auditoria de seguranca 2026-06-15

Pontos revistos:

- Chave exposta no frontend e `sb_publishable`, esperada para Supabase frontend.
- Nao foi encontrada `service_role` nem chave secreta de API no frontend.
- `npm audit --audit-level=moderate` passou com `0 vulnerabilities`.

Alteracoes decididas:

- Votos MVP devem deixar de ser lidos crus por todos os utilizadores autenticados.
- `game_mvp_votes` passa a permitir select apenas do voto do proprio jogador.
- `mvp_vote_counts()` devolve apenas contagens agregadas por jogo/candidato.
- Voto MVP passa a usar `insert`, nao `upsert`, para nao permitir alteracao posterior.
- Login/recuperacao passam a usar email; username deixa de servir para lookup de email.
- `email_for_login` voltou a ter grant para `anon`/`authenticated` por decisao posterior de aceitar login por username no grupo fechado.

Acao manual necessaria:

- Reexecutar `supabase/schema.sql` no SQL Editor do Supabase para aplicar policies/funcoes.
- Confirmar no dashboard: `Authentication > Providers > Email > Confirm email` ligado.
- Mais tarde, rever `Authentication > Rate Limits`/captcha se a app sair do uso local entre amigos.

## Conta criada sem aparecer em Pedidos/Contas

Sintoma:

- Utilizador consegue criar conta no Supabase Auth, mas o admin nao a ve em `Pedidos`/lista de contas.

Causa provavel:

- `loadAccountState` usava o numero de profiles visiveis para decidir se a conta era o primeiro admin.
- Como um jogador normal so ve o proprio profile por RLS, uma conta nova sem profile via `profiles.length === 0` e tentava criar role `admin`.
- A policy `profiles insert self` bloqueia esse segundo admin, logo a conta ficava no Auth sem linha em `profiles`.

Correcao:

- A app passa a chamar `has_any_profile()` para saber se ja existe algum profile real.
- Se ja existir algum profile, a nova conta cria role `player`.
- `has_any_profile()` precisa de `grant execute ... to authenticated`.
- Depois de aplicar o schema mais recente, pedir ao utilizador afetado para entrar novamente para a app criar/reparar o profile.

Nota de login:

- Por decisao de produto para o grupo fechado, login e recuperacao voltam a aceitar email ou username.
- Username login chama `email_for_login(username)` para resolver o email antes de usar Supabase Auth.
- `email_for_login` tem `grant execute` para `anon` e `authenticated`; rever rate limit/captcha se a app sair do uso local.

## Edicao de equipas em jogo historico

Regra:

- Admin pode corrigir equipas de um jogo finalizado no detalhe do historico.
- Mover jogador entre Equipa A/B altera automaticamente historico individual, forma e cartas, porque esses dados sao derivados de `game.teamA/teamB`.
- Pagamentos continuam a usar participantes de `getGamePlayerIds(game)`.
- Se houver overrides manuais de presenca, existe botao para limpar overrides desse jogo e recalcular pagamentos a partir das equipas atuais.

Implementacao:

- `renderHistoryRosterEditor(game)` desenha o editor admin no detalhe historico.
- `movePlayerInHistoryGame`, `addPlayerToHistoryGame` e `removePlayerFromHistoryGame` alteram `teamA/teamB/benchA/benchB`.
- `resetAttendanceOverridesForGame(gameId)` remove overrides de presenca apenas desse jogo.
- `mutateHistoryGame` aplica rollback se `persistState()` falhar.
- Cache-buster actualizado para `20260706-history-edit1`.

## Regras de cartas de forma/vitorias

Regra:

- `4 em 5` e `5 em 5` usam apenas os ultimos jogos em que o jogador participou.
- Uma ausencia entre jogos da equipa nao invalida `4 em 5`/`5 em 5`, desde que o jogador tenha vencido 4 ou 5 das ultimas 5 participacoes.
- `vitorias seguidas` exige jogos consecutivos da equipa sem ausencia pelo meio.
- Se o jogador falhar um jogo da equipa, a sequencia de `vitorias seguidas` fica quebrada.

Implementacao:

- `getPlayerForm` calcula `winStreak` com `countConsecutiveTeamOutcomeStreak`.
- `getPlayerAwardShowcase` conta `win_*x` percorrendo todos os jogos finalizados da equipa, resetando em ausencia ou nao-vitoria.
- As cartas `form_4w_5` e `form_5w_5` continuam baseadas em janelas das participacoes do jogador.

## 2026-07-06 - Historico alargado e revelacao de cartas

- Perfil do jogador passa a mostrar `Ult. 20 equipa` e `Ult. 20 jogador`.
- Adicionada auditoria de cartas com sequencia atual, melhor sequencia valida sem faltas e melhor janela de 5 participacoes.
- Montra de premios para `vitorias seguidas` passa a depender da melhor sequencia historica valida, sem ausencia entre jogos da equipa.
- `4 em 5` e `5 em 5` continuam a contar apenas jogos em que o jogador participou.
- Adicionada revelacao local de cartas desbloqueadas apos o voto MVP do ultimo jogo finalizado em que o jogador participou.
- Revelacoes ficam marcadas por `playerId:gameId:awardKey` no dispositivo; ha fallback em memoria se `localStorage` falhar.
- Cache-buster actualizado para `20260706-awardreveal1`.

## 2026-07-07 - Melhorias na revelacao de cartas

- Modal de carta desbloqueada passa a mostrar o nome e a descricao da carta abaixo da carta visual.
- Quando ha varias cartas desbloqueadas, mostra o total de cartas e usa uma faixa horizontal arrastavel com `scroll-snap`.
- Adicionada verificacao local `scripts/check-award-reveal-ui.mjs` para garantir contador, nome/descricao e carrossel.
- Validacoes: `node scripts/check-award-reveal-ui.mjs`, `node --check app.js`, `npm.cmd run build:web`, `node --check www\app.js`.

## 2026-07-09 - MVP historico e popup de eleito MVP

- Corrigida a base real Supabase: a funcao `public.mvp_vote_counts()` estava em falta apesar de existirem votos em `game_mvp_votes`.
- Confirmacao na base: 57 votos MVP em 7 jogos; 6 jogos ja tinham minimo de 5 votos.
- O painel MVP volta a usar contagens agregadas sem expor quem votou em quem.
- Adicionado popup `Foste eleito MVP` quando os votos do ultimo jogo finalizado do jogador estao fechados e o jogador e MVP oficial.
- O popup de MVP oficial aparece antes das cartas desbloqueadas e fica marcado localmente por `playerId:gameId:official_mvp`.
- Cache-buster actualizado para `20260709-mvpreveal1`.

## 2026-07-09 - Stats e Primeira vitoria

- Adicionado separador `Stats` com Hall of Fame agregado.
- Rankings incluidos: mais vitorias, melhor win rate, mais presencas, mais MVPs, maior sequencia de vitorias, maior caloteiro atual, melhor dupla e historico de MVPs.
- Ranking `anti-amuleto` ficou de fora por decisao do utilizador.
- Melhor dupla exige pelo menos 2 jogos juntos.
- Melhor win rate usa minimo de 5 presencas quando existir historico suficiente.
- Carta `1 vitoria seguida` passa a chamar-se `Primeira vitoria`.
- `Primeira vitoria` e premio unico de montra, desbloqueado apenas na primeira vitoria historica do jogador.
- `Primeira vitoria` deixou de ser carta ativa por sequencia atual de 1 vitoria.
- Cache-buster actualizado para `20260709-stats1`.

## 2026-07-09 - UI Stats

- UI do separador `Stats` ficou mais vibrante: cabecalho `Quadro de honra`, cartoes de destaque com acentos visuais e rankings com efeito de podium.
- Cada titulo principal/ranking de Stats passa a ter emoji decorativo.
- Mantida a mesma logica de calculo; alteracao e apenas visual.
- Cache-buster actualizado para `20260709-statsui1`.

## 2026-07-09 - Consistencia do maior caloteiro

- Corrigida inconsistencia em que admin e conta pessoal podiam ver jogadores diferentes no ranking `Maior caloteiro atual`.
- Causa: contas nao-admin nao carregam dados financeiros completos do Supabase (`payments`, overrides e settings), mas o painel Stats calculava o ranking mesmo assim com dados vazios/cache local.
- Decisao: o ranking financeiro continua visivel para admins; contas nao-admin veem cartao explicativo em vez de ranking possivelmente errado.
- Adicionada verificacao local `scripts/check-stats-finance-visibility.mjs`.
- Cache-buster actualizado para `20260709-statsfinance1`.
- Validacoes: `node scripts/check-stats-finance-visibility.mjs`, `node --check app.js`, `npm.cmd run build:web`, `node --check www\app.js`.

## 2026-07-23 - Rankings de Stats

Implementacao:

- Adicionado o modulo puro `stats-calculations.js`, compativel com global de browser e CommonJS, com testes automatizados.
- `app.js` integra os resumos de duplas, triplas e medias de golos por jogador.
- A sequencia de vitorias em Stats ignora jogos com placar invalido; ausencias, empates e derrotas validos continuam a interrompe-la.
- `scripts/build-web.mjs` copia `stats-calculations.js` e valida todos os scripts locais referenciados pelo `index.html` gerado.
- `www/` esta sincronizado com a origem e usa o cache-buster `20260723-statsrankings1`.
- As linhas de combinacoes sao responsivas, os links dos jogadores nas combinacoes tem altura minima de 44 px e os separadores nao ficam orfaos no fim da linha.
- Nomes nas duplas e triplas mantem-se inteiros: se nao couberem, passam para a linha seguinte sem quebra por letra.
- Cache-buster do CSS actualizado para `20260723-combonames1`.

Validacao completa:

- `npm.cmd run test:stats`: passou, 14 testes, 14 aprovados, 0 falhas.
- `node --check app.js`: passou.
- `node --check stats-calculations.js`: passou.
- `npm.cmd run build:web`: passou sem alterar `www/app-config.js`.
- `node --check www/app.js`: passou.
- `www/stats-calculations.js`: existe.
- Hashes SHA-256 de `app.js`, `styles.css`, `index.html` e `stats-calculations.js`: cada ficheiro de origem corresponde exactamente ao equivalente em `www/`.
- Smoke test local: `index.html` devolveu HTTP 200, o cache-buster `20260723-statsrankings1` estava presente e `stats-calculations.js` devolveu HTTP 200.
- `git diff --check`: passou.

## Comandos uteis

## 2026-09-13 - Respostas retroativas sem repetir o voto MVP

Implementacao local preparada na branch `codex/meu-perfil`:

- O jogo de transicao continua pendente enquanto faltarem as duas respostas, mesmo que o jogador ja tenha votado no MVP.
- O modal omite a escolha de MVP quando encontra um voto existente e pede apenas intensidade e energia.
- O modo local e a RPC do Supabase preservam o voto existente e criam apenas `game_feedback` nesse caso.
- A RPC mantem validacao de autenticacao, jogador associado, participacao, rollout e duplicados; um candidato so pode ser omitido quando ja existe voto.
- `supabase/postgame-feedback-migration.sql` e o bloco canonico de `supabase/schema.sql` foram atualizados em conjunto.
- Migration remota `allow_retroactive_postgame_feedback` aplicada no Supabase em 2026-09-13.
- Verificacao remota confirmou a funcao privada com `SECURITY DEFINER`, `search_path` vazio, detecao de voto existente e insercao condicional do voto.
- Teste autenticado numa transacao revertida confirmou: voto existente preservado, nenhum voto duplicado e feedback criado; o rollback removeu a resposta artificial.
- Frontend desta funcionalidade publicado em `main` no commit `bebe531`.

## 2026-09-13 - Correcao do jogo de transicao

- Diagnostico: o rollout tinha escolhido 27/05/2026 porque jogos legados sem `score_saved_at` partilhavam um `updated_at` de importacao ligeiramente posterior ao fecho de 09/09/2026.
- A selecao inicial passou a ordenar primeiro por `game.date desc` e apenas depois pelo marcador tecnico de fecho.
- Migration remota `repair_postgame_rollout_to_latest_game` aplicada: jogo de transicao alterado de 27/05/2026 para 09/09/2026.
- Foram removidas as 4 respostas indevidamente recolhidas para 27/05; os 11 votos MVP desse jogo foram preservados.
- Confirmados 11 participantes com conta ligada e resposta pendente para 09/09.

Ver estado:

```powershell
git status --short
```

Validar JS base:

```powershell
node --check app.js
```

Build web:

```powershell
npm.cmd run build:web
```

Validar bundle:

```powershell
node --check www\app.js
```

Smoke local, com servidor ja activo:

```powershell
Invoke-WebRequest http://127.0.0.1:5173/
```

## Nota sobre Supabase

Quando forem adicionadas novas tabelas ou politicas, rever `supabase/schema.sql` e aplicar o schema no SQL Editor do Supabase. O README indica que pagamentos precisam de `payments`, `attendance_overrides` e `finance_settings`.
## 2026-10-08 - Contexto temporal das cartas de prémios

- MVP do mês e Ironman mensal mostram todos os meses conquistados, com ano, na montra e no detalhe; os meses seguem os mesmos critérios usados na contagem dos prémios.
- MVP por jogo e sequências MVP mostram datas; Primeira vitória mostra a data da conquista. Resumo mensal e revelações usam a data do prémio apresentado.
- Cartas do resumo mensal abrem o detalhe por clique/teclado, sem inventar uma contagem quando esta não existe.
- Modal com scroll vertical e meses em etiquetas adaptáveis; layout verificado a 375px e 950px com 24 meses, sem overflow horizontal.
- Validações: check, stats, postgame, monthly, 8 testes de contexto das cartas, check-award-reveal-ui e sintaxe www. Build web repetido com sucesso após EPERM da sandbox.
- Cache-buster JS/CSS: `20261008-awardperiods1`. Sem alterações remotas, commits ou publicação.
- Diff check dos ficheiros desta tarefa passou; a verificação global mantém apenas linhas vazias finais preexistentes nas notas 00/05.

## 2026-10-10 - Tema visual "Holofote"

- Substituido o visual claro verde/vidro por um tema escuro de estadio a noite: fundo azul-escuro com luz de projetores, destaque azul igual a chama do logo (`--accent: #3b8cff`), verde reservado a estados positivos.
- Tipografia: Big Shoulders Display (titulos e numeros de destaque) e Archivo (texto), carregadas do Google Fonts em `index.html`; sem rede ficam as fontes de recurso.
- Tokens em `:root` de `styles.css` (`--accent`, `--accent-2`, `--accent-glow`, `--surface-opaque`, `--font-display`, `--font-body`). Campo e cartas FIFA mantem cores proprias.
- PNG exportado (`drawGameCanvas` em `app.js`) segue o mesmo tema: fundo escuro, placard azul e fontes do tema.
- `theme-color` e manifest passaram a `#05080f`. Barra de estado Android/iOS nao foi alterada.
- Cache-buster JS/CSS: `20261010-holofote1`.

## 2026-10-15 - Navegacao reorganizada e Galeria

- Separadores principais: Jogo (convocatoria + gerar na mesma pagina), Historico, Galeria, Stats (sub-separadores Hall of Fame, Jogadores, O meu mes) e Admin (Pagamentos, Pedidos; so admin).
- `VIEW_GROUPS` em `app.js` liga cada vista ao separador; as vistas `events` e `today` continuam a existir e aparecem juntas. `showView("today")` faz scroll ate `#generate-anchor`.
- Para nao-admins, os passos 1 e 2 do gerador ficam escondidos ate carregarem em "Experimentar gerar equipas"; o jogo confirmado continua visivel.
- Conta, Meu perfil, Trocar conta, Entrar, Criar conta e Sair passaram para o menu do avatar no topo.
- No telemovel (< 760px) os separadores ficam numa barra fixa em baixo, com icones.
- Galeria (`renderGallery`): jogos com video agrupados por mes, miniatura do YouTube e leitor em janela (`#video-lightbox`) com partes e atalho para o jogo. Precisa de sessao, como os videos do historico.
- Cache-buster JS/CSS: `20261015-nav1`.

## 2026-10-15 - Momentos (bookmarks) nos videos e Highlights

- Qualquer jogador com conta marca um momento no video (historico do jogo e leitor da Galeria) com um comentario curto. O pedaco guardado vai de 5 s antes a 5 s depois, ajustavel em passos de 5 s.
- O tempo atual vem do leitor do YouTube por postMessage (`listenToVideoClock` / `getVideoCurrentTime`); se nao der para ler, o utilizador escreve o momento em mm:ss.
- Tocar num momento recarrega o leitor com `start`/`end` (`gameVideoEmbedUrl(..., end)`), por isso so toca esse pedaco.
- Tabela `game_video_bookmarks` em `supabase/bookmarks-migration.sql` (RLS: autenticados leem, cada um insere os seus, apaga os seus; admin apaga qualquer um). Sem a tabela, os momentos ficam no dispositivo (`footer-video-bookmarks-v1`).
- Galeria tem filtro Jogos / Highlights; Highlights agrupa os momentos por jogo (cabecalho com data, resultado e numero de momentos) e abre o leitor so no pedaco.
- Cache-buster JS/CSS: `20261015-moments2`.
- Ecra cheio proprio (`data-video-stage`, botao ⛶ no canto do video): o do YouTube fica desligado (`fs=0`) para se poder marcar momentos por cima. Em ecra cheio aparece o botao 🔖 semi-transparente; o formulario abre translucido sobre o video e o video continua depois de guardar. No iPhone (sem Fullscreen API para elementos) o palco ocupa a pagina toda (`pseudo-fullscreen`). Botao "Ecra cheio" por baixo do video (os cantos do leitor sao do YouTube); em ecra cheio, sair e 🔖 ficam a meio da direita. Cache-buster `20261015-stage2`.

## 2026-10-21 - Perfil do jogador (fase 1 do revamp)

- O perfil e a pagina principal do jogador: miniatura da carta (abre a carta completa e a colecao), seletor de periodo (mes, 3 meses, epoca set-ago, tudo), resumo com presencas, V/E/D e MVP, quatro indicadores (distancia, ritmo, velocidade max., sprints), destaque factual e separadores Jogo a jogo / Cartas / Historico / Com quem.
- Calculos em `player-insights.js` (testes em `tests/player-insights.test.mjs`, `npm.cmd run test:insights`): ritmo = distancia total / minutos validos totais; cobertura por metrica ("2 de 3 jogos"); ausencia = "sem dados", nunca zero; destaques comparam os dois ultimos jogos analisados sem tirar conclusoes de forma fisica.
- Qualidade: etiqueta Beta e botao de informacao por metrica com o estado do tracker (preliminar, indicativo, detetado). Sem recordes enquanto nenhum jogador for elegivel. Jogos de tracking marcados como teste contam (decisao do utilizador).
- "O meu mes" (Stats) abre o proprio perfil no periodo deste mes. Calorias (estimativa) e forma fisica percebida so aparecem no proprio perfil.
- Velocidade max. tem atalho "Ver o momento" quando o jogo tem video (usa `maxSustainedAtS` e `videoSeekTarget`).
- Proximas fases: evolucao com grafico grande e escolha de metrica, mapa de calor orientado para o ataque, duas colunas no computador; depois relacoes com contexto, passes, comparacao opcional com o grupo, stories.
- Cache-buster JS/CSS: `20261021-profile1`.

## 2026-10-28

- Commits: `c88eee9` (rename footer) e `a906e31` (reorganizacao de Jogos). Cache-buster JS/CSS: `20261028-jogos4`.
- VM `orq`: instalado Node 20.19.2 / npm 9.2.0 via apt; credenciais git guardadas com `credential.helper store` (token limitado a este repo).
- Chromium/Playwright nao arrancam na VM (faltam libs do sistema): a UI de Jogos nao foi testada visualmente, so `check`, `test:stats`, `test:postgame`, `test:monthly`.
- `showView` mostra agora so a vista pedida (antes empilhava `events` + `today`).

- Hall of Fame redesenhado: `renderStatsPanel` em `app.js` com classes `hof-*` em `styles.css` (CSS antigo `stats-*` removido). Funcoes de dados aceitam `range` (FooterInsights.periodRange). `statsPeriod` e `openStatsLists` guardam o estado entre renders.
- Versao 1.8.0 no CHANGELOG de `notifications.js`. Cache-buster JS/CSS: `20261028-hof1`.

- Novo `month-review.js` (regras de abertura `reviewStatus` e cartoes `buildSlides`; testes em `tests/month-review.test.mjs`, `npm run test:review`). `player-insights.js` exporta `weakestOf`. Integracao em `app.js`: `getMonthReviewStatus`, `getMonthReviewData`, `openMonthReview`, `renderStatsVideoSection`.
- Versao 1.9.0. Cache-buster `20261028-review1`.
- Validar UI sem browser: instalar `jsdom` no scratchpad, carregar `index.html` com um ResourceLoader local (sem rede; `app-config.js` vazio para nao ir ao Supabase), semear `five-a-side-balancer-state-v1` e `footer-tracking-test-v1` no localStorage e chamar `renderStatsPanel()` / `openMonthReview()`.
- Corrigido (1.10.1): `let pitchCatalogPromise` passou para o topo do `app.js`; estava a ser usada por `bindPitchPicker` antes de inicializar (TDZ) e o seletor Concelho/Campo nunca aparecia.

- Migracao `supabase/security-hardening-migration.sql`, aplicada pelo utilizador no SQL Editor a 2026-10-28. A funcao do gatilho nao pode ser SECURITY DEFINER (precisa de `current_user` = papel de quem faz o pedido). Testada com transacoes desfeitas: jogador a mudar a nota falha (`players_self_update_only_photo`), jogador a mudar a foto passa, admin a mudar a nota passa. A app so envia `photo_data_url` e `updated_at` no upload de foto (`updateOwnPlayerPhoto`), por isso nada parte.
- Pedidos de permissao do MCP Supabase (apply_migration) podem nao aparecer ao utilizador e ficam parados indefinidamente; nesse caso, dar-lhe o SQL para correr no SQL Editor.
- Versao atual 1.11.0 (grupos automaticos). Cache-buster de `app.js` e `notifications.js`: `20261028-groups1`. A migracao `supabase/auto-groups-migration.sql` (funcoes `create_group` e nova `create_own_player`) tem de estar aplicada antes de publicar esta versao da app.
- Versao 1.12.0 (avisos de admin e quarentena de grupos). Cache-buster `20261028-quarantine3` (app, CSS, notificacoes); migracoes ja aplicadas pelo utilizador a 2026-10-28, pg_cron ativo. Antes de publicar, aplicar por esta ordem: `supabase/auto-groups-migration.sql` e `supabase/group-quarantine-migration.sql` (inclui `create extension pg_cron` e o agendamento `footer-purge-deleted-groups`).
- Versao 1.13.0 (disponibilidade). Cache-buster `20261029-availability2`. "A minha disponibilidade" passou para um sub-separador proprio em Jogos (`view-availability`, `VIEW_GROUPS.availability`). Perfil visivel (sim/nao) e modo `weekly`/`dates` em `player_availability_settings`; semana tipo em `player_weekly_availability` (weekday ISO 1-7, horas por dia). `private.effective_availability` junta os dois modos para `list_available_players` e `invite_to_event`. Migracao `supabase/availability-weekly-migration.sql` (depois de `availability-migration.sql`) aplicada pelo utilizador a 2026-10-29 e verificada (tabelas com RLS e politicas, funcoes a usar `effective_availability`).
- Numero em Jogos / Jogos publicos: vermelho para pedidos (admin), convites e jogos novos dentro da disponibilidade (`isInMyAvailability`, hora local do aparelho, segue o modo escolhido); amarelo (`.badge-info`, `--amber`) quando so ha jogos novos fora da disponibilidade. `setBadgeCount(selector, count, tone)`.
- Versao 1.14.0 (editar momentos). Cache-buster `20261029-moments-edit1` (app, CSS, notificacoes). Botao ✎ em cada momento para o autor ou admin (mesma regra de `canDeleteBookmark`); abre o formulario de "Marcar momento" preenchido (`wireMomentForm(...).edit(item)`) e grava com `updateVideoBookmark` (texto, tempo, inicio e fim; jogo, video e autor nao mudam). Migracao `supabase/bookmarks-edit-migration.sql` (grant update so nas colunas `moment_s`, `start_s`, `end_s`, `note` e politica "bookmarks update own or admin") aplicada pelo utilizador a 2026-10-29 e verificada. A barra de momentos por baixo do video tambem se refaz quando o tempo ou o texto mudam.
- Versao 1.14.1 (momentos em repeticao). Cache-buster `20261029-momentloop1`. O leitor deixou de usar o `end` do YouTube (no fim parava e so oferecia voltar ao inicio do video). `setMomentLoop(frame, inicio, fim)` guarda o pedaco no iframe e `tickMomentLoop` (no ciclo de 250 ms dos `momentTrackers`) faz `seekTo` ao inicio quando chega ao fim. Botao "Continuar o jogo" no canto superior esquerdo do palco tira a repeticao e o video segue. Saltar mais de 4 s para fora do pedaco tambem a desliga, mas so depois de o video ter entrado no pedaco (`loopArmed`), porque o tempo pode vir antigo enquanto carrega. Sem relogio do leitor o video simplesmente continua.
- Versao 1.15.0 (zoom em ecra cheio; 5× acrescentado na 1.16.0). Cache-buster `20261029-stagezoom1`. Botao `data-stage-zoom` (1×/2×/3×/5×, so em ecra cheio, abaixo do 🔖) em `renderStageControls`; `setStageZoom` poe `--stage-zoom` e `--stage-pan-x/y` no palco e o CSS aumenta o iframe (largura/altura reais, nao `transform`, para o YouTube escolher qualidade maior) e desloca-o dentro de `.game-video-frame` (overflow hidden). Com zoom, a camada `data-stage-pan` por cima do iframe recebe os toques: arrastar muda a zona, toque simples faz play/pausa por postMessage (os controlos do YouTube ficam fora do ecra). Sair do ecra cheio volta a 1×.
- Versao 1.16.0 (velocidade, zoom 5×, momentos seguidos). Cache-buster `20261030-speedreel1`. Em ecra cheio, coluna da direita centrada: sair, 🔖, zoom, ½× e 2× (`data-stage-speed`, `setStageSpeed`; tocar no ativo volta a 1×). O YouTube repoe 1× quando recarrega, por isso `tickStageSpeed` (no ciclo dos momentos) reenvia `setPlaybackRate` se o `playbackRate` do relogio nao bater certo. Momentos seguidos: `getMomentReelItems` (por parte e tempo), `tracker.reel` no `momentTrackers`; `tickMomentLoop(frame, now, onEnd)` chama `advanceMomentReel` no fim de cada pedaco em vez de repetir; o botao do canto mostra "n de N · Seguinte". Entradas: "▶ Ver os N momentos seguidos" em Galeria > Highlights (`openVideoLightbox(id, { reel: true })`) e "▶ Todos seguidos" no bloco de momentos (leitor da galeria e pagina do jogo). Tocar num momento solto ou saltar no video acaba a sequencia. No fim pausa. Leitor da galeria e da pagina do jogo saltam com `seekTo` quando o mesmo video ja esta carregado (sem recarregar).
- Versao 1.16.1. Cache-buster `20261030-allhighlights1`. Os momentos seguidos chamam-se "All Highlights" (botoes `data-gallery-reel` e `data-moment-reel`). O canto superior esquerdo do palco passou a ser uma barra (`data-moment-loop-bar`) com o botao principal ("Continuar o jogo" na repeticao, "Seguinte" no All Highlights) e "✕ Sair" (`data-moment-reel-exit`, so no All Highlights), que acaba a sequencia e deixa o video seguir dali.
- Versao 1.16.2. Cache-buster `20261030-allhighlights2`. No All Highlights a barra do canto e uma so pilula amarela `.moment-reel` (◀ anterior com `stepMomentReel(tracker, -1)`, contador n/N, ▶ seguinte, ✕ sair); "Continuar o jogo" so aparece na repeticao de um momento solto.

## 2026-10-30 - Leitor de video proprio (testes, so admin da plataforma)

- Novo `video-lab.js` (`window.FooterVideoLab.mount`), incluido em `index.html` e em `scripts/build-web.mjs`. Usa `<video>` nativo com controlos proprios: tocar/pausa, ±10 s, imagem a imagem (1/30 s), barra de posicao, velocidade 1/0,5/0,25/2×, zoom ate 5× (botao, dois dedos, roda do rato; arrastar com zoom; toque pausa), ecra cheio (pseudo no iPhone), teclado e painel "Diagnostico".
- Em `renderGallery`: `galleryMode = "lab"` so com `isPlatformAdmin`; senao volta a "games". O leitor do YouTube nao foi alterado.
- O endereco do video escreve-se no proprio separador (guardado em `localStorage` `footer-video-lab-src`); por defeito usa um MP4 de exemplo (MDN, dominio publico). Tem de ser https (a app e https). Para a NAS: usar `tailscale serve` na VM para ter https.
- O Chromium de testes da VM nao toca MP4/H.264 (usar .webm nos testes); Chrome e Safari dos telemoveis tocam.
- Cache-buster `20261030-videolab1`.
- Videos de teste: pasta `~/videos-teste` da VM servida por `tailscale serve` em `https://maestro.tail85c4b5.ts.net/videos/` (so dentro do Tailscale; aceita pedidos parciais, por isso da para saltar no video). O desktop tem chave SSH para a VM (`desktop-claude`) e copia com `scp`. A NAS nao abre sem utilizador (convidado recusado).
- 2026-10-31: Bunny Stream ligado em teste. Biblioteca `footer-teste` (Frankfurt, "Keep original files" ligado); chave da biblioteca so na VM (`~/.config/bunny/stream.env`, 600). CDN `vz-fdc7df5c-b0e.b-cdn.net` so serve com Referer autorizado (o GitHub Pages da app funciona; testes locais precisam de simular o Referer; a app Android/iOS vai precisar do seu proprio). O leitor de testes toca HLS com hls.js 1.5.20 (light, carregado so quando o endereco e .m3u8), escolha de qualidade (Auto ou fixa) e botoes "Jogo 1080p" / "Jogo 4K". Cache-buster `20261031-videolab2`.
- Medido no Bunny (trecho de 3 min do jogo de 28/10): envio de 1080p (361 MB) em 33 s e de 4K (1,52 GB) em 139 s (~90 Mbps); conversao em poucos minutos. Qualidades: 480p 1,4 / 720p 3,6 / 1080p 7,4 / 1440p 11,9 / 2160p 37 Mbps. Espaco: 1080p 0,91 GB (0,36 original + 0,55 versoes); 4K 3,30 GB (1,52 + 1,78).

- Ecra cheio do leitor de testes: barra fina numa so linha por cima do video (posicao ao meio); 5 s sem mexer com o video a dar deixa so as silhuetas dos botoes. Em Auto o seletor mostra a qualidade a tocar ("Auto · 1440p"). Cache-buster `20261031-videolab3`.
- Leitor de testes (videolab4): modo pequeno em 3 filas (posicao+tempo; tocar/andar/ecra cheio; qualidade + canto). Ecra cheio em "L": barra fina em baixo + coluna no canto direito (de cima: ⏩ 1/2/4x, 🐢 1/0,5/0,25x, 🔖 marcar, 🔍 zoom no canto). Momentos do leitor de testes guardados so no telemovel (`localStorage` `footer-video-lab-moments`), caixa pequena e transparente no canto de cima. O aviso do navegador ao entrar em ecra cheio nao se tira (seguranca do Chrome/Brave).
- 2026-10-31: Galeria > Testes aberto a todos os jogadores dos Futeboleiros (`canSeeVideoLab`: admin da plataforma ou grupo ativo `futeboleiros` com sessao), para recolher opinioes. Outros grupos nao veem (o video e de um jogo dos Futeboleiros). Jogadores so veem os botoes Jogo 1080p / Jogo 4K (abre no 4K, qualidade Auto); endereco, Exemplo e Diagnostico so para o admin da plataforma. Cache-buster `20261031-videolab5`.
- 2026-10-31 (videolab6): jogo de 28/10 completo no Bunny (`6b845673-2677-43b0-b6df-aa337ef85688`) ligado no leitor novo via `VIDEO_LAB_GAMES`; usa os momentos do grupo (`videoLabMoments`), com pedaco a repetir, All Highlights, editar e apagar. Detalhes em [[11 - Leitor de video proprio]].
- 2026-10-31 (videolab7): jogos em `VIDEO_LAB_GAMES` (so 28/10) usam o leitor novo em toda a app: `openVideoLightbox` desvia para `openBunnyLightbox` (esconde o palco do YouTube e monta o leitor em `#video-lightbox-moments`), Historico monta em `[data-bunny-player]` e `seekGameVideo` usa `gamePlayer.seek`. Video com `muted` (sem som) para arrancar sozinho. Detalhes em [[11 - Leitor de video proprio]].
- 2026-11-01 (videolab8): Galeria > 🏠 Testes 2 (`galleryMode = "lab2"`, `HOME_VIDEO_GAMES`): jogo de 28/10 servido de casa via NGINX na VM + Tailscale Funnel na porta 8443 (sem portas no router). `FooterVideoLab.mount` aceita `presets` e `note`. Detalhes em [[11 - Leitor de video proprio]].
- 2026-11-01 (casa1): videos de casa por indice (`HOME_VIDEO_BASE`, `loadHomeVideoIndex`, `getHomeVideo` por grupo + data de Lisboa); `getGameVideoParts` cria uma parte `casa-footer` quando o jogo so tem video de casa; miniaturas por `getVideoThumb`; `canSeeVideoLab` = so admin da plataforma; botao ⬇ (`download` em `FooterVideoLab.mount`, `getHomeClipDownload`).
- Versao 1.17.0 (frequencia cardiaca do relogio). Cache-buster `20261102-hr1`. Modulo `heart-rate.js` (`FooterHeartRate`: `parseWorkout` le TCX, GPX e FIT binario so com as mensagens record; `sliceForWindow`, `summarize`, `heartRateAt`, `downsample`), testes `npm run test:heartrate`. Painel "♥ A minha frequência cardíaca" no historico do jogo (`renderHeartRateSection`, depois do video; so com sessao): carregar ficheiro, numero em direto, media/max/min (do jogo quando o leitor sabe a duracao), grafico SVG com a cabeca de leitura e os momentos marcados, e acerto do registo com o video (`adjustS`, passos 1 s/10 s/1 min/5 min; `getHeartRateOffset` = hora do jogo menos inicio do treino + ajuste). Le o tempo do leitor de casa (`.lab-video`, tempo do video = tempo do jogo) ou do YouTube (`readHeartRateClock`, com `gameStartS`/`videoStartS` da parte). Tabela `game_heart_rate` em `supabase/heart-rate-migration.sql` (RLS: so o proprio le, escreve e apaga; nem admins); guarda so a serie `[[t, bpm], ...]` a cada 3 s, nunca GPS nem o ficheiro. Sem a tabela, fica no aparelho (`footer-heart-rate-v1:<utilizador>`). Nao testado com ficheiros reais de relogio nem no navegador (so testes do modulo e um teste de fumo das funcoes de desenho).
- Versao 1.18.0 (FC com cores). Cache-buster `20261102-hr2`. Zonas de esforco 1-5 em `heart-rate.js` (`ZONES`, `zoneFor`, `zoneSeconds`; limites a 60/70/80/90 % da FC maxima; cores azul, verde, amarelo, laranja, vermelho). FC maxima de referencia = a que o jogador escreve (`footer-heart-rate-max:<utilizador>`, so neste aparelho) ou, sem isso, o pico do treino carregado. Pilula `data-hr-overlay` por cima do video (`ensureHeartRateOverlay`: dentro de `[data-lab-stage]` no leitor de casa, canto superior esquerdo; dentro de `[data-video-stage]` no YouTube, canto superior direito; visivel em ecra cheio), com opcao para a esconder (`footer-heart-rate-overlay`). Grafico a cores por troco e barra de tempo por zona. Nao testado no navegador.
- Versao 1.18.1. Cache-buster `20261102-hr3`. A pilula de FC em cima do video ficou ~1/3 mais pequena e mais transparente (fundo .4), so coracao e numero (sem o nome da zona); a cor da zona fica no contorno e no coracao. Sem leitura nesse instante (`bpm` nulo, fora do registo) mostra coracao cinzento e "-" cinzento claro (`.hr-overlay-empty`), em vez de esconder; so esconde se o jogador desligar a opcao.
- Versao 1.19.0 (batimentos sobre o movimento). Cache-buster `20261102-hr4`. No grafico "Ao longo do jogo" (`renderPlayerTimeline`) a linha de FC do proprio jogador (so se `entry.mapping[p.label]` e o jogador ligado ao utilizador e ha treino carregado para o jogo) e desenhada por cima das barras no mesmo eixo (4 unidades por minuto da analise; `renderHeartRateTimelineLine`, uma leitura a cada 6 s, cor por zona com contorno escuro). Os botoes de acertar (passo, ◀ Atrasar, Adiantar ▶, Repor) existem no painel e por baixo desse grafico e partilham o estado: `setHeartRateAdjust` + `syncHeartRateViews` (atualiza as etiquetas `data-hr-label`, o grafico do painel e as linhas `svg[data-hr-timeline]`), com um unico ouvinte de cliques no documento. Carregar ou remover o treino redesenha a pagina do jogo (`renderHistoryGameDetail`) quando o grafico de movimento esta no ecra; o aviso de "treino de outra hora" fica em `heartRateNotices`.
- Versao 1.19.1 (traco ECG). Cache-buster `20261102-hr5`. Canvas `.hr-ecg` na pilula de FC (56x20 px): batimento P-QRS-T (`FooterHeartRate.ecgWave`, forma por pontos) com os ultimos 2,5 s, ponta a direita com ponto luminoso, cauda a esbater-se (gradiente de transparencia). E uma ILUSTRACAO: o ritmo segue os bpm e a velocidade do video (`clock.rate`), mas o relogio so da uma leitura a cada 1-3 s, por isso nao ha curva real de 2,5 s. Anima com `requestAnimationFrame` (`stepHeartRateEcg`), congela em pausa, respeita `prefers-reduced-motion` (desenha uma vez) e esconde-se quando nao ha leitura (pilula cinzenta).
- Versao 1.20.0 (acertar em ecra cheio). Cache-buster `20261102-hr6`. O grafico do painel de FC passa a ser o de movimento (`renderMovementCalibrationChart`: barras m/min e sprints a laranja do jogador do proprio utilizador, `getOwnTrackingPlayer`, mesmo eixo da analise, 4 unidades por minuto) com a linha de FC por cima e a cabeca de leitura em tempo do jogo; os marcadores de momentos so ficam no grafico de reserva (`renderHeartRateChart`) quando nao ha analise do jogador. SVG com `preserveAspectRatio="none"` e tracos `non-scaling-stroke` (sprints = pontos de traco redondo) para esticar em ecra cheio; eixo dos minutos em HTML. O bloco `[data-hr-cal]` (cabecalho, grafico e botoes de acertar) abre em ecra cheio com `toggleChartFullscreen` (API nativa, bloqueio de paisagem; no iPhone usa `chart-fs-pseudo` + `body.stage-open`); do grafico "Ao longo do jogo" abre-se com `data-hr-cal-open`. Os desenhos do movimento e das linhas de FC ficam sincronizados por `syncHeartRateViews` (as linhas `svg[data-hr-timeline]`, incluindo o do painel). Nao testado no navegador.
- Treino sem video (2026-11-05): o painel de FC aparece no historico do jogo mesmo sem video (`renderGameVideoSection` devolve so o painel a quem nao e admin). Sem video e sem analise de movimento nao ha grafico de acertar, so um aviso; o treino fica guardado e liga-se pela hora do jogo (`getHeartRateOffset`) quando o video chegar. Nao testado no navegador; cache-buster `20261105-hr7`.
- Linha de FC na pilula do video (2026-11-05, `20261105-hr12`): o traco ECG ilustrativo (1.19.1) foi trocado por uma curva real. Canvas `.hr-trace` (55x30) com os ultimos `HEART_RATE_TRACE_WINDOW_S` = 30 s (55x30 px) do treino ate ao momento do video, estimados entre leituras com `smoothHeartRateAt` (curva cubica monotona: passa pelas leituras de 3 s, estima os segundos intermedios sem ultrapassar picos nem vales; testes em `npm run test:heartrate`; o numero da pilula usa a mesma curva; a linha so se corrige ao relogio do video quando difere mais de 0,35 s, para nao dar solavancos), cor da zona em cada troco e cauda a esbater-se ate transparente; ponta com ponto luminoso; eixo vertical ajustado ao minimo/maximo da janela (span minimo 20 bpm). Redesenha a cada frame a mexer, congela em pausa (e redesenha se o video saltar ou o ajuste mudar), respeita `prefers-reduced-motion`. A serie guarda-se de 3 em 3 s, por isso 3 s de janela daria quase uma recta; a janela e uma so constante. `ecgWave` fica em `heart-rate.js` sem uso na app. Nao testado no navegador.
- Versao 1.20.1 (video de casa com varias qualidades). Cache-buster `20261102-hls1`. `getHomeVideo` usa `entry.hls` (HLS) quando o `index.json` o indica e cai no mp4 caso contrario; os recortes continuam a usar `entry.video`. Ver [[11 - Leitor de video proprio]] (causa dos solucos: limite do Tailscale Funnel).
- Versao 1.21.0 (barra nova e onboarding). Cache-buster `20261105-eu1`. Migracao `supabase/onboarding-migration.sql` aplicada pelo utilizador a 2026-11-05: `create_group` com `p_weekday`/`p_time` (guardados em `groups.settings`), `set_group_schedule`, `preview_group_invite` com emblema/bio/local/dia/hora/membros/proximo jogo, politicas de `event_responses` que aceitam a ficha com `player_claims` pendente da propria conta, gatilho `player_claims_clear_rejected_responses` (recusa apaga essas respostas em jogos nao fechados) e `search_players` (so grupos de que a conta e membro). App: `VIEW_GROUPS` com grupos me/game/history/club/search; views novas `me` (`renderMePanel`: convite, boas-vindas, sem clube, "Es um destes?", criar jogador com caracteristicas, ficha por confirmar) e `search` (`renderSearchPanel`); bloco `renderMeNowBlock` no proprio perfil (proximo jogo com resposta, jogos abertos em carrossel, disponibilidade, historico); `getMyPlayer()` = ficha ligada ou pedida; login/conta nova aceitam logo o convite pendente; `defaultEventDate` usa o dia/hora do clube; criar clube passou para o separador Clube; pesquisa de clubes passou para a lupa. Testado com Supabase simulado no Chromium (6 cenarios, 400 px, sem erros). Os testes `event-roster`, `guest-players` e `award-context` ja falhavam antes (URLSearchParams no sandbox) e nao estao nos scripts do npm.
- Versao 1.22.0 (micro-interaccoes e clubes sem notas). Cache-buster `20261105-motion1`. Funcoes em app.js: `runWithButton` (classes `is-busy`/`is-done`), `lastSavedResponse` + classe `just-saved` nos botoes de resposta, `flyTo` (Web Animations, arco em dois eixos) + `bumpElement`, `playCascade` (classe `cascade-in` no ecra, animacao com fill `backwards` para nao prender o transform), `ringNotifyBell` (em `renderNotifyBadges`), `bindSwipe` (`[data-swipe]`, `[data-swipe-accept]`, `[data-swipe-reject]`, 35% da largura), `justRevealedPlayerId` (classe `card-reveal`). `ratingsVisible(group)` esconde notas fora do clube legacy (carta com `card-club`, `body.no-ratings`, radar e odds vazios, PNG sem numero, campos de nota sem `required` e preenchidos com 60). Testado com Supabase simulado no Chromium (7 cenarios, incluindo deslizar e o botao de criar jogador).
- Versao 1.22.1 (correccao). Cache-buster `20261105-fix1`. A 1.21.0 tinha criado uma segunda `getNextEvent` que tapava a original (agora `getUpcomingEventForMe`, so para o bloco do Eu). Convocatoria com jogo terminado a mesma hora (+-1 min, `getFinishedGameAtEventTime`) deixa de aparecer em Jogos e no proximo jogo, mesmo com `status = open`; ao gravar o resultado, `completeOriginEventForGame` tambem fecha a convocatoria da mesma hora quando os que disseram Vou nao coincidem com as equipas (era o caso do jogo de 3/11, 8-8, que ficou com a convocatoria aberta).
- Versao 1.23.0 (faltas). Cache-buster `20261105-faltas1`. Migracao `supabase/no-shows-migration.sql` (tabela `event_no_shows`, chave event_id+player_id, so admin do grupo le/insere/apaga) - a correr pelo utilizador; sem ela a funcionalidade fica escondida (`noShowsAvailable`). App: `loadNoShows` (em loadRemoteState, so admins), `promptNoShow` depois de `removePlayerFromGame` e `removePlayerFromHistoryGame`, aviso `.app-toast` (Faltou / Nao / Desfazer), `renderNoShowSection` na pagina do jogo e `renderReliability` no perfil. Notas tambem escondidas nas linhas de editar equipas e no radar do historico em clubes sem notas.
- Versao 1.24.0 (respostas pos-jogo). Cache-buster `20261105-respostas1` (tambem em postgame-feedback.js). `assessGameFeedback` e `median` em postgame-feedback.js, com 3 testes novos. app.js: `getGameRunPace`, `getUsualRunPace`, `getFeedbackAssessment`, `getTrustedFeedback`, `getEffortIntensity`; `FooterMonthly.average` converte null em 0, por isso os valores descartados sao filtrados antes. Painel do admin risca as respostas que nao contam (`.feedback-ignored`) e diz porque.
- Versao 1.25.0 (respostas anonimas). Cache-buster `20261105-anon1` em app.js, styles.css, postgame-feedback.js e notifications.js. A 1.24.0 ficou com o cache-buster `hr9` de outra sessao que mexeu na mesma pasta a seguir, por isso os browsers nao a foram buscar. Migracao `supabase/feedback-privacy-migration.sql` (a correr pelo utilizador): politica "feedback read own" e RPC `group_feedback_answers(grupo)` com `is_mine` e `repeated` (janela dos ultimos 4 jogos do mesmo jogador). Sem a migracao a app usa o `gameFeedback` antigo, mas o painel do admin ja nao mostra nomes.

- Versao 1.26.1 (painel do dono e cores de papeis). Cache-buster `20261105-owner1` (app.js e styles.css). Migracao `supabase/platform-panel-migration.sql` (RPC `list_all_players`, so para `private.platform_admins`; aplicada pelo utilizador a 2026-11-05). View nova `owner` (menu da conta > "Painel do dono", `#owner-menu-item`, so se `isPlatformAdmin`; `showView` redireciona para `me` aos outros): pedidos de grupos novos, todos os clubes (`loadAllGroups`, agora sempre visivel ao dono) e todos os jogadores com pesquisa (`loadOwnerPanel`, `loadAllPlayers`, `renderAllPlayersList`). Os paineis de pedidos e de todos os clubes sairam de Clube > Pedidos. Cores: `--role-admin` laranja e `--role-owner` roxo em styles.css (classes `role-admin`/`role-owner` nas etiquetas, `body.owner-mode`, `.owner-panel`, `.admin-mode .subtab.admin-only`); botoes de admin criados por JS ainda nao pintados. Testes de npm passam; nao testado no navegador (a VM nao tem Playwright).
- Tema Caderneta (versao 1.26.0, 2026-11-06): `theme-caderneta.css` (tokens de `:root` redefinidos + componentes: paineis, cartoes, separadores, botoes, campos, etiquetas, menus, janelas, Eu/lupa); fontes Lilita One e Nunito no link do Google Fonts; `font-synthesis: none` para nao haver negrito falso na Lilita One; `theme-color` #eef1f6; ficheiro acrescentado a `scripts/build-web.mjs`. Revisto com Supabase simulado em 16 ecras a 400 px (sem erros nem scroll horizontal).
- Versao 1.27.0 (eliminar no Painel do dono). Cache-buster `20261106-owner3`. Migracao `supabase/platform-delete-migration.sql` (a correr pelo utilizador): `list_all_accounts`, `platform_player_impact`, `platform_delete_player` (devolve deleted/anonymized), `platform_delete_account` (apaga em auth.users; recusa propria, donos da app e donos de clubes). App: seccao "Todas as contas" (`#all-accounts-section`), `askDeletePlayer`/`askDeleteAccount` com caixa de confirmacao na propria linha (`ownerConfirm`, sem confirm() do browser), `runOwnerDelete`. Botoes de admin gerados pela app (`.admin-actions`, `#edit-tools`, historico, "Remover" na lista de quem vai) a laranja; no tema Caderneta as cores dos papeis sao mais escuras (#b85400 e #6a3fd0).
- Versao 1.27.1 (desempenho do arranque, fase 1, 2026-11-06). Cache-buster `20261106-perf1` (app.js, logo). Diagnostico feito so com leituras ao Supabase e a pagina publicada: a base de dados gasta ~6% do tempo; o resto e pedidos em serie, o indice de videos da NAS a bloquear (0,4 a 3,4 s, ate 15 s) e ~3,9 MB de fotos (`players.photo_data_url`, 1,57 MB) e percursos (`game_tracking_results.result.players[].timeline.path`, 1,99 MB) descarregados no arranque. Alteracoes: `loadAccountState` e `loadRemoteState` correm os pedidos independentes com `Promise.all`; `loadHomeVideoIndexInBackground` deixa de bloquear e redesenha o historico e a galeria quando o indice chega; logo novo `assets/footer-logo-sm.png` (120x170, 33 KB, o original de 143 KB fica); `supabase-js` fixo em `2.119.0` (o `@2` dava o mesmo ficheiro). Medido com Supabase simulado (3 corridas, atrasos tirados dos logs): arranque com dados 5,1 s -> 3,2 s em desktop e 6,2 s -> 4,3 s em telemovel (CPU 4x mais lento). `www/` reconstruido; Android e iOS nao tocados. Testes dos scripts npm passam; `award-context`, `event-roster` e `guest-players` continuam a falhar como antes. Nao testado no navegador real com sessao iniciada.
- Versao 1.27.2 (desempenho do arranque, fase 2, 2026-11-06). Cache-buster `20261106-perf2`. Migracao nova `supabase/photo-thumbs-migration.sql` (a correr pelo utilizador): coluna `players.photo_thumb`, campo calculado `photo_size(players)`, RPC `tracking_results_light()` (sem `timeline.path`: 2,34 MB -> 345 KB nos 5 jogos publicados, o resto do JSON e identico) e `tracking_player_path(id, etiqueta)`, todas SECURITY INVOKER (mesmas regras RLS) e so para `authenticated`; o gatilho `players_guard_self_update` passa a deixar o proprio jogador gravar tambem `photo_thumb` (nada mais). App: `fetchGroupPlayers` pede so colunas leves e recua para `select *` se a base nao tem as colunas (`photoThumbsAvailable`, `lightPlayersUnsupported`); `playerToRow` deixa de levar a foto quando ha miniaturas e `writePlayerPhotos` grava a parte so as fotos alteradas (`photoDirty`); `getPlayerPhotoSrc` mostra a miniatura e `photoUrlForDisplay` converte cada foto em URL de objecto uma so vez (o HTML deixa de levar a foto inteira em cada carta); `getFullPhotoSrc` pede a foto grande so para exportar PNG; `loadMissingPhotosInBackground` busca as fotos grandes sem miniatura depois do primeiro desenho e, para admins do grupo e para o proprio jogador, gera e grava a miniatura (`makePhotoThumb`, 300 px, JPEG 0,7). Tracking: `loadRemoteTracking` usa a RPC leve (com recuo para `select *`), `markTrackingPathRefs`, `loadTrackingPath`, `hydrateTrackingPathSlot`; `renderPlayerPath` desenha um espaco `[data-path-slot]` que um `IntersectionObserver` (margem 600 px) preenche quando entra no ecra, ligado por um `MutationObserver`. `saveState` nao guarda a foto grande no `localStorage` quando ha miniatura. Testes novos `npm run test:photos` (7). Simulador (Supabase simulado, miniaturas de ruido, mais pesadas que fotos reais): 2,3 s em desktop e 3,4 s em telemovel, contra 3,2 s e 4,3 s da fase 1; o atraso da lista de jogadores foi estimado em 320 ms, nao medido. Nao testado no navegador real; formulario de editar jogador e exportar PNG nao foram exercitados.
- Versao 1.28.0 (desempenho do arranque, fase 3, 2026-11-06). Cache-buster `20261106-perf5` (app.js, styles.css). Arranque a quente: no fim de cada carga completa (`loadRemoteState`) e a cada `saveState` (adiado 1,2 s) grava-se `footer-boot-cache-v1` no `localStorage` (`saveBootCache`/`captureBootVars`: conta, grupos, jogadores com miniaturas, jogos, respostas, votos, tracking leve, videos, indice da NAS; ~1 MB). `initApp` chama `warmStart()`: se ha sessao local da mesma conta, copia da versao certa com menos de 14 dias e sem convite por abrir, aplica-a (`applyBootVars`), desenha logo e `refreshAfterWarmStart()` corre o `initRemote()` normal por tras. Durante essa janela `render()` nao desenha (marca-se para o fim), toques/submit/change ficam em captura e ignorados (o ultimo toque repete-se no fim se o elemento continua no ecra), e ha uma barra fina no topo (`body.boot-refreshing`). No fim volta-se a desenhar so se os dados mudaram. Se a actualizacao falha, nao ha rede declarada (`navigator.onLine === false`, nem sequer tenta) ou passa de 8 s (`BOOT_REFRESH_TIMEOUT_MS`), mantem-se a copia. A copia apaga-se no logout (`adminLogout`), se a conta for outra ou se estiver estragada. Tambem: `loadAccountState` pede perfil, grupos, caracteristicas, disponibilidade, pedidos e fichas em paralelo (so os papeis dos membros esperam pelos grupos). Testes novos: `npm run test:boot` (11). Simulador (Supabase simulado): visita sem copia 2,0 s desktop e 2,9 s telemovel (CPU 4x); com copia os dados aparecem aos 0,4 s e 1,2 s e a actualizacao acaba aos 1,8 s e 3,1 s. Limites: nao testado no navegador real nem com a base real; tempos do simulador usam atrasos tirados dos logs, nao medidos no telemovel.

## 2026-11-07 - Verificacao de acesso ao ComfyUI

- Infraestrutura: `/home/joao/maestro/infra/bin/acordar-desktop` executado com sucesso; o desktop Windows apareceu online no Tailscale depois do arranque.
- Ligacoes TCP tentadas nas portas 8188 e 8000 (ComfyUI), 22 (SSH) e 5985 (WinRM), na rede local e no Tailscale: sem resposta. Isto nao prova ausencia desses programas; nao existe ainda um canal de execucao remota confirmado para esta sessao. O utilizador dispoe de Parsec.
- Novo documento [[12 - Cartas evolutivas e equipamento RPG]] e notas do vault atualizados. Sem alteracoes ao codigo, instalacao de modelos, regras de firewall, router ou publicacao. Ligacao a API e workflow local continuam pendentes.
- Guiao de ligacao preparado fora da app: `/home/joao/maestro/infra/windows/footer-comfy-connect.ps1` deteta a porta local, confirma que a porta privada 18188 esta livre na configuracao e usa Tailscale Serve. Ainda nao executado no Windows; PowerShell indisponivel na VM para validar a execucao. O encaminhamento nao inicia o ComfyUI nem disponibiliza um terminal Windows.
- Diagnostico visual posterior: estava selecionado Comfy Cloud; o utilizador abriu a instalacao local existente chamada ComfyUI. A captura seguinte ja mostra essa instancia local e o botao Run. API e SSH continuam sem acesso confirmado pelo Maestro. Preparada entrega privada do guiao por `infra/bin/footer-comfy-setup-server` (apenas um ficheiro, IP Tailscale do desktop autorizado, duracao maxima de uma hora; execucao atual de 30 minutos). A deteccao inclui portas de processos Comfy/Python via netstat; sem instalacao de SSH ou mudancas no router.
- Ligacao posteriormente concluida: o utilizador executou o guiao no desktop e Tailscale Serve encaminhou `100.108.104.97:18188` para `127.0.0.1:8188`. O Maestro confirmou `/system_stats`, `/models` e `/queue`: ComfyUI 0.44.2, PyTorch 2.12.1+cu130 e RTX 5080 em CUDA; fila vazia. O encaminhamento com `--bg` e persistente. Arranque automatico da instancia ComfyUI e acesso SSH ainda nao configurados.
- Piloto de geracao local aprovado tecnicamente: dois jobs terminaram com `success` e as imagens foram recolhidas e revistas. Modelo Base 4B FP8, qwen_3_4b, flux2-vae, 20 passos Euler, CFG 5 e ReferenceLatent em ambos os ramos. Chuteira: 32,458 s; carta: 19,635 s. Outputs, prompts, grafos e historico guardados em `/home/joao/maestro/output/footer-comfy-pilot-2026-11-07/`; originais preservados. Fundos ainda opacos, sem glow e sem integracao. Servidor temporario de entrega encerrado; Tailscale Serve do desktop permanece ativo.
- Pedido posterior: permitir ao assistente arrancar o ComfyUI depois de acordar o desktop. Preparado `infra/windows/footer-desktop-ssh-setup.ps1`, com OpenSSH Windows, chave dedicada, escuta Tailscale e origem limitada ao Maestro. Chave privada/cliente protegidos fora do projeto, em `~/.config/footer-desktop/`; apenas chave publica entregue. SSH continua por ativar e verificar, e o comando de arranque real continua por descobrir/testar. Servidor temporario de entrega iniciado para este segundo guiao; nao confundir com a ligacao de API ja ativa.
- Arranque remoto posteriormente verificado: chave ED25519 do servidor comparada com a enviada pelo utilizador; SSH na conta usuario confirmado. Python da instalacao: `X:\Comfy-Desktop\ComfyUI-Installs\ComfyUI\ComfyUI\.venv\Scripts\python.exe`, main.py na mesma raiz ComfyUI; modelos/input/output partilhados existentes preservados. A solucao final usa o servico de utilizador `footer-comfy@8188.service` no Maestro para manter uma sessao SSH a pedido. Fonte em `infra/systemd-user/footer-comfy@.service`; cliente `infra/bin/footer-comfy`; caminhos em `infra/footer-comfy-launch.json`. Nao ha tarefa Windows nem trigger de arranque.
- Teste do servico em porta isolada 8189 confirmou ComfyUI 0.44.2, RTX 5080 CUDA e processos em sessao Windows 0; nao depende da janela do Desktop. Instancia de teste parada, nenhum processo 8189 restante e API principal confirmada ativa. Comando `footer-comfy start` validou `already_running` sem duplicar o motor. Uma tentativa de guiao para tarefa agendada foi bloqueada pela protecao antivirus; nao foi executada/criada tarefa, ambos os ficheiros dessa tentativa foram removidos e a protecao nao foi alterada. Nao se reiniciou nem desligou o desktop durante a verificacao.
- Passagem para o Claude adicionada a nota 12 e exportada para `/home/joao/maestro/output/Footer_Cartas_Equipamento_RPG_Conceito.md`: comandos absolutos, modelos, caminhos, verificacoes, limite do teste de reboot, condicoes de acesso por outro assistente e tarefas de planeamento. Confirmados apenas metadados locais das credenciais (UID 1000, modo 600), sem ler/expor a chave privada. Nao se alteraram permissoes do Claude nem codigo da app nesta atualizacao documental.
- Claude no Maestro (utilizador joao) correu `python3 /home/joao/maestro/infra/bin/footer-comfy status`: `ready`, API `http://100.108.104.97:18188`, ComfyUI 0.44.2, `cuda:0 NVIDIA GeForce RTX 5080`. Acesso pelo Claude validado (so leitura de estado; sem jobs enviados).

## Conta: codigos por email, recuperacao e Entrar com Google (2026-11-10)

- Cache-buster `20261110-auth1` (app.js e styles.css). Guia de configuracao em `docs/emails-e-login.md`.
- `getSupabaseClient()` cria o unico cliente e escuta `PASSWORD_RECOVERY`; `captureAuthRedirect`/`handleAuthRedirect` leem `#type=recovery` e erros do link (`error_description`, ex. link expirado) antes de o Supabase limpar o endereco.
- Registo: sem sessao apos `signUp`, o cartao passa ao passo `#signup-verify` (codigo -> `verifyOtp` type `signup`, "Enviar outro codigo" -> `auth.resend`). Email ja registado (identities vazio) avisa. Login com "Email not confirmed" abre esse passo e reenvia o codigo.
- Recuperacao: `#recovery-modal` substitui o `prompt()`. Passos `request` (email/username -> `resetPasswordForEmail`), `code` (codigo + nova password -> `verifyOtp` type `recovery` + `updateUser`) e `password` (veio pelo link). `requestPasswordReset` so abre o cartao.
- Codigos aceites: 6 a 10 digitos (espacos ignorados). Os modelos de email no Supabase tem de incluir `{{ .Token }}` (textos no guia); ate la so os links funcionam.
- Entrar com Google/Facebook/Apple: `config.authProviders` em `app-config.js` (vazio por defeito); botoes em `#login-oauth`/`#signup-oauth`; `signInWithOAuth` com `redirectTo` = pagina atual. Escondidos na app nativa (falta deep link).
- Perfil novo: usa `full_name`/`name` das contas Google e tenta username com sufixo numerico se o primeiro estiver ocupado (23505); antes o insert falhava e a conta ficava sem perfil.
- `signOut({ scope: "local" })`: "Sair" ja nao fecha a sessao nos outros aparelhos. Sessao persistente no aparelho com renovacao automatica (comportamento por defeito do supabase-js).
- Mensagens de erro sem referencia ao SendGrid; novos casos: codigo errado/expirado, pedido repetido, entrada social nao ligada, password igual, link sem sessao.
- Testado no Chromium a 400 px com Supabase simulado (login nao confirmado -> codigo, recuperacao por codigo, link de recuperacao, link expirado, botao Google, email repetido, sair local, sem providers): tudo OK, sem erros JS. `npm run check`, `test:boot` e `build:web` OK. Nao testado com emails reais.
- Configuracao Supabase feita a 2026-11-10: SMTP Gmail (`smtp.gmail.com:587`, conta `footer.info.app@gmail.com`, palavra-passe de app), modelos com `{{ .Token }}`, OTP de 6 digitos, URLs autorizados. Erros vistos nos registos durante a configuracao: host mal escrito (lookup falhou) e 535 BadCredentials (palavra-passe de app criada na conta pessoal; na conta nova faltava a verificacao em 2 passos). Teste real de recuperacao chegou a caixa de entrada.
- Golos (2026-11-11). Cache-buster `20261111-golos1` (app.js, styles.css). Migracao `supabase/game-goals-migration.sql` (aplicada pelo utilizador a 2026-11-11 e verificada: 3 tabelas com RLS e politicas, funcao `goals_enabled`): `game_goal_settings` (interruptor por clube, membros leem, admin escreve), funcao `private.goals_enabled`, `game_goals` (chave jogo+lado+posicao; membro insere/completa so golos vazios com o registo ligado, admin muda e apaga), `game_goal_suggestions` (pendente/aceite/recusada; le o proprio e o admin). App: bloco `renderGoalsSection`/`bindGoalsSection` depois do video no historico; so este bloco se redesenha (`refreshGoalsSection`), para o video nao recarregar. Admin grava sozinho (`setGameGoal`, 600 ms); jogador usa rascunho + Registar (`registerGoalAsMember`). "⚽ Golo A/B agora" e "⏱ Agora" leem o tempo com `readHeartRateClock`. Sem as tabelas: so o admin, fica no aparelho (`footer-game-goals-v1`). Testado em jsdom com Supabase simulado (admin: ligar, registar, aceitar sugestao; jogador: registar golo vazio, sugerir, tabela escondida com registo desligado); botoes do video e ecra de telemovel nao testados (a VM nao tem navegador). Ainda nao usado em estatisticas nem no perfil.
- Historico sem ratings (linhas de editar equipas e listas "Adicionar jogador") e sem radar; estatisticas de equipas do video ordenadas pela equipa Footer (`getTrackingVideoTeamOrder`), cache-buster `20261110-hist2`.

## Anti-fraude das recompensas (2026-11-11)

- Migracao `supabase/anti-fraud-rewards-migration.sql` (por aplicar; correr no SQL Editor). Sem mudancas na app: o upsert dos jogos nao envia as colunas novas e o gatilho `games_reward_guard` ignora-as se vierem.
- `games`: `created_at`, `created_by`, `finished_at` (servidor), `event_id` (ainda nao preenchido pela app), `verification` (`pending`/`verified`/`archive`/`flagged`) e `verification_details` (contas, confirmacoes, prazo, motivos).
- `reward_settings` (uma linha, so leitura), `reward_ledger` (cada conta le as suas; `granted`/`held`/`capped`/`revoked`), `game_audit_log` (edicoes a jogos verificados e votos MVP apagados; admins do clube leem).
- `private.evaluate_game` corre nos gatilhos de `games` (so quando data/estado/equipas/resultado mudam), `game_feedback` e `game_mvp_votes`, e de hora a hora (`footer-evaluate-pending-games`, pg_cron). `public.approve_game_change(game_id)` aprova um jogo sinalizado.
- A hora dos votos MVP passa a ser sempre a do servidor (`game_mvp_votes_server_time`).
- Apagar um voto MVP pode tirar a 7.a confirmacao e o jogo deixa de estar verificado (fica no registo).
- XP provisorio em `reward_settings.xp` (presenca 100, V/E/D 60/30/15), da proposta dos patamares ainda por aprovar. Itens e conquistas ainda nao existem; `private.grant_reward` aceita raridade para quando existirem.
- Testes: `npm run test:antifraud` (estrutural) e `tests/sql/anti-fraud-scenarios.sql` (31 cenarios) contra um Postgres 16 local: `psql -f tests/sql/anti-fraud-stub.sql`, depois a migracao sem a linha `cron.schedule`, depois os cenarios; todos `ok`.
- Por fazer: lembrete as 24 h a quem nao fechou o jogo; mostrar "a confirmar n/7" no ecra de resultados; regras R24/R25/R28 entre clubes fora do estagio quando esses percursos existirem; a app preencher `event_id`.

## Liga Fantasia (2026-11-11)

- Migracao `supabase/fantasy-league-migration.sql` (por aplicar): tabelas `fantasy_*`, vista `fantasy_standings`, motor em PL/pgSQL (`private.fantasy_play_fixture`, seed guardada) e pg_cron `footer-fantasy-play-due` de hora a hora. Cria logo a liga de teste so com IA.
- Cliente: `fantasy-league.js` (separador Jogos > Liga fantasia). So le e chama `fantasy_save_profile`, `fantasy_join_test_league`, `fantasy_leave_league`, `fantasy_my_points`.
- Numeros do motor em `fantasy_settings` (afinar sem nova migracao). Calibracao em Python em `/mnt/project-files/liga-fantasia/` (fora do repo).
- Testes: `npm run test:fantasy` e `tests/sql/fantasy-league-scenarios.sql` (47 cenarios) contra Postgres 16 local: stub anti-fraude, migracao anti-fraude e migracao da liga (ambas sem as linhas `cron.*`), depois os cenarios.

## Planeamento de recompensas de 2026-11-11

- Organizacao em [[13 - Metricas, recompensas e producao]] e numa nova folha Google Sheets com sete tabelas nativas. Conteudo, decisoes, comentarios, opcoes das listas e cobertura das tabelas verificados por leitura da API.
- Captura e mapa estruturado em `/home/joao/maestro/output/footer-recompensas-2026-11-11/plano-recompensas.json`. Registo da verificacao em `verificacao.json` na mesma pasta.
- Confirmada a existencia dos ficheiros referenciados dos 81 recursos do catalogo e consultados os indicadores de alpha do manifesto. Inspecionadas amostras de carta, camisola e chuteira do piloto. A revisao de cada correspondencia e a preparacao modular constam do plano de producao.

- Seletor de aspeto (2026-11-12, cache-buster `20261112-theme1`): `applyTheme`, `syncThemeFromAccount`, `renderAppearancePanel` em `app.js`; script no `<head>` do `index.html` aplica o tema guardado antes do primeiro desenho; `#account-appearance` na vista Conta. Nao testado no navegador. Canvas PNG do jogo continua sempre escuro.
- Aspeto no topo (2026-11-26, cache-buster `20261126-tema1`): `#theme-btn` + `#theme-panel` dentro de `.topbar-actions` no `index.html`; `renderThemePanel`/`toggleThemePanel` em `app.js` substituem `renderAppearancePanel`; `#account-appearance` removido. Testado no Chromium (desktop e 390px, os dois aspetos, fecha ao clicar fora).
- O seletor tem nove temas. `themes.js` aplica o aspeto guardado no arranque e `themes.css` acrescenta sete paletas. Relvado, Encarnado e Verde e branco usam a base clara da Caderneta. Natal, Arcade, Materia e Azul e branco usam a base escura do Holofote. Materia troca o cursor do rato por uma mao em SVG embutido (`--ff-hand`) e mostra-a junto ao separador ativo; a animacao para com `prefers-reduced-motion`.
- Equipamentos (1.29.0, 12/12/2026). As chaves `porto`, `benfica` e `sporting` mantêm as preferências existentes. `applyTheme` ativa `data-kit` na raiz para partilhar os estilos dos componentes. As variáveis `--kit-*` definem os padrões e `assets/kits/` contém as miniaturas SVG. O build web usa `20261212-camisolas1` para themes.css, themes.js e notifications.js.

## Gostos nos momentos (2026-12-03)

- Cache-buster `20261203-likes1` (app.js, video-lab.js, styles.css). Migracao `supabase/moment-likes-migration.sql` (a correr pelo utilizador): tabela `game_video_bookmark_likes` (chave `bookmark_id` + `user_id`, cascata ao apagar momento ou conta; RLS: autenticados leem, cada um da e tira os seus) e view `game_video_bookmark_ranking` (`security_invoker`, contagem por momento com `group_id` e `game_date`) para o ranking do fim de epoca.
- App: `momentLikes` (Map id -> Set de utilizadores), `loadRemoteMomentLikes` no arranque (com os momentos), `toggleMomentLike` (muda ja e volta atras se o servidor recusar; 23505 conta como dado), `renderMomentLikeButton(id, classe)` e um clique delegado em `[data-moment-like]` que atualiza todos os botoes desse momento. Sem a tabela, ficam no dispositivo (`footer-moment-likes-v1`).
- Onde aparece: `renderMomentsList`, `renderGalleryHighlights`, `.moment-live` (YouTube, quando o momento passa), barra do canto na repeticao/All Highlights (`[data-moment-loop-like]`), e no leitor de casa (`video-lab.js`: lista e barra `.lab-clip`, via `videoLabMoments.likeButton`). A copia do arranque a quente nao guarda os gostos; aparecem depois da atualizacao.

## Entrada e partilha · versão local 1.30.0 · 2026-12-12

- Base 4dd0f4f. Alterados app.js, index.html, styles.css, notifications.js e respetivo www gerado. Cache 20261212-entrada1. Testes novos em tests/entry.test.mjs. Sem migração, alterações de permissões ou alterações nativas.
- O link ?registo=1 abre o formulário sem sessão. Com sessão e clubes abre a criação de outro clube. ?convite= continua a usar preview_group_invite e accept_group_invite. O convite de um membro existente abre o clube sem adicionar ficha. O clube de destino tem prioridade sobre o favorito durante a entrada.
- profiles.id e display_name são a identidade do jogador fora dos clubes. enterClub usa create_own_player após confirmar adesão, se a pessoa joga, não tem ficha ligada nem pedido pendente e não há fichas livres. O servidor continua a validar pedidos e histórico. A criação do clube e a ficha são chamadas distintas. Se a segunda falhar, usar Eu para adicionar o jogador ao clube já criado.
- Validados npm run check, node --test tests/*.test.mjs (20 ficheiros), 11 casos de entrada, npm run build:web, node --check www/app.js e git diff --check. Simulação local com dois registos por código, convite por link, reabertura e segundo clube. Serviço de contas simulado. Não foram enviados emails ou mensagens. Sem publicação nesta sessão.

## Jogadores por jogo · versão local 1.31.0 · 2026-12-12

- GAME_MIN_PLAYERS 10 e GAME_MAX_PLAYERS 22 em app.js; clampGameMaxPlayers substitui os limites fixos de 12. Sem migração: events.max_players não tem limite na base.
- generateSuggestions: até 14 jogadores testa todas as divisões; acima disso searchTeamDivisions (24 recomeços ao acaso + trocas entre equipas). 22 jogadores levam cerca de 0,3 s no desktop.
- Campo: getFieldLines/getLinesPosition para mais de 6 por equipa, classes pitch-crowded (>6) e pitch-packed (>8). Exportação usa cardWidth menor. Testes em tests/game-size.test.mjs. Cache 20261212-jogadores1.

## Jogos regulares por clube · versão local 1.32.0 · 2026-12-12

- Migração `supabase/game-plan-migration.sql` (aplicada pelo utilizador a 2026-12-12): `groups.settings` ganha `schedule_mode` (free/fixed/auto), `slots` ([{weekday 0-6, time}]) e `auto_open_days` (1-7); `weekday`/`time` passam a ser o primeiro dia (convite e apps antigas). RPC `set_group_game_plan` (só admin do grupo). `private.open_scheduled_events` (pg_cron `footer-open-scheduled-events`, minuto 3 de cada hora, e logo ao gravar o modo automático) insere em `events` e regista em `private.auto_event_log`. Horas em Europe/Lisbon.
- App: `getGroupPlan`, `formatGroupPlan`, `describeGroupPlan`, `nextPlanOccurrences`; `defaultEventDate` usa o próximo dia fixo sem convocatória (±90 min). Editor `renderGamePlanEditor` em `renderClubEditor` (rascunho em `clubPlanDraft`); linha `.club-plan` na página do clube. Sem a migração, um só dia em «Dias fixos» grava com `set_group_schedule`.
- Cache 20261212-jogos2. Testado: cenários SQL em Postgres 16 local (permissões, dias inválidos/duplicados, abrir só dentro da janela, sem duplicar, apagada não reaparece, modo livre) e simulação no Chromium com Supabase simulado (editor, gravação, linha do clube, data pré-preenchida).
- 1.33.0: GAME_MAX_PLAYERS 30. getFieldLines usa três linhas de 4 ou 5 a partir de 12 por equipa; classe pitch-full (>11) e cartas de 112 px na exportação. searchTeamDivisions faz 12 recomeços acima de 20 jogadores (30 jogadores cerca de 0,5 s no desktop, mesma melhor divisão que 60 recomeços). Histórico: gh-team-compact com mais de 6 por equipa. Cache 20261212-quinze1.
