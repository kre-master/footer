# Decisoes e regras

## Regra principal de trabalho

Alteracoes futuras devem ser feitas primeiro na versao base/web.

Ficheiros principais:

- `app.js`
- `index.html`
- `styles.css`

So mexer em Android/iOS quando for pedido explicitamente.

Quando for preciso actualizar a copia web/mobile, usar build/sync apropriado e rever os ficheiros alterados antes de commit.

## Git e workspace

- Nao usar `git reset --hard`.
- Nao usar `git add .`.
- Ha varios assets nao rastreados; rever sempre antes de adicionar ficheiros.
- Nao desfazer alteracoes locais do utilizador.
- Se `www/app-config.js` aparecer modificado depois de build, verificar e provavelmente restaurar com `git restore www/app-config.js`.
- Actualizar cache-buster em `index.html` quando alterar JS/CSS para evitar cache no telemovel.

## Convocatorias

- A convocatoria tem limite de jogadores, normalmente 12.
- Ao atingir o limite, nao deve permitir mais respostas `Vou`.
- O botao `Fazer equipas` da convocatoria carrega os confirmados e poe logo no campo a divisao mais equilibrada. Se a convocatoria ja tiver equipas confirmadas (jogo por terminar), o botao passa a `Ver equipas` e abre esse jogo em vez de criar outro.
- A data do jogo confirmado deve vir da convocatoria.
- Admin pode alterar a data/hora de uma convocatoria depois de lancada.
- Se a convocatoria ja tiver originado um jogo, alterar a data/hora da convocatoria deve sincronizar tambem a data/hora desse jogo.
- Admin pode cancelar/apagar convocatorias quando necessario.
- Admin pode confirmar jogadores com resposta Talvez/Nao vou e remover confirmados diretamente nas listas da convocatoria quando nao conseguem alterar a propria resposta.
- Remover da convocatoria altera a resposta para Nao vou, libertando a vaga e preservando o perfil e a conta ligados a resposta. Nao altera equipas de jogos ja gerados.
- Ajustes de respostas ficam indisponiveis em convocatorias canceladas ou concluidas; confirmar respeita o limite de jogadores na app.

## Equipas

- Desde 2026-10-23 o ecra chama-se `Fazer equipas` e segue etapas: quem vai a jogo (so os confirmados; outros jogadores e convidados ficam em `Adicionar outro jogador`) -> `Auto` / `Baralhar` -> ajuste manual A<->B -> `Confirmar equipas` -> `Enviar para WhatsApp` -> `Terminar jogo` -> resultado.
- Nao ha lista de sugestoes: `Auto` mostra a melhor divisao e `Baralhar` percorre as 6 melhores.
- Nao ha suplentes: so Equipa A e B. Jogadores adicionados entram na equipa mais pequena. Jogos antigos com suplentes continuam a mostrar essas colunas no editor ate serem movidos.
- Nao deve haver suplentes visuais quando ha 12 confirmados.
- Com 12 confirmados, todos entram no campo/equipa, contando 6 por equipa para equilibrio.
- O equilibrio deve considerar rating e forma sem sacrificar completamente a coerencia das equipas.

## Ratings e forma

- Rating publico visivel deve aparecer como overall/form.
- Rating actual/privado e edicao devem ficar restritos a admins.
- Overall pode ser recalculado automaticamente a partir dos parciais.
- A nota de um jogador novo/convidado e de 1 a 100 (desde 2026-10-23; antes 0-10). Internamente tudo ja era 0-100.
- Forma/rating actual e interno ao grupo e nao deve ser confundido com futuro rating publico/social.

## MVP

- Voto deve ser confidencial.
- Jogador nao pode alterar voto depois de votar.
- Admin pode ver contagem de votos sem ver quem votou em quem.
- A app nao deve ler votos MVP crus de outros utilizadores; deve usar contagens agregadas.
- Pode haver empate.
- MVP vale apenas para o jogo seguinte se o jogador participar.

## Seguranca e contas

- Login e recuperacao de password podem usar email ou username enquanto a app estiver limitada ao grupo fechado de amigos.
- Username login usa lookup username -> email no Supabase; se a app crescer para fora do grupo, rever com rate limit/captcha ou remover.
- Em producao, confirmacao de email deve ficar ligada no dashboard Supabase.
- Rate limiting/captcha para criacao de conta e acoes repetiveis fica como melhoria futura enquanto a app estiver limitada ao grupo local de amigos.

## Historico

- Jogos finalizados abrem uma pagina propria de historico.
- Clicar num jogo finalizado dentro do perfil deve abrir `history-game`.
- O historico nao deve redireccionar indevidamente para `today/Gerar`.
- Cartas no campo do historico devem poder abrir a pagina do jogador.
- Admin pode alterar a data/hora de um jogo confirmado ou historico.
- Se o jogo tiver convocatoria associada, alterar a data/hora do jogo deve sincronizar tambem a convocatoria.
- Admin pode editar equipas de um jogo historico/finalizado para corrigir jogadores trocados.
- Alterar equipas de um jogo finalizado deve recalcular historico individual, forma e cartas derivadas.
- Pagamentos seguem os participantes atuais do jogo, salvo overrides manuais de presenca.
- Deve existir acao para limpar overrides de presenca de um jogo e recalcular pagamentos a partir das equipas atuais.

