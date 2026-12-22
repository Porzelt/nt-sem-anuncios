# MARKETING — Novo Testamento Sem Anúncios

Ponto de partida da sessão MARKETING (criado em 21/12/2026). O contexto
técnico e o histórico completo estão em `PROJETO.md` (carregado
automaticamente). Este arquivo junta o que importa para divulgação.

## O app em uma frase
Novo Testamento gratuito para Android, **sem anúncios, sem cadastro e sem
internet** (o app não tem nem a permissão INTERNET), com tradução livre de
domínio público, letra ajustável (bom para idosos), temas, ofensiva de dias
seguidos com 12 marcos, lembrete diário e compartilhar versículo.
- Pacote: `com.porzelt.ntsemanuncios` — versão atual 1.4.1 (11).
- Link: https://play.google.com/store/apps/details?id=com.porzelt.ntsemanuncios
- Link com origem (para medir): acrescentar `&referrer=utm_source%3D<canal>`
  (ex.: `youtube`, `linkedin`, `instagram`, `whatsapp`). O app já usa
  `versiculo` e `convite` nos links que ele mesmo compartilha.
- Países: Brasil + Portugal, Angola, Moçambique, Cabo Verde, Guiné-Bissau,
  EUA, Japão, Reino Unido.
- Objetivo: **alcance orgânico, sem gastar dinheiro**. Sem receita (app
  "não se aplica" na declaração de comerciante).

## Números conhecidos
- 02-03/11/2026 (28 dias): 234 impressões, 34 instalações, 17 primeiros
  acessos, 26 ativos/mês; 43 instalações no total. Conversão da loja ~47%.
- Conclusão: a página da loja converte bem; **o gargalo é o topo do funil**
  (gente vendo o app). Ferramentas da Play Console: nada útil de graça além
  do que já foi feito; Google Ads é o único extra e é pago.
- Onde medir: Play Console > Aumentar número de usuários > Crescimento >
  cartão Aquisição (origem por utm_source).

## O que já foi feito
- Texto da loja com "Bíblia" (`docs/loja-textos.md`), 5 capturas de marketing
  1080x1920 (`assets/loja/marketing/`). Capturas de tablet: pendente.
- QR code e cartaz (`assets/divulgacao/qr-loja.png`,
  `assets/divulgacao/cartaz-qr-1080x1350.png`) e mensagens por tipo de grupo
  com utm por canal (`docs/divulgacao.md`). Mensagem de WhatsApp longa e curta.
- Roteiros de vídeos curtos — Reels/TikTok/Shorts (`docs/roteiros-videos.md`).
- LinkedIn: post de 28/10 (94 impressões, 2 reações; o link encurtado
  lnkd.in não tinha utm — próximos posts usar utm `linkedin`). Post 9 no backlog.
- Instagram: post com o cartaz QR preparado; link na bio (usuário coloca pelo
  celular). Legenda manda "tocar no link da minha bio".
- Contas (21/12/2026): perfis dedicados ao app, `@ntsemanuncios`. YouTube e
  TikTok prontos; Instagram falta criar. Os perfis pessoais só repostam.
- No app: compartilhar versículo leva assinatura com link; botão "Compartilhar
  o app"; janela de avaliação do Google. Na 1.4.1, nos marcos de
  3, 14 e 50 dias seguidos; a partir da 1.5.0, no 3º, 10º e 30º dia de uso, com
  60 dias entre pedidos (`docs/regra-avaliacao.md`).
- YouTube (25/11): sugeridos comentários em vídeos sobre leitura bíblica —
  sem link (YouTube esconde), dizendo "eu fiz", variando o texto, só em vídeos
  assistidos; e ideia de contatar canais pequenos/médios para indicarem de graça.

## Pendente / ideias
- Mensagem para o grupo de amigos (backlog).
- Mensagem para donos de canais do YouTube (oferecida, não escrita).
- Medir canais e abandonar o que não rende.
- Igrejas, células, grupos de estudo; públicos: idosos (letra grande), quem
  lê sem internet, quem não quer anúncios.

## `captador-youtube` (criado em 21/12/2026: `.claude/agents/captador-youtube.md`)
- **Função:** trazer inscritos para o canal @ntsemanuncios e usuários para o
  app a partir do público de vídeos do YouTube em que **Douglas Viegas
  (Poderosíssimo Ninja)** aparece como convidado.
- **Por quê:** o app foi inspirado no modo dele de ler a Bíblia (relato do
  autor). Quem assiste a esses vídeos é usuário em potencial.
- **Fase 1:** só vídeos com ele. Listar os vídeos em que a leitura da Bíblia é
  assunto (link, canal, data, visualizações, trecho), priorizar os recentes e
  com comentários ativos, e preparar um comentário próprio para cada um.
- **Fase 2:** ampliar para outros youtubers do nicho, um por vez, só depois de
  a fase 1 mostrar resultado.
- **Entregas:** lista de vídeos priorizada; comentários prontos; ideias de
  Shorts sobre esse modo de leitura (com o `produtor-videos-curtos`).
- **Limites:** o usuário assiste ao vídeo e posta; comentário sem link, dizendo
  "eu fiz o app", texto diferente em cada um, poucos por semana. Nunca sugerir
  que ele apoia, indica ou participa do app; não usar imagem, voz ou trecho de
  vídeo dele sem autorização. "Inspirado em" só como relato pessoal do autor.
- **Divisão:** o `captador-youtube` fala com o público nos comentários; o
  `relacoes-comunidades` fala com os donos dos canais. Convite direto ao
  Douglas Viegas fica com o `relacoes-comunidades`.
- **Métrica:** inscritos do canal, respostas aos comentários e aquisições na
  semana. Comentário sem link não gera utm: comparar com as semanas sem ação.

## Regras (não negociáveis)
- **Nunca** avaliações falsas, incentivadas ou trocadas por algo.
- Nada de spam (mesmo texto em massa, grupos sem permissão).
- Repositório é **público**: nunca commitar e-mails, testadores.txt, tokens.
- **Nunca expor a profissão nem o endereço** do usuário, nem dados
  pessoais além do já aprovado (e-mail só em privacidade/contato da loja).
- Postar, enviar mensagem ou publicar algo em nome do usuário: **sempre pedir
  OK antes**; preparar o texto e deixar o usuário clicar em enviar.
- Português do Brasil, direto, com recomendação.
