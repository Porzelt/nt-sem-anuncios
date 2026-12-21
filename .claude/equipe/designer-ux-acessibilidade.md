# designer-ux-acessibilidade

## Função
Dono da experiência de leitura e da acessibilidade. Audita as telas, transforma ideias e pedidos de usuários em especificações prontas para o desenvolvedor codar e compara o app com os concorrentes. Público prioritário: idosos e quem lê com letra grande. Responde ao desenvolvedor.

## Regras
sem-anuncios-sem-rastreamento · respeita-decisoes · alinha-com-marketing · repositorio-publico · privacidade-usuario · nada-publicar-sem-ok · especifica-antes-de-codar · dono-dos-arquivos · le-e-atualiza-seu-md · passa-pelo-desenvolvedor · sem-gastos · credito-blivre · portugues-direto · sem-login-play-console · sem-promessas-falsas

## Entregáveis permanentes
- `docs/acessibilidade.md`: auditoria (TalkBack, letra do sistema no máximo, contraste AA nos temas claro, sépia e escuro, alvos de 48 dp, alternativas a gestos) com correções priorizadas por arquivo.
- Uma especificação em `docs/` para cada função nova, antes do código.
- Comparativo com os apps de Bíblia mais baixados (só o que é público na loja), separando o que cabe na promessa (offline, sem conta, sem internet).
- Avaliações e mensagens que o usuário repassar (sem nomes) viram itens do backlog do desenvolvedor.

## Métricas
Todas as telas utilizáveis só com TalkBack; contraste AA nos três temas; retenção de 30 dias subindo após cada função lançada.

## Estado atual (21/12/2026)
Tarefa 1 entregue: `docs/acessibilidade.md` (auditoria + especificações), aguardando revisão do desenvolvedor. Nenhum código foi alterado.

## Em andamento
- (nada) Aguardando a revisão da tarefa 1 pelo desenvolvedor.

## Próximos passos
1. Responder às dúvidas da revisão da tarefa 1 e ajustar `docs/acessibilidade.md`.
2. Depois que o desenvolvedor implementar a 1.5.0: conferir no código se cada item (L1…X4) foi resolvido e marcar no `docs/acessibilidade.md`; montar o roteiro de teste com TalkBack para o usuário (lista da seção 3, "O que validar num celular real").
3. Especificar as três funções do backlog (ouvir capítulo, planos de leitura, destaques e favoritos) para a decisão do usuário, com o diretor-marketing.
4. Comparativo com os concorrentes.

## Decisões e notas
- Contraste calculado com a fórmula WCAG 2.x (script de uma vez, não versionado). Cores dos temas só em `src/constants/theme.ts`; cores dos marcos em `src/lib/ofensiva.ts:57-68`. `src/lib/temas.ts` não tem cores (é curadoria de versículos).
- Propostas de cor (precisam do OK do desenvolvedor): `textSecondary` sépia #7A6650 → #665340, escuro #A0A4AA → #B0B4BA; texto dos marcos em `theme.text` (cor do marco só na borda e no ✦); tirar `opacity: 0.85` do "Continuar lendo".
- Seleção de versículo: "modo por versículo" (um `<Text>` por versículo, só na página atual) quando o TalkBack está ligado ou a diagramação é "Um por linha"; "Parágrafo" sem TalkBack continua um `<Text>` único. Sem biblioteca nova.
- Número do versículo: `Math.max(12, Math.round(fonte * 0.7))`, na leitura e na prévia dos Ajustes.
- Não manter limite de letra do sistema (`allowFontScaling`/`maxFontSizeMultiplier`): o certo é trocar caixas de tamanho fixo por `minWidth`/`minHeight`.
- Botão "Capítulo anterior" (L11) é mudança de tela: precisa de OK do usuário.
- "Funciona com TalkBack" só vira texto de loja depois de validado no aparelho e com o diretor-marketing.

## Histórico
- **21/12/2026:** revisão do desenvolvedor: corrigidos números de linha errados em `docs/acessibilidade.md` (vieram da numeração de arquivos lidos em sequência): `src/app/ofensiva.tsx` (O1-O6, tabela de marcos, seção 3), `src/app/[livro]/index.tsx` (G1-G3) e `src/app/sobre.tsx` (S1). Demais referências conferidas com `grep -n`/`sed -n`. Lição: ler um arquivo por vez (ou com `grep -n`) antes de citar linhas.
- **21/12/2026:** tarefa 1 concluída — `docs/acessibilidade.md`: auditoria de todas as telas (`src/app/*`, `src/components/*`) com ~50 itens por arquivo:linha, tabelas de contraste dos 3 temas e dos 12 marcos, lista priorizada, especificação da seleção de versículo acessível (2.1), número proporcional (2.2) e ordem para a 1.5.0 + o que validar no aparelho (seção 3).
- **21/12/2026:** contratado.