## Pagamentos

- Relatorios mensais de pagamentos seguem sempre `game.date`.
- Se a data/hora de um jogo mudar para outro mes, o jogo deve passar automaticamente para o relatorio desse novo mes.
- Presencas manuais e ajustes financeiros ficam ligados ao `game.id`; mudar a data nao deve perder esses overrides.
- Para ajustes, admin pode adicionar uma divida a um jogador alem de registar pagamentos.
- Dividas aumentam o saldo a pagar do jogador, mas nao contam como caixa recebida.
- Por compatibilidade com Supabase, dividas sao guardadas como movimentos positivos marcados internamente com `[DIVIDA]`; os calculos tratam esses movimentos como ajuste negativo.

## Cartas e premios

- Clarificacao de conceito (2026-11-07): cartas e equipamentos metalicos sao apenas uma familia estetica entre varias; glow e opcional e varia independentemente do material. Preferencia por gerar os recursos localmente com ComfyUI no desktop Windows / RTX 5080. Ver [[12 - Cartas evolutivas e equipamento RPG]]; os bonus RPG continuam por decidir.
- Producao de imagens da gamificacao (2026-11-07): todos os recursos novos de cartas e itens sao gerados/editados localmente no ComfyUI do desktop RTX 5080, a partir do Maestro (`python3 /home/joao/maestro/infra/bin/footer-comfy start`). A IA cria assets reutilizaveis, nunca a carta final a cada uso; a app compoe camadas e desenha textos e numeros.
- Raridade, nivel de evolucao, familia estetica e glow sao dimensoes separadas. A progressao virtual (itens, niveis, eventuais bonus) nunca altera a avaliacao desportiva real nem as estatisticas dos jogos.
- A pagina de jogador deve comecar pela carta.
- Uma conta ligada a um jogador deve ter o separador `Meu perfil`, que abre diretamente a pagina do proprio jogador; o separador fica oculto sem perfil ligado.
- Templates novos vivem em `assets/new cards template`.
- Cartas podem variar por contexto: base, forma, vitorias, MVP, premios e outros.
- Montra de premios deve mostrar progresso desbloqueadas x/y.
- Carta `Primeira vitoria` e desbloqueada apenas quando o jogador ganha pela primeira vez um jogo registado e fica na montra permanente.
- Carta `Primeira vitoria` nao deve ser usada como carta ativa so por o jogador estar numa sequencia atual de 1 vitoria.
- Cartas `4 em 5` e `5 em 5` contam os ultimos jogos em que o jogador participou; ausencias entre esses jogos nao invalidam a carta.
- Cartas de `vitorias seguidas` exigem jogos consecutivos da equipa sem ausencia do jogador pelo meio.

## Stats / Hall of Fame

- Deve existir separador `Stats` para historico agregado de jogadores.
- Stats iniciais: mais vitorias, melhor win rate, mais presencas, mais MVPs, historico de MVPs, maior sequencia de vitorias, maior caloteiro atual e melhor dupla.
- Melhor dupla exige pelo menos 2 jogos juntos.
- Stats incluem um ranking top-5 `Melhores triplas`.
- Uma tripla so e elegivel depois de os mesmos tres jogadores completarem pelo menos 3 jogos finalizados juntos na mesma equipa.
- A pontuacao competitiva de duplas e triplas e `12 x vitorias + 2 x margem total nas vitorias + jogos juntos + vitorias/jogos juntos`.
- Em empate de pontuacao, a ordenacao segue, por ordem: mais vitorias, maior margem total nas vitorias, mais jogos juntos, nomes de apresentacao em portugues e IDs canonicos dos jogadores.
- `Melhor media de golos marcados` e `Menor media de golos sofridos` sao rankings de jogadores.
- Um jogador precisa de pelo menos 5 participacoes finalizadas com resultado valido para entrar nesses rankings.
- Em cada participacao, os golos marcados e sofridos sao sempre calculados da perspectiva da equipa desse jogador.
- A apresentacao usa duas casas decimais, mas a ordenacao usa a precisao completa.
- Jogos com resultados em falta, vazios, nao numericos ou nao finitos nao contam para estes rankings nem para os totais de resultados dos jogadores.
- Melhor win rate deve preferir jogadores com minimo de 5 presencas; se nao houver historico suficiente, pode mostrar os melhores disponiveis.
- Nao incluir ranking `anti-amuleto`.

## Campeoes de estacao

- Datas oficiais:
  - Primavera: 20 marco ate antes de 21 junho.
  - Verao: 21 junho ate antes de 22 setembro.
  - Outono: 22 setembro ate antes de 21 dezembro.
  - Inverno: 21 dezembro ate antes de 20 marco.
