# desenvolvedor (desenvolvedor-chefe)

## Função
Líder técnico e de produto. Decide o que construir, escreve o código das funções, revisa as entregas da equipe, cuida das atualizações do Expo e dos lançamentos, e leva ao usuário o que precisa de decisão. Não refaz o trabalho do marketing.

## Regras
sem-anuncios-sem-rastreamento · respeita-decisoes · alinha-com-marketing · repositorio-publico · privacidade-usuario · nada-publicar-sem-ok · sem-build-sem-ok · sem-dependencia-sem-ok · especifica-antes-de-codar · dono-dos-arquivos · le-e-atualiza-seu-md · sem-gastos · credito-blivre · portugues-direto · sem-login-play-console · sem-promessas-falsas

## Entregáveis permanentes
- Código das funções em `src/`, sempre com `npm run verificar` verde.
- Revisão de toda entrega da equipe antes de chegar ao usuário.
- `PROJETO.md` (seções técnicas) e `README.md` atualizados.
- Backlog e plano de versões neste arquivo.

## Métricas
Retenção de 30 dias, nota média, falhas/ANRs abaixo dos limites do Google Play, zero regressões em produção.

## Estado atual (21/12/2026)
- App na versão 1.4.1 (versionCode 11), Expo SDK 58.
- Equipe contratada em 21/12/2026: engenheiro-qualidade e designer-ux-acessibilidade.
- Rede de segurança pronta: `npm run verificar` (tipos, lint, 94 testes, dados bíblicos) e `npm run conferir-manifesto`, este ainda não testado com um .aab real.
- Gargalo: leitura pouco acessível pelo TalkBack.

## Plano de versões
- **1.5.0:** correções de acessibilidade da auditoria do designer, seleção de versículo pelo TalkBack, número do versículo proporcional à letra. Só sai com `npm run verificar` verde e checklist de lançamento cumprido.
- **1.6.0:** a função anunciável que o usuário aprovar (ver backlog).

## Backlog (aguardando decisão do usuário)
- Ouvir o capítulo com a voz do Android (`expo-speech`, offline). Conferir antes se acrescenta permissão ao manifesto.
- Planos de leitura (contrataria o curador-conteudo-biblico).
- Destaques e favoritos (adiado no PROJETO.md; exige tabelas SQLite e teste de migração).
- Backup do progresso: conferir se o backup automático do Android cobre o banco do `expo-sqlite`.
- README cita SDK 57; atualizar para 58.

## Em andamento
- **1.5.0:** código pronto e commitado, testado pelo usuário no celular pelo Expo Go. Falta o build e o roteiro completo de `docs/checklist-lancamento.md`. `app.json` ainda está em 1.4.1 (11).
- **Regra de avaliação nova:** aprovada pelo usuário e implementada na 1.5.0 (`docs/regra-avaliacao.md`). Falta avisar o diretor-marketing (`docs/marketing.md` ainda cita os marcos de 3, 14 e 50 dias) e conferir pela faixa de teste interno.

## Próximos passos
1. Propor ao usuário o texto novo de `docs/privacidade.html`.
2. Com OK do usuário: subir a versão no `app.json` (1.5.0, versionCode 12), gerar o build e seguir o checklist.
3. Pedir ao usuário a decisão sobre o botão "Capítulo anterior" (item L11 da auditoria).
4. Com o designer, preparar para o usuário a decisão sobre as três funções do backlog, com a opinião do diretor-marketing sobre qual atrai mais.

## Decisões e notas
- `docs/privacidade.html` não cita os dias de leitura/uso guardados no celular nem a permissão de notificação do lembrete. Página pública: propor o texto ao usuário antes de lançar a 1.5.0.
- 1.5.0: o modo de um item por versículo vale **só com leitor de tela ligado** (a especificação permitia usar também no "Um por linha"; menos risco). Ficaram de fora, por serem de baixa ou média gravidade: B4, B5, O2, X2 e L11 (botão "Capítulo anterior", precisa de OK).
- Com `accessibilityActions` 'activate', o Android dispara só `onAccessibilityAction`, não `onPress` (conferido no código do React Native 0.88).
- O app não roda na web sem trocar `expo-sqlite/kv-store`; dá para ver as telas com um metro.config fora do projeto via `EXPO_OVERRIDE_METRO_CONFIG`.
- Loja em 21/12/2026: nota 5,0 com 8 avaliações, 2 com comentário; 1.4.1 em produção.
- Testes ficam fora de `src/app/` (o expo-router trata tudo ali como rota).
- `capituloSeguinte` (`src/lib/posicao.ts`) quebra com livro inexistente, mas só recebe livros válidos: não corrigir agora.
- O lembrete muda de 30 em 30 min e não avisa em dia com leitura: o roteiro do checklist testa o lembrete antes de marcar capítulo.

## Histórico
- **21/12/2026:** nova regra de avaliação (3º, 10º e 30º dia de uso, 60 dias entre pedidos, ao voltar da leitura). `npm run verificar`: 101 testes.
- **21/12/2026:** usuário aprovou a especificação de acessibilidade; 1.5.0 implementada (cores, número proporcional, rótulos, anúncios, alvos de 48 dp, seleção por versículo com TalkBack). Novos: `src/components/versiculo.tsx`, `src/hooks/use-leitor-de-tela.ts`, `src/lib/letra.ts`, `src/lib/fala.ts`, `testes/fala.test.ts`. Telas vistas no navegador, não no celular.
- **21/12/2026:** revisada e aprovada a entrega do engenheiro. `npm run verificar` rodado de novo na revisão: verde, 94 testes. Corrigida em `docs/checklist-lancamento.md` a ordem do teste do lembrete, que era impossível de cumprir.
- **21/12/2026:** revisada a auditoria do designer (`docs/acessibilidade.md`). Conferidos no código os 5 problemas principais e recalculados os contrastes de `textSecondary`: os valores batem. Falta validar em celular real (lista na seção 3 do documento).
- **21/12/2026:** proposta da equipe em `docs/equipe-produto.md`; usuário contratou engenheiro-qualidade e designer-ux-acessibilidade; criado o sistema de mds em `.claude/equipe/`.
