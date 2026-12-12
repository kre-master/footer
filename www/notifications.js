(function exposeNotifications(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FooterNotifications = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createNotificationsApi() {
  // Versao da app: MAJOR.MINOR.PATCH.
  // MAJOR: mudanca grande na forma de usar a app. MINOR: novidade visivel para os jogadores. PATCH: correcoes e afinacoes.
  // Cada push com mudancas para os jogadores acrescenta uma entrada no topo, em linguagem simples.
  const CHANGELOG = [
    {
      version: "1.33.0",
      date: "2026-12-12",
      title: "Jogos até 15 contra 15",
      items: [
        "Cada convocatória pode ter até 30 jogadores, ou seja 15 contra 15.",
        "No histórico, os jogos com mais de 6 por equipa mostram só as fotos, para o cartão não crescer.",
      ],
    },
    {
      version: "1.32.0",
      date: "2026-12-12",
      title: "Mais do que um jogo por semana",
      items: [
        "Em Clube, o admin escolhe como marcam os jogos: quando quiserem, em dias fixos ou automático.",
        "Os dias fixos podem ser vários, cada um com a sua hora (por exemplo, terças e quintas).",
        "No modo automático a convocatória abre sozinha alguns dias antes de cada jogo.",
      ],
    },
    {
      version: "1.31.0",
      date: "2026-12-12",
      title: "Jogos até 11 contra 11",
      items: [
        "Ao lançar a convocatória, escolhe quantos jogadores vão a jogo, de 10 a 22.",
        "Com número ímpar as equipas ficam desiguais, por exemplo 9 contra 8.",
        "Com mais de 6 por equipa, as cartas ficam mais pequenas para caberem todas no campo.",
      ],
    },
    {
      version: "1.30.0",
      date: "2026-12-12",
      title: "Um jogador, vários clubes",
      items: [
        "Cria o teu jogador ao registar a conta, mesmo antes de entrares num clube.",
        "No menu da conta, toca em Partilhar a Footer para recomendar a app a outro grupo.",
        "Ao criar o clube, escolhe se também vais jogar. Em Clube, usa Convidar amigos para partilhar o convite.",
      ],
    },
    {
      version: "1.29.0",
      date: "2026-12-12",
      title: "Três temas inspirados nas camisolas",
      items: [
        "Toca no sol ao lado da tua conta e escolhe Azul e branco, Encarnado ou Verde e branco.",
        "Os padrões das camisolas aparecem nos botões, nos cartões dos jogos e na navegação.",
      ],
    },
    {
      version: "1.27.0",
      date: "2026-11-06",
      title: "Dono da app: eliminar jogadores e contas",
      items: [
        "No Painel do dono há um botão Eliminar em cada jogador e uma lista nova com todas as contas.",
        "Um jogador que já jogou fica como \"Jogador removido\" (sem foto nem conta) para não estragar resultados e pagamentos; sem jogos, é apagado.",
        "Uma conta eliminada é apagada de vez; as fichas de jogador ficam no clube. Contas donas de um clube ou da app não se eliminam aqui.",
        "Os botões só de admin dentro das convocatórias e das equipas aparecem a laranja.",
      ],
    },
    {
      version: "1.26.1",
      date: "2026-11-06",
      title: "Painel do dono e cores dos papéis",
      items: [
        "O dono da app tem um Painel do dono no menu da conta: pedidos de grupos novos, todos os clubes e todos os jogadores de todos os clubes, com pesquisa.",
        "Os títulos e botões de admin aparecem a laranja e os do dono da app a roxo, só para quem tem esse papel.",
      ],
    },
    {
      version: "1.26.0",
      date: "2026-11-06",
      title: "Novo visual: Caderneta",
      items: [
        "A app passa a ter o estilo Caderneta: fundo claro, cartões como cromos com contorno e sombra, vermelho nos botões principais e amarelo no que está escolhido.",
        "Lê-se melhor ao sol, à porta do campo. O campo, as cartas e os vídeos mantêm as cores de sempre.",
      ],
    },
    {
      version: "1.25.1",
      date: "2026-11-05",
      title: "Batimentos em direto no vídeo",
      items: [
        "Em cima do vídeo, a pilula dos batimentos mostra agora a tua curva real dos últimos 30 segundos, com a cor da zona e a cauda a esbater-se.",
        "Podes carregar o treino do relógio logo depois do jogo, mesmo sem vídeo. Quando houver vídeo, liga-se pela hora do jogo.",
      ],
    },
    {
      version: "1.25.0",
      date: "2026-11-05",
      title: "Respostas pós-jogo anónimas",
      items: [
        "Ninguém, nem o admin, vê o que cada jogador respondeu no questionário pós-jogo. O admin vê só as médias do jogo e quantas respostas não contaram.",
        "Quem dá exactamente a mesma resposta em 4 jogos seguidos deixa de contar para a intensidade do jogo.",
      ],
    },
    {
      version: "1.24.0",
      date: "2026-11-05",
      title: "Respostas pós-jogo mais justas",
      items: [
        "Respostas ao questionário pós-jogo dadas sem interesse deixam de contar para a média do jogo: intensidade muito longe da dos colegas, ao contrário do que o vídeo mostra da corrida, ou 1 e 1 em tudo.",
        "Nas calorias, quando a tua intensidade não conta, usa-se a dos colegas.",
        "O admin vê no jogo quais respostas não contaram e porquê.",
      ],
    },
    {
      version: "1.23.0",
      date: "2026-11-05",
      title: "Faltas (só admins)",
      items: [
        "Quando um admin tira das equipas alguém que tinha dito Vou, a app pergunta se faltou.",
        "Na página de um jogo fechado, o admin vê quem disse Vou e não jogou, e marca ou desfaz a falta.",
        "No perfil, os admins veem quantas vezes o jogador disse Vou e apareceu. Os jogadores não veem isto.",
      ],
    },
    {
      version: "1.22.1",
      date: "2026-11-05",
      title: "Convocatória fechada não volta",
      items: [
        "Uma convocatória cujo jogo já tem resultado deixa de aparecer em Jogos, mesmo que as equipas não tenham sido exactamente os que disseram Vou.",
      ],
    },
    {
      version: "1.22.0",
      date: "2026-11-05",
      title: "Pequenos movimentos e clubes sem notas",
      items: [
        "Os botões que gravam mostram uma roda e acabam num visto; o Vou dá um pequeno salto.",
        "Ao pedir para jogar, uma bola voa até Jogos. As listas chegam em cascata, o símbolo das novidades balança quando há coisas novas e a tua carta vira quando a crias.",
        "Nos Pedidos, desliza para a direita para aprovar e para a esquerda para rejeitar.",
        "Nos clubes novos não há notas: no lugar do número a carta mostra o emblema do clube, todos começam iguais e as equipas equilibram-se pela forma.",
        "No teu perfil há um botão para pores a tua foto.",
      ],
    },
    {
      version: "1.21.0",
      date: "2026-11-05",
      title: "Barra nova e entrada mais fácil",
      items: [
        "A barra passa a ser Eu, Jogos, Arquivo, Clube e uma lupa. O Arquivo junta os jogos, os vídeos e o Hall of Fame; o Admin passa para dentro do Clube (Pagamentos e Pedidos).",
        "No Eu vês logo o próximo jogo para responder, os jogos abertos de outros grupos e quando podes jogar.",
        "A lupa procura jogadores dos teus clubes e clubes com perfil público.",
        "Quem entra por convite vê a cara do grupo, cria conta e entra logo, escolhe a sua carta e pode responder às convocatórias enquanto o admin confirma.",
        "Ao criar um clube escolhes o dia e a hora habituais: a convocatória seguinte já vem preenchida.",
      ],
    },
    {
      version: "1.20.1",
      date: "2026-11-02",
      title: "Vídeo mais fluido",
      items: [
        "O vídeo de casa passa a ter várias qualidades (1080p, 720p e 480p) e o leitor escolhe sozinho a que a tua rede aguenta, para deixar de dar soluços. Podes escolher à mão em Qualidade.",
        "Se o vídeo de casa não responder, a página diz porquê, mostra o YouTube e tenta outra vez sozinha (há também um botão Tentar outra vez).",
      ],
    },
    {
      version: "1.20.0",
      date: "2026-11-02",
      title: "Acertar os batimentos em ecrã cheio",
      items: [
        "O gráfico para acertar os batimentos passa a mostrar as barras e os sprints do movimento, com a tua linha de batimentos por cima. Os batimentos devem subir logo depois dos sprints.",
        "Há um botão de ecrã cheio, com os botões Atrasar e Adiantar lá dentro, para acertar com mais facilidade. Também dá para abrir a partir do gráfico Ao longo do jogo.",
      ],
    },
    {
      version: "1.19.1",
      date: "2026-11-02",
      title: "Batimento em movimento",
      items: [
        "Ao lado do número, em cima do vídeo, há um pequeno traço tipo ECG com os últimos 2,5 segundos, a esbater-se para trás. Acompanha o ritmo dos teus batimentos e pára quando pões o vídeo em pausa.",
      ],
    },
    {
      version: "1.19.0",
      date: "2026-11-02",
      title: "Batimentos sobre o movimento",
      items: [
        "No gráfico Ao longo do jogo (o das barras e dos sprints), a tua linha de batimentos aparece por cima, com a cor da zona de esforço.",
        "Assim vês logo se o coração sobe nos sprints e acertas o registo com o vídeo: ◀ Atrasar e Adiantar ▶ por baixo do gráfico.",
      ],
    },
    {
      version: "1.18.1",
      date: "2026-11-02",
      title: "Batimentos mais discretos",
      items: [
        "Os batimentos em cima do vídeo ficaram mais pequenos e transparentes, só com o coração e o número.",
        "Fora do registo do relógio, aparece o coração a cinzento com um traço.",
      ],
    },
    {
      version: "1.18.0",
      date: "2026-11-02",
      title: "Frequência cardíaca com cores",
      items: [
        "Os batimentos aparecem também em cima do vídeo, também em ecrã cheio, com a cor da zona de esforço: azul (leve), verde, amarelo, laranja e vermelho (máximo).",
        "O gráfico também muda de cor e mostra quanto tempo estiveste em cada zona.",
        "Podes escrever a tua frequência máxima para as zonas ficarem certas, ou esconder os batimentos de cima do vídeo.",
      ],
    },
    {
      version: "1.17.0",
      date: "2026-11-02",
      title: "A tua frequência cardíaca no jogo",
      items: [
        "No histórico do jogo, por baixo do vídeo, podes carregar o treino do teu relógio (.fit, .tcx ou .gpx) e ver os teus batimentos ao lado do vídeo, com um gráfico.",
        "Dá para acertar o início do registo com o vídeo, em passos de 1 s a 5 min.",
        "É só teu: mais ninguém vê, nem os admins.",
      ],
    },
    {
      version: "1.16.2",
      date: "2026-10-30",
      title: "All Highlights mais simples",
      items: [
        "No All Highlights, a barra no canto do vídeo fica só com ◀ 1/29 ▶ ✕: setas para o momento anterior ou seguinte e ✕ para sair.",
      ],
    },
    {
      version: "1.16.1",
      date: "2026-10-30",
      title: "All Highlights",
      items: [
        "Os momentos seguidos passam a chamar-se All Highlights.",
        "No canto do vídeo há um botão Sair: o All Highlights acaba e o vídeo continua normalmente a partir dali.",
      ],
    },
    {
      version: "1.16.0",
      date: "2026-10-30",
      title: "Velocidade, zoom 5x e momentos seguidos",
      items: [
        "Em ecrã cheio há dois botões novos: ½× (câmara lenta) e 2×. Carrega outra vez para voltar à velocidade normal.",
        "O zoom em ecrã cheio passa a ir até 5x (1x, 2x, 3x, 5x).",
        "Na Galeria, em Highlights, cada jogo tem Ver os momentos seguidos: passam todos, um a seguir ao outro. Também dá no vídeo do jogo, em Todos seguidos.",
      ],
    },
    {
      version: "1.15.0",
      date: "2026-10-29",
      title: "Zoom nos vídeos",
      items: [
        "Em ecrã cheio há um botão novo para ampliar o vídeo 2 ou 3 vezes (carrega outra vez para voltar ao normal).",
        "Com zoom, arrasta o dedo para escolher a zona do campo; um toque pausa ou continua o vídeo.",
      ],
    },
    {
      version: "1.14.1",
      date: "2026-10-29",
      title: "Momentos em repetição",
      items: [
        "Ao ver um momento, o pedaço repete-se em vez de parar no fim.",
        "Carrega em Continuar o jogo para o vídeo seguir dali, ou salta para outro ponto do vídeo.",
      ],
    },
    {
      version: "1.14.0",
      date: "2026-10-29",
      title: "Editar momentos",
      items: [
        "Quem marcou um momento num vídeo pode agora corrigi-lo: carrega no lápis ✎ ao lado do momento.",
        "Dá para mudar o texto, o tempo e o início e o fim do pedaço, sem ter de apagar e marcar de novo.",
      ],
    },
    {
      version: "1.13.0",
      date: "2026-10-29",
      title: "A minha disponibilidade",
      items: [
        "Em Jogos há um separador novo, A minha disponibilidade, separado dos Jogos públicos.",
        "Podes escolher se o teu perfil fica visível aos admins de outros grupos.",
        "Disponibilidade semanal: marcas os dias da semana e as horas de cada um, e repete-se todas as semanas. Continua a dar para marcar dias concretos desta semana ou da próxima.",
        "Jogos públicos novos aparecem com um número amarelo; se calharem num período em que estás disponível, o número fica vermelho e o jogo diz Na tua disponibilidade.",
      ],
    },
    {
      version: "1.12.0",
      date: "2026-10-28",
      title: "Avisos de admin e apagar grupos",
      items: [
        "Os admins veem um número vermelho em Admin e em Pedidos quando há pedidos por aprovar.",
        "Em Jogos, o número vermelho aparece também em Os meus jogos (pedidos para jogar) ou em Jogos públicos (convites e jogos novos). Os pedidos para jogar ficam logo visíveis na convocatória.",
        "O dono de um grupo pode apagá-lo no Clube. O grupo fica 30 dias em quarentena e pode ser recuperado em A minha conta; depois é apagado de vez.",
      ],
    },
    {
      version: "1.11.0",
      date: "2026-10-28",
      title: "Criar grupos sem esperar",
      items: [
        "Quem cria um grupo fica logo como dono, sem aprovação. Cada conta pode ser dona de até 2 grupos.",
        "Se não estás na lista do teu grupo, crias o teu perfil e ficas logo ligado; o admin acerta a nota depois.",
        "Escolher um perfil que já existe continua a precisar da aprovação do admin.",
      ],
    },
    {
      version: "1.10.2",
      date: "2026-10-28",
      title: "Primeiros passos do grupo",
      items: [
        "Nos primeiros passos de um grupo novo, \"Criar convocatória\" leva agora ao separador Nova convocatória.",
      ],
    },
    {
      version: "1.10.1",
      date: "2026-10-28",
      title: "Escolher o campo",
      items: [
        "Na Nova convocatória, os admins voltam a poder escolher o concelho e o campo da lista, em vez de escreverem o local à mão.",
      ],
    },
    {
      version: "1.10.0",
      date: "2026-10-28",
      title: "Hall of Fame em carrosséis",
      items: [
        "Cada secção do Hall of Fame (Resultados, Presença e prémios, Combinações e Em campo) é agora um carrossel de cartões coloridos que deslizas para o lado.",
      ],
    },
    {
      version: "1.9.0",
      date: "2026-10-28",
      title: "Revisão do mês e números de vídeo",
      items: [
        "Quando um mês acaba e todos os jogos têm resultado e MVP, abre a tua Revisão do mês: cartões que deslizas com presenças, vitórias, MVP, distância, ritmo, sprints, passes e cartas.",
        "Encontras a revisão no teu perfil e há um aviso quando fica pronta.",
        "O Hall of Fame tem uma secção Em campo (Beta) com o jogador mais rápido, o que mais corre e as ligações de passes.",
        "No mês em curso o Hall of Fame mostra resultados parciais, marcados como Parcial.",
      ],
    },
    {
      version: "1.8.0",
      date: "2026-10-28",
      title: "Jogos mais simples e novo Hall of Fame",
      items: [
        "Em Jogos há \"Os meus jogos\", \"Jogos públicos\" e, para os admins, \"Nova convocatória\".",
        "Cada convocatória é mais compacta e mostra sempre quem vai, quem talvez vá e quem não vai.",
        "Fazer equipas ficou mais direto: confirmar equipas no topo e ajustar com A e B lado a lado.",
        "O Hall of Fame tem um desenho novo, com destaques deslizantes e filtro por mês, época ou sempre.",
        "Saiu o ranking de dívidas do Hall of Fame.",
      ],
    },
    {
      version: "1.7.0",
      date: "2026-10-23",
      title: "Disponibilidade e convites",
      items: [
        "Em Jogos públicos dizes em que dias e horas podes jogar esta semana ou na próxima.",
        "Os admins com vagas veem quem está disponível, primeiro quem encaixa no dia e hora, e podem convidar-te.",
        "Os convites aparecem em Jogos públicos para aceitares ou recusares.",
        "A bolinha vermelha em Jogos avisa de convites, pedidos e jogos públicos novos.",
      ],
    },
    {
      version: "1.6.0",
      date: "2026-10-23",
      title: "Separador Jogos",
      items: [
        "O separador Jogo passa a Jogos: \"O meu grupo\" e \"Jogos públicos\".",
        "As equipas confirmadas aparecem na própria convocatória.",
        "Fazer equipas fica só para os admins.",
      ],
    },
    {
      version: "1.5.0",
      date: "2026-10-23",
      title: "Cria o teu grupo",
      items: [
        "Na Conta podes pedir um grupo novo para os teus amigos.",
        "Depois de aprovado, os primeiros passos ajudam a juntar jogadores, convidar e marcar o primeiro jogo.",
      ],
    },
    {
      version: "1.4.0",
      date: "2026-10-23",
      title: "Convites para o grupo",
      items: [
        "Os admins têm um link de convite para partilhar no WhatsApp.",
        "Quem abre o link entra no grupo e escolhe o seu perfil em \"Qual destes és tu?\".",
        "Se não estás na lista, crias o teu perfil e o admin aprova.",
        "Contas novas só entram num grupo através de um convite.",
      ],
    },
    {
      version: "1.3.0",
      date: "2026-10-23",
      title: "Jogos públicos",
      items: [
        "O admin pode abrir um jogo a quem não é do grupo quando falta alguém.",
        "Vês os jogos públicos de outros grupos e podes dizer que estás disponível.",
        "Na Conta indicas a tua forma, posição e faixa etária; só o admin do jogo a que pedes para ir as vê.",
      ],
    },
    {
      version: "1.2.0",
      date: "2026-10-23",
      title: "Equipas mais rápidas e votos só teus",
      items: [
        "Fazer equipas ficou mais simples: entram só os confirmados, com Auto e Baralhar.",
        "Já não há suplentes: só Equipa A e Equipa B.",
        "As equipas confirmadas seguem direto para o WhatsApp do grupo.",
        "O teu voto de MVP é confidencial: só tu sabes em quem votaste.",
      ],
    },
    {
      version: "1.1.0",
      date: "2026-10-22",
      title: "Partilha os melhores momentos",
      items: [
        "Cada momento dos vídeos tem agora um botão de partilhar.",
        "Quem abre o link vai direto a esse momento na app.",
        "Os momentos começam 8 segundos antes, para se perceber a jogada.",
        "Por baixo do vídeo há uma barra com os momentos marcados; toca num para lá saltares.",
        "Quando um momento acontece, o vídeo acende e mostra o que foi marcado.",
      ],
    },
    {
      version: "1.0.0",
      date: "2026-10-22",
      title: "O teu perfil passa a ser a casa da app",
      items: [
        "Novo separador Jogador na barra de baixo: a app abre logo no teu perfil.",
        "Os teus números têm agora ícones para se lerem num relance.",
        "Cartas mais limpas: só a foto, o nome e a média.",
        "Toca no símbolo do Footer para veres novidades: convocatórias, vídeos, momentos e MVP.",
      ],
    },
  ];

  const APP_VERSION = CHANGELOG[0].version;
  const FEED_LIMIT = 30;
  const FIRST_RUN_LOOKBACK_DAYS = 7;

  function time(value) {
    const t = new Date(value).getTime();
    return Number.isFinite(t) ? t : null;
  }

  // Junta as fontes (ja em formato { id, kind, at, text }) por ordem cronologica inversa.
  function buildFeed(items, now = Date.now()) {
    return items
      .filter((item) => item && time(item.at) != null && time(item.at) <= now)
      .sort((a, b) => time(b.at) - time(a.at))
      .slice(0, FEED_LIMIT);
  }

  // Sem registo (primeira vez neste dispositivo) so conta a ultima semana, para nao aparecer o historico todo.
  function defaultSeenAt(now = Date.now()) {
    return new Date(now - FIRST_RUN_LOOKBACK_DAYS * 24 * 60 * 60 * 1000).toISOString();
  }

  function countUnseen(feed, seenAt) {
    const seen = time(seenAt);
    if (seen == null) return feed.length;
    return feed.filter((item) => time(item.at) > seen).length;
  }

  function compareVersions(a, b) {
    const pa = String(a || "0").split(".").map(Number);
    const pb = String(b || "0").split(".").map(Number);
    for (let i = 0; i < 3; i += 1) {
      const diff = (pa[i] || 0) - (pb[i] || 0);
      if (diff) return diff;
    }
    return 0;
  }

  // Versoes ainda nao vistas: todas as mais recentes do que a ultima vista (so a atual na primeira vez).
  function unseenReleases(lastSeenVersion, changelog = CHANGELOG) {
    if (!lastSeenVersion) return changelog.slice(0, 1);
    return changelog.filter((release) => compareVersions(release.version, lastSeenVersion) > 0);
  }

  return { CHANGELOG, APP_VERSION, buildFeed, defaultSeenAt, countUnseen, compareVersions, unseenReleases };
});