- Uma estacao so pode atribuir campeao depois do seu fim real.
- Apenas um jogador ganha por estacao.
- O desempate fica por vitorias, win rate, jogos jogados e nome.
- A carta sazonal ativa aparece apenas no primeiro jogo do campeao depois do fim da estacao.
- A carta sazonal nao deve ficar ativa indefinidamente no perfil/listas.
- Cartas de campeao de estacao nao entram na montra permanente de premios.
- No historico individual, o resultado deve ser mostrado da perspectiva da equipa do jogador.
- Na lista de jogadores, `ULT. 5` deve representar jogos em que o jogador participou.
- Os pontos `ULT. 5` devem aparecer do mais antigo para o mais recente, deixando o jogo mais recente a direita.
- Historico de jogos deve mostrar o nome do jogo/convocatoria quando existir associacao ao evento.
- O detalhe de jogo historico nao deve ter botao `Voltar` no topo.
- Probabilidades do radar ficam inline junto ao nome de cada equipa no historico, mas continuam separadas no jogo atual.

## MVP do mes

- MVP do mes so pode ser atribuido apos o mes estar fechado e todos os jogos registados desse mes estarem finalizados.
- Desempates:
  - mais MVPs oficiais no mes;
  - mais vitorias nos jogos em que participou nesse mes;
  - melhor win rate nesse mes.
- Se continuar empatado apos os tres criterios, a carta pode ser atribuida aos jogadores empatados.
- A carta de MVP do mes e temporaria de campo e aparece apenas no primeiro jogo elegivel do mes seguinte em que o jogador participe.
- MVP do mes entra na montra permanente de premios quando conquistado.

## Testes preferidos

## Fecho do jogo e respostas retroativas

- O jogo de transicao e sempre o jogo finalizado com a data de jogo mais recente; `updated_at` e apenas criterio secundario e nao pode fazer um jogo antigo passar a frente.
- Um participante sem voto MVP nem respostas faz o fecho completo: voto MVP e as duas perguntas.
- Um participante que ja tenha votado no MVP, mas ainda nao tenha respondido as duas perguntas, ve apenas essas perguntas.
- Neste segundo caso, o voto MVP existente e preservado e nao pode ser alterado pelo pedido de respostas.
- Cada jogador continua a poder submeter apenas uma resposta de intensidade e energia por jogo.

O browser integrado/Codex browser pode falhar com sandbox no Windows. Preferir testes por terminal quando possivel:

- `node --check app.js`
- `npm.cmd run build:web`
- `node --check www\app.js`
- smoke test com `Invoke-WebRequest http://127.0.0.1:5173/`

## Identidade visual

- Tema oficial desde 2026-10-10: "Holofote" (escuro, estadio a noite, azul da chama do logo como cor de destaque). Escolhido entre seis propostas.
- Novas cores devem usar os tokens de `:root` em `styles.css`; azul para accao/seleccao, verde so para estados positivos, laranja/vermelho para alertas e equipa B.
- Campo e cartas FIFA mantem as cores proprias.

## Navegacao

- Desde 2026-10-15: quatro separadores para todos (Jogo, Historico, Galeria, Stats) e Admin so para admins. Novas vistas devem entrar num destes grupos (`VIEW_GROUPS`) em vez de criar mais separadores.
- Desde 2026-10-22: separador Jogador (o perfil do proprio) no inicio da barra, so com conta ligada a jogador; e a pagina inicial. Conta continua no menu do avatar.
- Desde 2026-10-23: o separador Jogo passa a Jogos, com mini-separadores "O meu grupo" (convocatorias; para admins tambem Fazer equipas) e "Jogos publicos" (jogos abertos de outros grupos). Fazer equipas desaparece para quem nao e admin; as equipas confirmadas aparecem no cartao da convocatoria para todos.
- Momentos nos videos (desde 2026-10-29): so quem marcou o momento ou um admin o pode editar ou apagar. Editar muda texto, tempo e pedaco; o jogo, o video e o autor ficam.
- Frequencia cardiaca do relogio (2026-11-02): dados de saude, so o proprio jogador ve (nem os admins); cada um carrega o seu treino no historico do jogo; guarda-se so a serie de batimentos, nunca o GPS nem o ficheiro. Ver os colegas so com o OK de cada um (ainda por fazer).
- All Highlights (momentos seguidos): passam todos os momentos do jogo por ordem do video, cada um uma vez; no fim o video pausa. barra no canto do video com ◀ (anterior), n/N, ▶ (seguinte) e ✕ (sair); sair acaba a sequencia e o video continua dali; tocar noutro momento ou saltar no video tambem a acaba.
- Gostos nos momentos (2026-12-03): cada jogador com conta da um gosto (♥) por momento e pode tira-lo; todos veem a contagem. Serve para escolher os melhores momentos da epoca (jantar de fim de epoca). Botao na lista de momentos, na Galeria > Highlights, por cima do video quando o momento passa ou esta a repetir, e no leitor de casa.
- Tocar num momento: o pedaco repete-se ate o jogador carregar em "Continuar o jogo" (o video segue a partir dali, nunca volta ao inicio) ou saltar para outro ponto do video.
- Notificacoes no simbolo do Footer: bolinha vermelha com o numero de novidades do grupo por ver (convocatoria lancada, video adicionado, momento marcado por outro jogador, MVP eleito); bolinha verde fluorescente quando ha versao nova da app. Abrir o painel poe ambas a zero. O "visto" e por dispositivo (localStorage).

