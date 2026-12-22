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
- Backup do progresso: testar em aparelho a restauração pelo backup automático do Android (pela configuração, deve cobrir o banco do `expo-sqlite`).
- README cita SDK 57; atualizar para 58.

## Em andamento
- **1.5.0:** código pronto e commitado, testado pelo usuário no celular pelo Expo Go. `app.json` em 1.5.0; o EAS soma o versionCode no build (o 12 foi descartado; vale o 13). Manifesto do 13 conferido e aprovado (`dist/nt-1.5.0-13.aab`, fora do git). Publicado no teste interno em 21/12/2026. Falta validar lembrete e janela de avaliação pelo app da Play Store e cumprir `docs/checklist-lancamento.md`.
- **Regra de avaliação nova:** aprovada pelo usuário e implementada na 1.5.0 (`docs/regra-avaliacao.md`). Falta avisar o diretor-marketing (`docs/marketing.md` ainda cita os marcos de 3, 14 e 50 dias) e conferir pela faixa de teste interno.

## Próximos passos
1. Com o diretor-marketing: trocar em `docs/loja-textos.md` "Seu progresso fica salvo apenas no seu celular" por "Seu progresso fica salvo no seu celular, e nós não temos acesso a ele"; o usuário atualiza na Play Console.
2. Seguir o checklist com o .aab da 1.5.0: manifesto, teste interno (lembrete e janela de avaliação), teste fechado, produção.
3. Depois do lançamento: `npx expo install --check` aponta atualizações do SDK 58 (React Native 0.88.2, expo 58.1); atualizar e testar em versão própria.
4. Pedir ao usuário a decisão sobre o botão "Capítulo anterior" (item L11 da auditoria).
5. Com o designer, preparar para o usuário a decisão sobre as três funções do backlog, com a opinião do diretor-marketing sobre qual atrai mais.

## Decisões e notas
- Backup do Android: o manifesto gerado tem `allowBackup="true"` (padrão do Expo) e o banco do `expo-sqlite` fica em `filesDir`, que o backup inclui. O progresso pode ir para a conta Google do usuário; não testado em aparelho. Por isso "nunca sai do aparelho" estava errado na política.
- 1.5.0: o modo de um item por versículo vale **só com leitor de tela ligado** (a especificação permitia usar também no "Um por linha"; menos risco). Ficaram de fora, por serem de baixa ou média gravidade: B4, B5, O2, X2 e L11 (botão "Capítulo anterior", precisa de OK).
- Com `accessibilityActions` 'activate', o Android dispara só `onAccessibilityAction`, não `onPress` (conferido no código do React Native 0.88).
- O app não roda na web sem trocar `expo-sqlite/kv-store`; dá para ver as telas com um metro.config fora do projeto via `EXPO_OVERRIDE_METRO_CONFIG`.
- Loja em 21/12/2026: nota 5,0 com 8 avaliações, 2 com comentário; 1.4.1 em produção.
- Testes ficam fora de `src/app/` (o expo-router trata tudo ali como rota).
- `capituloSeguinte` (`src/lib/posicao.ts`) quebra com livro inexistente, mas só recebe livros válidos: não corrigir agora.
- O lembrete muda de 30 em 30 min e não avisa em dia com leitura: o roteiro do checklist testa o lembrete antes de marcar capítulo.

## Histórico
- **22/12/2026:** usuário testou a 1.5.0 (13) e mandou promover. Enviada para revisão em produção (100%, 171 instalações ativas). Próximo: confirmar a aprovação e acompanhar falhas e ANRs por uma semana.
- **21/12/2026:** 1.5.0 (13) publicada no teste interno (Play Console sem erros nem avisos; 17,2 MB para novas instalações).
- **21/12/2026:** build 1.5.0 (13) pronto, só com as 4 permissões aprovadas.
- **21/12/2026:** build 1.5.0 (12) reprovado no manifesto e descartado; permissão de origem da instalação bloqueada, novo build com versionCode 13.
- **21/12/2026:** nova política de privacidade aprovada pelo usuário e publicada no mesmo link (ver `PROJETO.md`). Ao mudar o que o app guarda ou pede, atualizar `docs/privacidade.html` e republicar.
- **21/12/2026:** nova regra de avaliação (3º, 10º e 30º dia de uso, 60 dias entre pedidos, ao voltar da leitura). `npm run verificar`: 101 testes.
- **21/12/2026:** usuário aprovou a especificação de acessibilidade; 1.5.0 implementada (cores, número proporcional, rótulos, anúncios, alvos de 48 dp, seleção por versículo com TalkBack). Novos: `src/components/versiculo.tsx`, `src/hooks/use-leitor-de-tela.ts`, `src/lib/letra.ts`, `src/lib/fala.ts`, `testes/fala.test.ts`. Telas vistas no navegador, não no celular.
- **21/12/2026:** revisada e aprovada a entrega do engenheiro. `npm run verificar` rodado de novo na revisão: verde, 94 testes. Corrigida em `docs/checklist-lancamento.md` a ordem do teste do lembrete, que era impossível de cumprir.
- **21/12/2026:** revisada a auditoria do designer (`docs/acessibilidade.md`). Conferidos no código os 5 problemas principais e recalculados os contrastes de `textSecondary`: os valores batem. Falta validar em celular real (lista na seção 3 do documento).
- **21/12/2026:** proposta da equipe em `docs/equipe-produto.md`; usuário contratou engenheiro-qualidade e designer-ux-acessibilidade; criado o sistema de mds em `.claude/equipe/`.