## Versoes da app

- Formato MAJOR.MINOR.PATCH em `notifications.js` (`CHANGELOG`, a entrada do topo e a versao atual). MAJOR: mudanca grande na forma de usar; MINOR: novidade visivel; PATCH: correcoes.
- 1.0.0 (2026-10-22) e a primeira versao com changelog. Cada push com mudancas para os jogadores acrescenta uma entrada no topo, escrita para o utilizador.

## Perfil e estatisticas do jogador

- O perfil e o sitio principal das estatisticas pessoais; "O meu mes" e so o periodo deste mes dentro do perfil.
- Linguagem prudente: factos observados ("percorreste mais 1,1 km") e nunca juizos de forma fisica ou qualidade de jogo a partir do tracking.
- Cada metrica mostra a cobertura (jogos analisados vs disputados) e o estado de qualidade do tracker. Sem dados aparece como "sem dados".
- Comparar primeiro o jogador consigo proprio; comparacao com o grupo so como opcao e com quem tem dados comparaveis.

- Desde 2026-10-28: Jogos tem subtabs "Os meus jogos", "Jogos publicos" e "Nova convocatoria" (so admin cria convocatorias). "Fazer equipas" (view `today`) e uma vista propria, aberta a partir do cartao, com botao de voltar.
- Cartao da convocatoria compacto: titulo, data/local, contadores e resposta visiveis; "Quem vai e quem nao vai" e "Gerir convocatoria" (data, adicionar jogadores/convidados, procurar jogadores, cancelar) ficam recolhidos. Estado aberto guardado em `openEventDetails`.
- O admin faz equipas sempre a partir da convocatoria: o passo 1 (selecao manual) fica escondido para o admin; o campo vem primeiro e "Ajustar equipas e adicionar jogadores" fica recolhido por baixo.
- Desde 2026-10-28 (2): "Quem vai / Talvez / Nao vou" fica sempre visivel no cartao (admin e jogadores); so "Gerir convocatoria" e recolhido. Na vista de equipas, "Ajustar equipas e adicionar jogadores" fica no topo (aberto), acima do campo/radar, com Equipa A e B lado a lado.
- Desde 2026-10-28 (3): na vista de equipas, ordem: Auto/Baralhar, Confirmar equipas, WhatsApp, Terminar jogo/resultado, Ajustar equipas (A e B lado a lado, cruz vermelha para remover, "Passar para A/B"), campo/radar e, por fim, a data do jogo (`#step-date`, so em proposta).

## Hall of Fame (2026-10-28)

- Desenho estilo iOS: seletor segmentado Este mes / Epoca / Sempre (por defeito Sempre), carrossel de 4 destaques (vitorias, MVPs, sequencia, presencas), listas agrupadas com top 3 e "Ver todos", icones SVG de linha (sem emojis). Seccoes: Resultados, Presenca e premios, Combinacoes.
- O periodo filtra tudo (presencas, V/E/D, MVPs, sequencia, golos, duplas/triplas, historico de MVPs). A elegibilidade das medias de golos (5 jogos, sem ausencia recente) mantem-se, por isso num mes curto as listas de golos podem aparecer vazias.
- Removido o ranking "Maior caloteiro" (e as funcoes que so ele usava). As dividas continuam so em Pagamentos (admin).
- Fase 2 (por fazer): seccao "Em campo (video)" com etiqueta Beta, so jogadores elegiveis (>= 10 min validos e nao guarda-redes), por defeito "Este mes". Categorias: Motor (m/min, medido), Maratonista (distancia, medido), Relampago (vel. max., preliminar, com "Ver o momento"), Sprinter (sprints/jogo, indicativo), Passador e Ligacao (passes detetados, sem auditoria). Fora: forma fisica, calorias, "quem cansa mais", ataques (estimativa), posicao.

## Revisao do mes e video no Hall of Fame (2026-10-28)

- A Revisao do mes abre quando o mes acabou e todos os jogos desse mes tem resultado e MVP fechado (MVP fechado = ja ha MVP oficial ou passou o prazo de votacao). A analise de video so aparece se existir; sem ela a revisao abre na mesma, com um cartao "Sem jogos analisados".
- Acesso: cartao "Revisao do mes" no proprio perfil (mais recente + "Outros meses"), aviso unico para o mes anterior (gate `monthly-auto-gate`) e entrada nas novidades (sino, `kind: review`).
- Carrossel em ecra cheio (`#month-review`): capa, presencas, MVP, distancia, ritmo, velocidade max. (com "Ver o momento"), sprints, passes, cartas, esforco (kcal e forma sentida, so o proprio ve) e fecho. So aparecem cartoes com dados; compara com o mes anterior em factos ("+1,2 km face a setembro"), sem juizos.
- Hall of Fame, seccao "Em campo (Beta)": Motor, Maratonista, Relampago, Sprinter, Passador e Ligacao (passes entre dois). Entram jogadores com >= 10 min observados e fora da baliza; cada lista mostra a etiqueta de qualidade do tracker. No periodo "Este mes" os resultados sao parciais (etiqueta Parcial); as medias de golos passam a exigir 1 jogo em vez de 5 so nesse periodo.
- Hall of Fame (2026-10-28, 2): cada seccao (Resultados, Presenca e premios, Combinacoes, Em campo) e um carrossel `.hof-rail` de cartoes com cor propria (`HOF_TONES` por icone), 5 linhas por cartao, pontos de pagina por baixo (`bindHofRail`). Foi removido o "Ver todos".

## Onboarding de um grupo novo (2026-10-28)

- Fluxo: representante cria conta -> "A minha conta > Criar um grupo novo" (pedido com nome, campo, dia/hora) -> o dono da app aprova em Admin > Pedidos -> painel "Primeiros passos" (jogadores com nota 1-100, link de convite para o WhatsApp, primeira convocatoria em "Nova convocatoria") -> jogadores entram pelo link `?convite=CODIGO`, criam conta, escolhem o perfil e o admin aprova em Pedidos.
- Cartao de entrada para jogadores (PNG 1080x1790 com QR para a app) gerado com `qrcode` + `@resvg/resvg-js` + fonte Inter (`fonts-inter`), a partir de um SVG; o QR generico abre a app, o convite e por grupo.

- 2026-10-28: repositorio mantem-se publico (o site publicado expoe sempre o JS). Adicionado `LICENSE` "todos os direitos reservados" e `"license": "UNLICENSED"` no `package.json`. A protecao real esta no Supabase (dados + RLS), nao no codigo. Alternativa se um dia fizer falta: repo privado + Cloudflare Pages (Direct Upload ou Git) ou GitHub Pro (~4 USD/mes) para manter o Pages.

## Seguranca da base de dados (auditoria 2026-10-28)

- As 26 tabelas de `public` tem RLS; as funcoes RPC verificam sessao e permissao e tem `search_path` fixo.
- Um jogador so pode alterar a propria foto em `players` (gatilho `players_guard_self_update`); admins do grupo continuam a poder tudo. Antes, um jogador podia mudar a propria nota e o `group_id` pela API.
- O papel `anon` deixou de ter permissoes de escrita nas tabelas; `TRUNCATE`, `TRIGGER` e `REFERENCES` sairam de `anon` e `authenticated`.
- Decisao do utilizador: manter a password minima em 6 caracteres.
- Desde 2026-11-10: confirmacao de email e recuperacao de password por codigo escrito na app (o link do email continua a funcionar). "Sair" fecha a sessao so no aparelho; a sessao fica ativa ate sair. Entrar com Google e opcional e so aparece quando ligado em `app-config.js`.
- Riscos conhecidos e aceites por agora: `email_for_login` revela o email de quem souber o username; um admin de grupo pode editar email/username/nome dos membros do seu grupo; protecao contra passwords vazadas desligada.

## Grupos e perfis sem aprovacao (2026-10-28)

- Criar grupo e automatico (`create_group`): quem cria fica dono; maximo 2 grupos como dono por conta. Fica um registo "approved" em `group_requests`. O antigo `request_group`/aprovacao do dono da app deixa de ser usado pela app (pedidos pendentes antigos continuam a aparecer em Admin > Pedidos).
- Criar o proprio perfil novo ("Nao estas na lista?") liga logo a conta, com nota provisoria. Escolher um perfil existente continua a precisar do admin do grupo (evita alguem ficar com o historico de outro).
- Ainda nao ha forma, na app, de o dono da app apagar ou suspender grupos; so pelo painel do Supabase.

## Avisos de admin e apagar grupos (2026-10-28)

- Numero vermelho em Admin e em Admin > Pedidos: perfis por aprovar (admins) + pedidos de grupos novos pendentes (dono da app). Pagamentos nao tem numero.
- Apagar grupo: o dono do grupo (no Clube, escrevendo o nome para confirmar) ou o dono da app (Admin > Pedidos > Todos os grupos). O grupo desaparece logo para todos (as funcoes `is_group_member`/`is_group_admin` ignoram grupos apagados), os convites sao anulados e fica 30 dias em quarentena. Recuperar: dono do grupo em "A minha conta > Grupos apagados" ou dono da app em "Todos os grupos". Ao fim de 30 dias, `private.purge_deleted_groups()` (pg_cron diario as 03:17 UTC) apaga tudo de vez.
- O grupo original (legacy, Futeboleiros) esta protegido e nao pode ser apagado.
- Numeros vermelhos em Jogos: "Os meus jogos" conta pedidos para jogar nos jogos do grupo (admins); "Jogos publicos" conta convites e jogos novos de outros grupos. Com pedidos pendentes, "Gerir convocatoria" abre sozinho e os pedidos aparecem logo com Aceitar/Recusar.
- 2026-11-01: os videos dos jogos passam a ser servidos de casa (NAS: VM com NGINX + Tailscale Funnel, sem portas no router). Jogos antigos ficam no YouTube. Testes do leitor so para o admin da plataforma. Ver [[11 - Leitor de video proprio]].

## Organizacao da app e onboarding (decidido 2026-11-05)

- Barra de baixo: Eu · Jogos · Arquivo · Clube e, a direita, uma lupa (Procurar). Substitui os 6 separadores atuais (Jogador, Jogos, Historico, Galeria, Clube, Admin); cumpre a regra de 15/10 (nao acrescentar separadores).
  - Eu: sempre visivel (sem ficha mostra "Cria o teu jogador"); carta, proximo jogo com Vou, uma fila de jogos abertos (tambem para quem ja tem grupo), quando posso jogar, stats e cartas. Ecra feito de carrosseis.
  - Jogos: A minha equipa, Abertos (jogos publicos), Convites; admin tem o + (nova convocatoria) e os botoes dentro de cada jogo.
  - Arquivo: jogos do grupo, videos e highlights (Galeria), Hall of Fame.
  - Clube: o meu clube, plantel, os meus clubes, Gerir clube (admin: pagamentos, pedidos, convites), Criar clube; Gerir Footer so para o dono da app.
  - Lupa: procurar jogadores e clubes; mais tarde jogos perto.
- Admin deixa de ser separador: passa para Clube > Gerir clube e para dentro de cada jogo; bolinha no avatar quando ha pedidos.
- Estilo: mantem-se o Holofote, com cartoes e carrosseis.
- Quem escolhe uma ficha que ja existe pode responder "Vou" logo, com selo "por confirmar"; o admin aprova depois.
- Caracteristicas (posicao, forma, faixa etaria) sao perguntadas ao criar o jogador, em 3 toques; deixam de estar so na Conta.
- Dono da app: nao aprova clubes novos (ja e assim desde 28/10); pode apagar clubes (ja existe) e passa a poder eliminar jogadores e contas (por fazer).
- Desenho de referencia: pagina privada "Planta da App Footer" (ver [[05 - Backlog e proximos passos]]).

## Clubes sem notas e micro-interaccoes (decidido 2026-11-05)

- Fora dos Futeboleiros (slug legacy) ninguem ve nota (OVR) nem numeros individuais, por agora; `groups.settings.ratings = true` voltaria a liga-las num clube. No lugar da nota, a carta mostra o emblema do clube. Todos comecam iguais (60, `NO_RATING_BASE`) e as equipas equilibram-se pela forma (resultados). O admin nao da notas ao colar a lista nem aos convidados. Os Futeboleiros ficam como estavam. Forma justa e pouco trabalhosa de incluir notas: a pensar mais tarde.
- As cartas (premios) contam so dentro de cada clube. Cada jogador pode criar o seu jogador e pôr a foto que quiser (botao no proprio perfil).
- Micro-interaccoes: botao -> roda -> visto (gravar), salto no Vou, bola a voar para Jogos (pedir para jogar, Vou), linhas em cascata ao entrar num ecra (70 ms, ate 12), simbolo das novidades a balancar, carta a virar ao criar o jogador e nas cartas novas, deslizar para aprovar/rejeitar nos Pedidos e pedidos para jogar. So transform/opacidade; com "reduzir movimento" nada mexe.

## Faltas e fiabilidade (decidido 2026-11-05)

- Falta = disse Vou e nao apareceu. So o admin marca e so admins veem (tabela `event_no_shows`, RLS so admin do grupo). Nunca publico.
- Ao tirar das equipas alguem com Vou (Fazer equipas ou editar jogo do historico), a app pergunta "Faltou?". Na pagina de um jogo fechado ha a lista "Disseram Vou e nao jogaram" para marcar ou desfazer (serve para jogos antigos, como o de 3/11).
- Perfil (so admins): "Disse Vou e apareceu: X de N" contando convocatorias com resposta Vou e jogo fechado a mesma hora.
- A falta nao mexe nos pagamentos (esses continuam a seguir as equipas e os ajustes manuais).

## Respostas pos-jogo sem interesse (decidido 2026-11-05)

- Regra em `postgame-feedback.js` (`assessGameFeedback`), so para calculos (nada muda na base de dados nem e mostrado ao jogador):
  - "longe dos colegas": intensidade a 4+ pontos da mediana das outras respostas do jogo (precisa de 4+ outras) -> a intensidade nao conta;
  - "contra a corrida do video": ritmo medio do jogo (m/min, analise publicada) >= ao habitual (mediana dos jogos) e intensidade 1-2, ou ritmo <= 92% do habitual e intensidade 9-10;
  - "tudo no minimo": 1 e 1. Junto com outro sinal, a resposta inteira (intensidade e forma) nao conta.
- A forma sentida e pessoal: um valor baixo sozinho nunca e descartado.
- Nao conta na media do jogo (painel do admin), na media pessoal do periodo/revisao do mes nem nas calorias (usa-se a mediana das intensidades validas do jogo).
- Nos jogos de outubro e novembro a regra apanha 1 a 2 respostas por jogo; o caso que a motivou (1 e 1 num jogo com corrida acima do habitual) fica de fora por inteiro.
- Ideia por fazer: assinalar quem responde sempre igual em todos os jogos.
- 2026-11-05 (2): as respostas pos-jogo passam a ser anonimas para todos, incluindo admins. Cada conta so le as proprias (RLS); medias e regra vem de `group_feedback_answers` (sem quem respondeu). O admin ve so medias, numero de respostas e quantas nao contam (com os motivos agregados). Novo sinal "sempre a mesma resposta": mesma resposta nos ultimos 4 jogos seguidos -> a intensidade nao conta (a forma sim).


## Papeis visiveis (2026-11-05)
- Laranja = admin do grupo; roxo = dono da app. Etiquetas, barras laterais e o cartao da conta usam a cor do papel; so quem tem o papel as ve.
- O dono da app tem um Painel do dono proprio no menu da conta (clubes, pedidos, todos os jogadores de todos os clubes), em vez de paineis soltos dentro de Clube.

## Tema Caderneta (decidido 2026-11-06)

- O tema oficial passa a ser "Caderneta" (substitui o Holofote): papel claro com pontinhos, paineis e cartoes como cromos (contorno a tinta de 2 px e sombra solida), vermelho de destaque, amarelo de autocolante para o que esta seleccionado, letra Lilita One nos titulos e Nunito no texto.
- Esta num ficheiro a parte, `theme-caderneta.css`, carregado depois de `styles.css`; tirar o `<link>` do index.html volta ao Holofote. Campo, cartas, leitor de video, galeria e revisao do mes em ecra cheio mantem as cores proprias.

- Seletor de aspeto (2026-11-12): em Conta > "Aspeto da app" cada utilizador escolhe Caderneta (por defeito) ou Holofote. Fica na conta (`user_metadata.theme` do Supabase Auth, sem migracao SQL) e em `localStorage` (`footer-theme`) para nao piscar ao abrir. Implementa-se ligando/desligando o `<link id="theme-caderneta-link">`.
- Aspeto no topo (2026-11-26): a escolha saiu de Conta e passou para um botao com um sol ao lado da conta, no topo; abre um pequeno menu com Caderneta e Holofote. Mesma gravacao (conta + aparelho).
- O seletor inclui Caderneta, Holofote, Natal, Relvado, Arcade, Materia, Azul e branco, Encarnado e Verde e branco (Materia: homenagem aos menus de RPG dos anos 90: janelas azuis com moldura prateada, mão-cursor, barras tipo HP/MP e brilho mako; 11/12/2026). Caderneta e o tema por defeito. Natal pode ser escolhido em qualquer altura do ano.
- Temas de camisola (12/12/2026). Manter o cabeçalho compacto e distribuir as cores, listas e golas pelos componentes da app. O tema não mostra o nome nem o emblema oficial do clube, incluindo no seletor. Os dados e o símbolo do grupo do jogador continuam visíveis.

## Dono da app: eliminar jogadores e contas (2026-11-06)

- So o dono da app (private.platform_admins), no Painel do dono, com confirmacao que diz o que vai acontecer.
- Jogador que ja jogou nao e apagado: fica anonimo ("Jogador removido", sem foto, sem conta, sem pedidos de associacao nem metricas privadas), para nao estragar resultados, estatisticas dos outros e pagamentos. Jogador sem jogos e apagado (com os pagamentos que tiver).
- Conta eliminada e apagada de vez (perfil, grupos, caracteristicas, disponibilidade, momentos marcados); as fichas de jogador ficam no clube, sem conta. Nao se eliminam: a propria conta, outros donos da app e donos de clubes (apagar ou passar o clube primeiro).

## Golos: marcador e assistencia (decidido 2026-11-11)

- Uma linha por golo de cada equipa, conforme o resultado gravado. Marcador = jogador dessa equipa (titular ou banco) ou AG (autogolo, sem nome). Assistencia opcional.
- O admin do clube liga ou desliga o registo. Desligado: so os admins veem e registam. Ligado: todos os membros veem a tabela.
- Ligado, qualquer membro regista um golo ainda vazio (escolhe e carrega em Registar). Golo ja registado so o admin muda.
- Quem discordar carrega em "Possivel erro?" e sugere outro marcador/assistencia (com nota opcional). So o proprio e os admins veem a sugestao; o admin aceita (o golo muda) ou recusa. O proprio pode retirar enquanto esta pendente.
- Cada golo pode guardar o momento do video (tempo da analise, como os ▶). Quando o placard registar golos sozinho, ele preenche os tempos e as pessoas so escolhem os nomes.

## Anti-fraude das recompensas (decidido 2026-11-11)

- XP e itens so nascem de jogos verificados e e o servidor que os atribui (`reward_ledger`). Os jogos continuam livres para historico e estatisticas.
- Jogo verificado: pelo menos 7 contas distintas nas equipas (2 em cada equipa, 4 do proprio clube), resultado registado ate 48 h depois da hora do jogo e pelo menos 7 dessas contas fizeram o fecho do jogo ou votaram MVP nessas 48 h. Sem outro jogo verificado do mesmo clube 2 h antes ou depois.
- Depois das 48 h sem isso: jogo de arquivo, sem recompensa.
- Video e relogio nao contam como prova de presenca.
- Os jogos que ja existiam ficam de arquivo: toda a gente comeca do 0.
- Por conta: email confirmado; no maximo 1 jogo recompensado por dia e 4 por semana; itens Raro+ so com a conta com 14 dias.
- Clube em estagio (menos de 7 contas do clube em jogos verificados ou menos de 5 jogos verificados): XP normal, itens Epico/Lendario/Mitico ficam guardados ate acabar.
- Admin que jogou e muda equipas/resultado/data de um jogo verificado depois das 48 h: o jogo fica sinalizado e as recompensas em espera ate outro admin (que nao jogou) ou o dono da app aprovar.
- Os numeros vivem em `reward_settings`. Proposta completa: Claude Doc "Anti-fraude: jogos ficticios e recompensas".

## Liga Fantasia (decidido 2026-11-11)

- Proposta: https://claude.ai/artifact/16mEPVpumgdvy99RtikELE (motor calibrado em Python antes).
- Para ja uma so liga de teste: 8 equipas de 5 contra 5 (plantel de 7), duas voltas, uma jornada por semana (segunda 21:00 de Lisboa). Os jogadores entram numa equipa ao acaso, no lugar de um jogador de IA; nao ficam juntos por clube.
- Atributos de fantasia iguais para todos a partida: 40 em tudo, 20 pontos para distribuir, +1 por nivel de conta (XP concedido). Nunca calculados a partir do desempenho real.
- Itens dao bonus so dentro da liga; ligados apenas quando houver itens e a regra de jogos verificados (anti-fraude). Na liga de teste estao desligados.
- Forma: presenca num jogo nos 7 dias antes da jornada da +2 a todos os atributos.
- A liga nao da XP de conta e nao escreve em jogos, estatisticas ou recompensas reais (nota 12).
- Mais tarde: ligas por calibre, subidas e descidas e janelas de transferencia (propostas pelo sistema, o jogador aceita ou recusa).

## Fontes de metricas e acesso (decidido 2026-11-11)

- Jogos e resultados sao gratuitos para todos os clientes. Golos e assistencias tambem sao gratuitos, quando registados. Dispositivos pessoais sao gratuitos para quem os usar. Video e tracking destinam-se ao Premium e aos Futeboleiros com gravacao adequada.
- A folha de avaliacao do utilizador seleciona 186 metricas e exclui 76. Fonte, comentarios, inventario e propostas organizados em [[13 - Metricas, recompensas e producao]].
- O utilizador quer premiar quem responde as convocatorias, incluindo Talvez e Nao vou.
- O relatorio coletivo de video fica reservado ao admin do clube, conforme o comentario em G3-088.
- O desenho tem de suportar fontes opcionais nunca usadas, iniciadas mais tarde, interrompidas e retomadas, por clube e jogador.
- As associacoes de itens, os patamares de raridade e as regras de progressao na nota 13 sao propostas para revisao. O modelo de XP e os eventuais bonus virtuais continuam por decidir.

## Registo e entrada no plantel · 2026-12-12

- Qualquer pessoa pode recomendar a app pelo menu do avatar, em «Partilhar a Footer». O link de registo não inclui o clube e substitui convites anteriores pendentes nesse dispositivo.
- Nome de jogo, email e palavra-passe criam a conta e o jogador pessoal. O nome de utilizador é automático e continua editável na conta. Não pedir características para começar.
- A identidade pessoal acompanha a conta. A ficha com resultados, cartas e presenças pertence a cada clube. O dono pode desmarcar «Também vou jogar» para ficar apenas na gestão.
- O convite do clube é reservado à partilha pelos administradores. O botão «Convidar amigos» aparece em Clube e nos primeiros passos. Colar nomes é opcional. Se houver fichas livres, o utilizador escolhe entre adicionar o jogador e pedir uma ficha antiga. Nunca atribuir o histórico apenas pelo nome. A confirmação pelo administrador mantém-se.

## Jogadores por jogo · 2026-12-12

- Cada convocatória define o máximo de jogadores, de 10 (5 contra 5) a 30 (15 contra 15; era 22 até a 1.33.0). A nova convocatória repete o máximo da anterior. Em «Gerir convocatória» pode mudar-se, mas nunca abaixo de quem já disse Vou.
- Com número ímpar as equipas ficam desiguais (9 contra 8). Para outra divisão (9 contra 7), o admin muda jogadores de equipa à mão.
- Com mais de 6 por equipa o campo usa linhas (7 = 2-3-2, 8 = 3-3-2, 9 = 3-3-3, 10 = 3-4-3, 11 = 4-4-3, de 12 a 15 três linhas de 4 ou 5) e as cartas encolhem. No histórico, equipas com mais de 6 mostram só as fotos, 4 por linha. A imagem para o WhatsApp diz «JOGO 9V8».

## Jogos regulares por clube · 2026-12-12

- Cada clube escolhe em Clube > Editar como marca os jogos: «Quando quiserem» (sem dias fixos), «Dias fixos» (um ou mais dias, cada um com a sua hora; o admin lança a convocatória, que vem com o próximo dia livre) ou «Automático» (os mesmos dias, e a convocatória abre sozinha 1 a 7 dias antes).
- Pedido para o grupo INATEL de Chaves, que joga duas vezes por semana.
- A convocatória automática abre uma vez por dia/hora. Se o admin a apagar ou cancelar, não volta a aparecer. Se já houver uma convocatória até 90 minutos dessa hora, não se cria outra.
- A convocatória automática copia o local habitual e as vagas da última convocatória do clube; o título segue a numeração «Jogo N».
