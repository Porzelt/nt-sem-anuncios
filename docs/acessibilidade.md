# Acessibilidade — auditoria e especificações

Autor: designer-ux-acessibilidade · 21/12/2026 · revisão: desenvolvedor-chefe (pendente)

Base: leitura do código em `src/app/`, `src/components/`, `src/constants/theme.ts`,
`src/lib/ofensiva.ts` (cores dos marcos) e `src/lib/preferencias.tsx`. Tudo aqui foi
conferido no código; o que só dá para confirmar num celular está marcado como
**[validar no aparelho]** e listado na seção 3.

Observação: `src/lib/temas.ts` não tem cores (é a curadoria dos versículos por tema).
As cores dos temas claro, sépia e escuro estão todas em `src/constants/theme.ts`; as
dos marcos da ofensiva, em `src/lib/ofensiva.ts:57-68`.

Público prioritário: idosos e quem lê com letra grande. Quem é afetado, na tabela:
**TB** = quem usa TalkBack (cego ou baixa visão grave); **LG** = quem usa a letra do
sistema no máximo ou a letra 32 do app; **BV** = baixa visão / vista cansada
(depende de contraste); **MO** = dificuldade motora ou tremor (alvos pequenos,
segurar).

---

## 1. Auditoria

### 1.1 Contraste (WCAG AA)

Critério: 4,5:1 para texto normal; 3:1 para texto grande (≥ 24 px, ou ≥ 18,7 px em
negrito) e para partes de interface. Quase todo texto secundário do app é 12–14 px,
portanto precisa de **4,5:1**. Razões calculadas com a fórmula de luminância relativa
da WCAG 2.x.

**Cores dos temas (`src/constants/theme.ts:11-48`)**

| Par (texto / fundo) | Claro | Escuro | Sépia | Onde aparece |
|---|---|---|---|---|
| text / background | 17,40 | 15,04 | 10,18 | texto da leitura |
| text / backgroundElement | 15,30 | 12,77 | 9,04 | botões, cartões |
| text / selecao | 15,35 | 8,15 | 8,00 | versículo selecionado |
| textSecondary / background | 5,94 | 7,48 | 4,64 | títulos de seção, legendas |
| textSecondary / backgroundElement | 5,22 | 6,35 | **4,12 ✗** | campo "Buscar…" do início, opções não ativas do seletor (Ajustes), linha "x livros · y/z capítulos" dos grupos, referência no cartão de tema |
| textSecondary / backgroundSelected | 4,55 | 5,22 | **3,58 ✗** | os mesmos itens enquanto pressionados |
| textSecondary / selecao | 5,24 | **4,05 ✗** | **3,65 ✗** | **número do versículo selecionado** (12 px) |
| tintText / tint | 7,06 | 8,63 | 4,99 | "Continuar lendo", botões da barra |
| tintText a 85% / tint | 5,64 | 6,65 | **4,10 ✗** | rótulo "Continuar lendo"/"Comece por aqui" (`index.tsx:110`, `opacity: 0.85`) |
| lidoTexto / lido | 7,09 | 7,62 | 6,08 | capítulo lido na grade |
| lidoTexto / background | 8,64 | 11,47 | 7,35 | "lido ✓", barra de progresso |

Passam: todo o texto principal, os botões `tint` e o verde de "lido" nos três temas.
O tema **sépia** é o mais fraco: o `textSecondary` #7A6650 só passa sobre o fundo puro.

**Cores dos marcos da ofensiva (`src/lib/ofensiva.ts:57-68`)**, usadas como cor de
**texto** 14 px negrito em `index.tsx:149`, `ofensiva.tsx:73`, `:91` e `:122`:

| Marco | Claro (sobre background / backgroundElement) | Escuro | Sépia |
|---|---|---|---|
| 3 dias #E0A21B | 2,25 / 1,97 ✗ | 8,34 / 7,08 | 1,91 / 1,69 ✗ |
| 1 semana #E8822E | 2,74 / 2,41 ✗ | 6,84 / 5,80 | 2,33 / 2,07 ✗ |
| 2 semanas #E2662A | 3,40 / 2,99 ✗ | 5,50 / 4,67 | 2,89 / 2,57 ✗ |
| 3 semanas #DB5524 | 3,93 / 3,46 ✗ | 4,76 / 4,04 ✗* | 3,34 / 2,97 ✗ |
| 1 mês #D9480F | 4,30 / 3,78 ✗ | 4,36 / 3,70 ✗ | 3,65 / 3,25 ✗ |
| 50 dias #C2255C | 5,66 / 4,97 | 3,31 / 2,81 ✗ | 4,80 / 4,27 ✗* |
| 100 dias #7B4FD6 | 5,34 / 4,70 | 3,51 / 2,98 ✗ | 4,54 / 4,03 ✗* |
| 200 dias #4C6EF5 | 4,32 / 3,80 ✗ | 4,33 / 3,68 ✗ | 3,67 / 3,26 ✗ |
| 1 ano #C9A227 | 2,42 / 2,13 ✗ | 7,74 / 6,58 | 2,05 / 1,83 ✗ |
| 500 dias #0CA678 | 3,12 / 2,74 ✗ | 6,01 / 5,11 | 2,65 / 2,35 ✗ |
| 2 anos #B8860B | 3,25 / 2,86 ✗ | 5,76 / 4,89 | 2,76 / 2,46 ✗ |
| 1000 dias #9C36B5 | 5,82 / 5,12 | 3,22 / 2,73 ✗ | 4,94 / 4,39 ✗* |

\* passa sobre o fundo puro, falha sobre o cartão (`backgroundElement`).
Resumo: no claro e no sépia, **os primeiros marcos (3 dias, 1 semana, 2 semanas) ficam
abaixo de 3:1** — justamente os que quase todo mundo vê.

**Outros casos de transparência**

| Caso | Claro | Escuro | Sépia | Arquivo |
|---|---|---|---|---|
| Marco não conquistado (`opacity: 0.55`) | 2,17 ✗ | 2,82 ✗ | 1,99 ✗ | `ofensiva.tsx:119` |
| Versículo selecionado: `selecao` contra o fundo (indicador de estado) | 1,13 ✗ | 1,84 ✗ | 1,27 ✗ | `[cap].tsx:374` |
| Botão A−/A+ desativado (`opacity: 0.4`) | 2,40 | 3,14 | 2,04 | `ajustes.tsx:223` (isento: controle desativado) |
| Cartões/botões contra o fundo (`backgroundElement`) | 1,14 | 1,18 | 1,13 | todos (aceitável: o texto do botão o identifica) |

### 1.2 Problemas por tela

Gravidade: **alta** = impede alguém de usar uma função; **média** = atrapalha ou
confunde; **baixa** = acabamento.

#### Leitura — `src/app/[livro]/[cap].tsx`

| # | Problema | Linha | Grav. | Afeta | Correção sugerida |
|---|---|---|---|---|---|
| L1 | O capítulo inteiro é um único `<Text>`; os versículos são `<Text onPress>` aninhados. O TalkBack foca o capítulo como **um bloco só** (até ~8 mil caracteres em Mt 26) e não oferece cada versículo como item. Tocar duas vezes clica no centro do bloco, ou seja, seleciona um versículo qualquer **[validar no aparelho]**. Copiar/Compartilhar/Pesquisar ficam inacessíveis. | 363-386 | **alta** | TB | Seção 2.1. |
| L2 | Número do versículo fixo em **12 px** (`styles.numero`), mesmo com a letra em 32. Com 32 px, o número fica com 37% do tamanho do texto. | 375, 435-438 | **alta** | LG, BV | Seção 2.2. |
| L3 | Número do versículo selecionado: `textSecondary` sobre `selecao` = 3,65 (sépia) e 4,05 (escuro), em 12 px. | 374-375 | média | BV | Trocar `textSecondary` (1.3, C1) — resolve junto com L2. |
| L4 | Versículo selecionado só se distingue pelo fundo amarelo (1,13 a 1,84 contra o fundo). Para quem enxerga pouco, a seleção quase não aparece. | 374 | média | BV | Além do fundo, sublinhar o número do versículo selecionado ou pôr um traço de 3 px à esquerda (no modo por versículo da seção 2.1). Na barra, mostrar "Mateus 5:3-4" (o que está selecionado) — reforça sem depender de cor. |
| L5 | Botões da barra (`BotaoBarra`) sem `accessibilityRole="button"`; o "✕" não tem rótulo (o TalkBack lê "x" ou "multiplicação" **[validar]**). | 265-268, 288-295 | **alta** | TB | `accessibilityRole="button"` em todos; `accessibilityLabel="Limpar seleção"` no ✕. |
| L6 | "✕" e demais botões da barra com ~36 dp de altura (8+20+8) e o ✕ com ~26 dp de largura. | 464-468 | média | MO | `minHeight: 48`, `minWidth: 48` no `botaoBarra`. |
| L7 | Título do topo: rótulo "Escolher capítulo" **substitui** "Mateus 5 ▾". Quem usa TalkBack nunca ouve em que livro e capítulo está. | 176-183 | **alta** | TB | `accessibilityLabel={`${livro.nome} ${capitulo}. Escolher capítulo`}` + `accessibilityRole="button"`. |
| L8 | Título do topo com alvo de ~40 dp (24 de linha + `hitSlop` 8×2). | 177 | baixa | MO | `hitSlop={12}` ou `minHeight: 48`. |
| L9 | Trocar de capítulo pelo deslize ou pelo botão "Capítulo X →" não é anunciado. | 96-109 | média | TB | Ao mudar `capitulo`, `AccessibilityInfo.announceForAccessibility(`${livro.nome} ${cap}`)`. |
| L10 | Páginas vizinhas (a FlatList renderiza até 3 capítulos, `windowSize={3}`) ficam visíveis para o TalkBack: ao passar do fim de um capítulo o foco pode cair no texto do capítulo ao lado, fora da tela **[validar]**. | 200, 211 | média | TB | `importantForAccessibility={cap === capitulo ? 'auto' : 'no-hide-descendants'}` no `<View>` da página. |
| L11 | Deslize lateral é o único jeito de voltar ao capítulo **anterior** sem sair da leitura (há "próximo" no fim, não há "anterior"). Com TalkBack, o deslize de um dedo muda de item; seria preciso deslizar com dois dedos. Alternativa existente: título → grade de capítulos. | 387-402 | média | TB, MO | Proposta (precisa de OK, muda a tela): botão "← Capítulo X" no fim do capítulo, ao lado do "próximo". Mínimo sem mudar a tela: ações acessíveis `{name:'anterior', label:'Capítulo anterior'}` e `'proximo'` no título do capítulo. |
| L12 | Avisos "Copiado", "Capítulo marcado como lido ✓" e "Leitura concluída ✓" somem em 1,8 s e não são anunciados. | 77-81, 261-262 | média | TB | `accessibilityLiveRegion="polite"` na `<View>` da barra quando há aviso, ou `announceForAccessibility(aviso)`. |
| L13 | Botão "Capítulo X →": sem papel; a seta "→" é lida ("seta para a direita"). Botão "Marcar como lido" tem rótulo mas não tem papel nem estado. | 388-401 | baixa | TB | `accessibilityRole="button"`; rótulo "Ir para o capítulo X" (o texto visível fica igual); no lido, `accessibilityState={{ checked: lido }}` com `accessibilityRole="checkbox"` e rótulo "Capítulo lido". |
| L14 | Título do capítulo ("Mateus 5", 26 px) não é cabeçalho para o TalkBack (navegar por títulos não funciona). | 362 | baixa | TB | `accessibilityRole="header"`. |
| L15 | Dica da pinça: "Aa" com `fontSize: 24` e `lineHeight: 20` herdado (`smallBold`) — pode cortar o topo das letras; o botão aceso tem 1,23 (claro) e 1,10 (sépia) contra a tela escurecida (o "Aa" em si tem 7,06/4,99 e passa). | 239-244 | baixa | LG | `lineHeight: 30` no "Aa". Não mexer no `BotaoAjustes` do cabeçalho (nota do `PROJETO.md`, 19/11). |

#### Início — `src/app/index.tsx`

| # | Problema | Linha | Grav. | Afeta | Correção sugerida |
|---|---|---|---|---|---|
| I1 | Livros de 1 capítulo (Filemom, 2 João, 3 João, Judas) só se marcam como lidos **segurando** o item. Não há ação acessível que anuncie isso. Alternativa existe: abrir o livro e tocar "Marcar como lido" no fim. | 65-72, 247 | média | TB, MO | `accessibilityActions={[{ name: 'longpress', label: 'Marcar ou desmarcar como lido' }]}` + `onAccessibilityAction` chamando `segurar` (só para livros de 1 capítulo). |
| I2 | Itens de livro sem `accessibilityRole` nem rótulo: o TalkBack lê "Romanos, 3/16 lidos" ("três barra dezesseis") e "lido ✓" ("lido marca de seleção"). | 240-258 | média | TB | `accessibilityRole="button"` e rótulo: "Romanos, 3 de 16 capítulos lidos" / "Romanos, lido" / "Romanos, 16 capítulos". |
| I3 | Cartão "Continuar lendo" sem papel nem rótulo; lê "Continuar lendo, Mateus 5, Ler agora seta para a direita". | 104-119 | baixa | TB | `accessibilityRole="button"`, rótulo "Continuar lendo: Mateus 5". |
| I4 | "Continuar lendo" com `opacity: 0.85`: 4,10 no sépia. | 110 | média | BV | Tirar a opacidade (o tamanho menor já faz a hierarquia). |
| I5 | Campo "Buscar no Novo Testamento…" em `textSecondary` sobre `backgroundElement`: 4,12 no sépia. Papel `search` num botão que abre outra tela. | 97-102 | média | BV, TB | Cor (C1). Papel `button` com rótulo "Buscar no Novo Testamento" (o `search` pode fazer o TalkBack anunciar "campo de pesquisa" e a pessoa tentar digitar **[validar]**). |
| I6 | Nome do marco (✦ 1 semana) em cor de marco: 1,97–3,78 no claro e sépia (tabela de marcos). | 148-152 | **alta** | BV | C2: texto do marco em `theme.text`; a cor do marco fica só na borda e no "✦". |
| I7 | Chips de tema com ~36 dp de altura. | 273-277 | média | MO | `minHeight: 48` (ou `paddingVertical: 14`). |
| I8 | Título "PARA MOMENTOS DE…" e nomes dos grupos não são cabeçalhos. | 172, 220 | baixa | TB | `accessibilityRole="header"` no "PARA MOMENTOS DE…". Os grupos já são botões com estado expandido (bom). |
| I9 | Emoji 🔥 é lido como "fogo" se o foco chegar nele (o cartão tem rótulo próprio, então hoje não chega). | 143 | — | — | Nada a fazer (o rótulo do cartão, linha 122, está bom). |

#### Grade de capítulos — `src/app/[livro]/index.tsx`

| # | Problema | Linha | Grav. | Afeta | Correção sugerida |
|---|---|---|---|---|---|
| G1 | Marcar/desmarcar lido só segurando; o texto de ajuda diz "segure um capítulo", mas o TalkBack não oferece a ação. | 36, 51 | média | TB, MO | Ação acessível "Marcar como lido"/"Desmarcar como lido" (como I1). A alternativa no fim do capítulo continua existindo. |
| G2 | Células com tamanho **fixo** 56×56 dp: com a letra do sistema em 200%, "28 ✓" (14 px negrito → 28 px) passa de 56 dp de largura e quebra ou corta **[validar]**. | 53, 72-78 | média | LG | `minWidth: 56, minHeight: 56, paddingHorizontal: 4` em vez de `width/height`. |
| G3 | Células sem `accessibilityRole`. | 43-45 | baixa | TB | `accessibilityRole="button"`. O rótulo atual ("Capítulo 5, lido") está bom. |

#### Ajustes — `src/app/ajustes.tsx` e `src/components/seletor-segmentado.tsx`

| # | Problema | Linha | Grav. | Afeta | Correção sugerida |
|---|---|---|---|---|---|
| A1 | `SeletorSegmentado`: as opções não têm papel nem estado. O TalkBack lê "Claro", "Sépia"… sem dizer qual está escolhida; a escolha só aparece pela cor. Afeta Tema, Fonte, Versículos, Alinhamento, Lembrete e Compartilhar. | seletor 23-32 | **alta** | TB | Em cada opção: `accessibilityRole="radio"`, `accessibilityState={{ checked: ativa }}`. No contêiner: `accessibilityRole="radiogroup"` e uma prop nova `rotulo` (ex.: "Tema") como `accessibilityLabel`. |
| A2 | Opções do seletor com ~36 dp de altura (8+20+8). | seletor 46-51 | média | MO | `minHeight: 48, justifyContent: 'center'`. |
| A3 | Opções do seletor em `textSecondary` sobre `backgroundElement`: 4,12 no sépia. | seletor 29 | média | BV | C1. |
| A4 | Com a letra do sistema em 200%, 4 opções lado a lado ("Sistema", "Claro", "Sépia", "Escuro") em 14 px → 28 px não cabem em ~75 dp cada; palavras podem quebrar no meio ou cortar **[validar]**. | 62 | média | LG | Se não couber: quando `PixelRatio.getFontScale() > 1.3`, o seletor vira coluna (`flexDirection: 'column'`). |
| A5 | Tamanho da letra: o número (ex.: "19") é lido solto, sem contexto; depois de tocar A+ nada é anunciado; o botão desativado não informa o estado. | 67-71, 214-230 | média | TB | Rótulo "Aumentar letra"/"Diminuir letra" (hoje "fonte"), `accessibilityState={{ disabled: desativado }}`, e anunciar "Letra 20" depois de mudar. No número: rótulo "Tamanho da letra: 19". |
| A6 | "A+" e "A−" com `fontSize` 22/15 e `lineHeight` 20 herdado: o "A+" pode cortar em cima; caixa fixa 56×48 com letra do sistema em 200% (44 px) fica no limite **[validar]**. Mesmo caso nos botões "−"/"+" do lembrete. | 225, 207, 237-243 | baixa | LG | `lineHeight: 28` e `minWidth`/`minHeight` em vez de `width`/`height`. |
| A7 | Títulos de seção (TEMA, TAMANHO DA LETRA, FONTE…) não são cabeçalhos. | 59-92, 114, 174 | baixa | TB | `accessibilityRole="header"`. |
| A8 | Botões "Compartilhar o app", "Avaliar na Play Store" e "Sobre…" sem papel. | 127-142 | baixa | TB | `accessibilityRole="button"`; "Avaliar" com dica "Abre a Play Store". |
| A9 | Prévia usa o número de 12 px fixo (mesma regra de L2). | 105, 108, 244 | média | LG | Mesma fórmula da seção 2.2, para a prévia mostrar o que a leitura mostra. |
| A10 | Horário do lembrete ("21:00", 32 px) lido como "21:00" — ok. Botões − e + com rótulo, sem papel. | 184-188 | baixa | TB | `accessibilityRole="button"` e anunciar o novo horário. |

#### Busca — `src/app/busca.tsx`

| # | Problema | Linha | Grav. | Afeta | Correção sugerida |
|---|---|---|---|---|---|
| B1 | Campo sem `accessibilityLabel` (só o placeholder "Palavra ou frase", que o Android lê como dica). | 61-70 | média | TB | `accessibilityLabel="Buscar no Novo Testamento"`. |
| B2 | Quantidade de resultados ("12 versículos", "Nenhum versículo encontrado.") não é anunciada ao digitar. | 71-79 | média | TB | `accessibilityLiveRegion="polite"` no texto da contagem. |
| B3 | Referências "Mateus 5:3" podem ser lidas como horário ("cinco e três") **[validar]**. | 99-101 | média | TB | Rótulo do item: "Mateus, capítulo 5, versículo 3. <texto>" e `accessibilityRole="button"`. |
| B4 | Trecho encontrado destacado só pelo fundo `selecao` (1,13 no claro). | 127 | baixa | BV | Destaque também em negrito (`fontWeight` da família certa: `fonteLeitura.titulo`). |
| B5 | Texto do resultado em 16 px fixo, não acompanha a letra escolhida nos Ajustes (só a do sistema). | 152 | baixa | LG | Usar `Math.max(fonte - 2, 15)`, como a tela de tema. |

#### Tema — `src/app/tema/[id].tsx`

| # | Problema | Linha | Grav. | Afeta | Correção sugerida |
|---|---|---|---|---|---|
| T1 | Referência ("João 16:33") em `textSecondary` sobre o cartão: 4,12 no sépia; pode ser lida como horário. | 64-66 | média | BV, TB | C1; rótulo do cartão "João, capítulo 16, versículo 33. <texto>. Toque para ler o capítulo" e `accessibilityRole="button"`. |

#### Sua leitura — `src/app/ofensiva.tsx`

| # | Problema | Linha | Grav. | Afeta | Correção sugerida |
|---|---|---|---|---|---|
| O1 | Calendário: cada dia tem rótulo com a data ISO ("2026-12-21, com leitura") — o TalkBack lê os números e traços. São 35 dias + 7 letras de cabeçalho ("D S T Q Q S S"), cada um focável. | 137-164, 149 | média | TB | Rótulo "21 de dezembro, com leitura, hoje"; esconder as letras do cabeçalho (`importantForAccessibility="no"`); opcional: um resumo antes ("Nas últimas 5 semanas, você leu em 18 dias"). |
| O2 | "Leu neste dia" só pela cor verde (`lido` 1,21 contra o fundo) e negrito. | 152-158 | baixa | BV | Pôr um ponto ou "✓" pequeno abaixo do número nos dias com leitura. |
| O3 | Cartão do topo: 🔥, "12", "DIAS SEGUIDOS", marco, status e recorde são 6 itens soltos para o TalkBack. | 62-83 | baixa | TB | `accessible` no cartão com rótulo único: "12 dias seguidos. Marco: 1 semana. Leitura de hoje feita. Recorde: 30 dias." |
| O4 | Nomes dos marcos em cor de marco (falham no claro e no sépia; ver tabela) e marcos não conquistados a 55% de opacidade (1,99–2,82). | 73, 91, 111-124 | **alta** | BV | C2 (texto em `theme.text`, cor só na borda); não conquistado: texto em `textSecondary` sem opacidade, borda tracejada ou sem borda. |
| O5 | Títulos de seção não são cabeçalhos. | 85-180 | baixa | TB | `accessibilityRole="header"`. |
| O6 | Dia de 38 dp fixo; com letra do sistema em 200% o número (28 px) fica no limite **[validar]**. Não é tocável, então não há problema de alvo. | 200, 234-240 | baixa | LG | `minWidth`/`minHeight` em vez de tamanho fixo. |

#### Sobre — `src/app/sobre.tsx`

| # | Problema | Linha | Grav. | Afeta | Correção sugerida |
|---|---|---|---|---|---|
| S1 | Links são `<Text onPress>` sem `accessibilityRole="link"`; alvo de 24 dp de altura. | 8-14 | baixa | TB, MO | `accessibilityRole="link"` e `paddingVertical: 12`. |

#### Geral — `src/app/_layout.tsx` e `src/components/`

| # | Problema | Linha | Grav. | Afeta | Correção sugerida |
|---|---|---|---|---|---|
| X1 | Nenhum `allowFontScaling={false}` nem `maxFontSizeMultiplier` no projeto: **todo texto acompanha a letra do sistema** (bom — não mudar). O risco são as caixas de tamanho fixo (G2, A6, O6) e o cabeçalho. | — | — | LG | Manter. Trocar `width`/`height` fixos por `minWidth`/`minHeight`. |
| X2 | Cabeçalho: título longo ("1 Tessalonicenses 5 ▾", 18 px) + "Aa" com letra do sistema em 200% (36 px) pode cortar ou empurrar o "Aa" **[validar]**. | `[cap].tsx:180`, `_layout.tsx:50-54` | média | LG | Se cortar: `numberOfLines={1}` + `adjustsFontSizeToFit` só no título do topo, ou nome abreviado ("1 Ts 5") quando `getFontScale() > 1.5`. |
| X3 | "Aa" do cabeçalho: tem rótulo, sem papel. | `_layout.tsx:50` | baixa | TB | `accessibilityRole="button"` — **sem** mudar estilo nem estado do `BotaoAjustes` (nota do `PROJETO.md`, 19/11). |
| X4 | `BarraProgresso` é decorativa e o texto ao lado já diz o número (ok). | `barra-progresso.tsx` | — | — | Nada. |

### 1.3 Correções de cor propostas

- **C1 — `textSecondary`:** sépia **#7A6650 → #665340** (6,20 no fundo, 5,51 no cartão,
  4,79 pressionado, 4,87 no versículo selecionado); escuro **#A0A4AA → #B0B4BA** (9,00 /
  7,64 / 6,28 / 4,88). Claro fica como está (mínimo 4,55). Muda só o tom, não a
  aparência geral dos temas.
- **C2 — marcos:** texto dos marcos sempre em `theme.text` (ou `textSecondary` se não
  conquistado); a cor do marco fica na borda e no símbolo "✦", que são enfeite (a
  informação está no texto). Evita criar 12 cores × 3 temas.
- **C3 —** tirar o `opacity: 0.85` do "Continuar lendo" (`index.tsx:110`).

### 1.4 Lista priorizada

1. **L1** seleção de versículo pelo TalkBack (seção 2.1) — alta, a maior lacuna.
2. **L2/L3/A9** número do versículo proporcional e com contraste (seção 2.2) — alta, público de letra grande.
3. **A1** seletor de Ajustes sem estado para o TalkBack — alta, todo ajuste depende dele.
4. **L7** título da leitura não diz o capítulo — alta, uma linha de código.
5. **L5** barra do versículo sem papel e "✕" sem rótulo — alta, uma linha.
6. **I6/O4** nomes dos marcos sem contraste (C2) — alta para BV, mudança pequena.
7. **C1/C3** `textSecondary` do sépia e do escuro e opacidade 0,85 — média, troca de 3 valores.
8. **L12, B2, L9** anúncios (avisos, contagem da busca, troca de capítulo) — média.
9. **I1, G1** ações acessíveis para "segurar" — média.
10. **L10** esconder páginas vizinhas do TalkBack — média.
11. **A2, L6, I7, L8** alvos de 48 dp — média.
12. **G2, A4, A6, O6, X2** caixas fixas com letra do sistema grande — média, depende do aparelho.
13. **O1, O3, B1, B3, T1, I2, I3, A5** rótulos melhores — média/baixa.
14. Papéis de cabeçalho e botão restantes (L13, L14, I8, A7, A8, A10, O5, S1, X3) — baixa.
15. **L11** botão "Capítulo anterior" — precisa de OK do usuário (muda a tela).

---

## 2. Especificações

### 2.1 Seleção de versículo acessível (tela de leitura)

**Objetivo.** Quem usa TalkBack consegue ouvir o capítulo versículo por versículo,
saber em que versículo está, selecionar um ou vários e usar Copiar, Compartilhar e
Pesquisar — as mesmas ações de quem enxerga. Quem não usa TalkBack não percebe
nenhuma mudança, exceto as melhorias de rótulo e tamanho.

**O que existe hoje (conferido em `src/app/[livro]/[cap].tsx`).**
- Tocar num versículo alterna a seleção (`alternar`, linha 139); dá para selecionar vários.
- Com 1+ selecionados aparece a barra (linhas 255-272): **Copiar** (texto + "— Livro
  cap:v (BLIVRE)", `montarCitacao` em `src/lib/citacao.ts`), **Compartilhar** (o mesmo
  + assinatura com link da loja, se ligado nos Ajustes), **Pesquisar** (abre o Google no
  navegador com "Livro cap:v") e **✕** (limpa).
- Vindo da busca ou de um tema (`?v=N`), a página rola até o versículo
  (`aoMedirLinhas`, 343-358, que depende do capítulo ser um único `<Text>`) e o destaca por 3 s.
- Trocar de capítulo limpa a seleção (linha 99).
- Não existe destaque permanente, favorito nem nota (adiado no `PROJETO.md`).

**Como deve funcionar.**

Dois jeitos de desenhar o capítulo, escolhidos automaticamente:

| | **Modo bloco** (atual) | **Modo por versículo** (novo) |
|---|---|---|
| Quando | Leitor de tela desligado **e** diagramação "Parágrafo" | Leitor de tela ligado, **ou** diagramação "Um por linha" |
| Estrutura | Um `<Text>` com versículos aninhados (como hoje) | Um componente `Versiculo` (um `<Text>` próprio) por versículo, empilhados |
| Por que | Mantém o parágrafo corrido, que não dá para fazer com blocos separados | Cada versículo vira um item focável e um alvo de toque inteiro |

- Detectar o leitor de tela com `AccessibilityInfo.isScreenReaderEnabled()` e o evento
  `'screenReaderChanged'` (hook `useLeitorDeTela()` em `src/hooks/`). Sem biblioteca nova.
- Usar o modo por versículo também no "Um por linha" faz o caminho novo ser usado por
  quem enxerga, que é quem relata problemas — e o visual do "Um por linha" já é um
  versículo por linha. Recomendo assim; se o desenvolvedor preferir menos risco na
  1.5.0, o modo por versículo pode valer só com leitor de tela.
- Com TalkBack ligado, o capítulo aparece como "Um por linha" mesmo que a preferência
  seja "Parágrafo" (a preferência não é alterada; volta ao normal ao desligar o
  TalkBack). Texto em Ajustes não muda.

**Cada versículo no modo por versículo.**
- `accessible`, `accessibilityLabel`: `Versículo ${n}. ${texto sem colchetes}`
  (`semColchetes` de `src/lib/busca.ts`; o itálico dos acréscimos é só visual).
- `accessibilityState={{ selected: marcado }}`.
- `accessibilityActions={[{ name: 'activate', label: marcado ? 'desmarcar' : 'selecionar' }]}`
  e `onAccessibilityAction` → `onToque(n)`. Sem `accessibilityRole="button"` (o "botão"
  repetido em 80 versículos cansa; a ação já diz o que o toque faz).
- `onPress` → `onToque(n)` (igual a hoje).
- Visual: número + texto como hoje; selecionado = fundo `selecao` **e** traço de 3 px à
  esquerda em `theme.tint` (resolve L4 sem depender só da cor).

**O que o TalkBack anuncia (exemplo em Mateus 5).**
1. Ao abrir: "Mateus 5. Escolher capítulo, botão" (L7) → depois "Mateus 5, título" (L14).
2. Deslizando: "Versículo 1. Vendo a multidão… Toque duas vezes para selecionar."
   (o texto exato é o da BLIVRE).
3. Ao tocar duas vezes: estado "selecionado" e o anúncio
   `announceForAccessibility("Versículo 3 selecionado. Opções no fim da tela.")`;
   com mais de um: "3 versículos selecionados".
4. Ao desmarcar o último: "Seleção limpa".
5. Barra: "Copiar, botão", "Compartilhar, botão", "Pesquisar, botão", "Limpar seleção,
   botão". A barra fica no fim da ordem de foco (ordem natural); o anúncio do item 3
   avisa onde ela está, e o TalkBack tem gesto para ir ao último item da tela.
   **[Validar no aparelho se isso é prático. Se não for: depois de selecionar o
   primeiro versículo, mover o foco para "Copiar" com `setAccessibilityFocus`.]**
6. Depois de Copiar: "Copiado" (região viva, L12).
7. Vindo da busca (`?v=N`): rolar até o versículo pelo `onLayout` dele (mais simples e
   exato que `aoMedirLinhas`) e pôr o foco nele com `AccessibilityInfo.setAccessibilityFocus`
   — o TalkBack lê "Versículo N…" direto.

**Sem leitor de tela, no modo "Parágrafo".** Nada muda no comportamento: tocar
seleciona, a barra aparece. Ganham: barra com alvos de 48 dp (L6), número
proporcional (2.2), traço à esquerda não se aplica (texto corrido; fica só o fundo).

**Desempenho.**
- Pior caso: Lucas 1, 80 versículos, ~7,4 mil caracteres (depois Mt 26: 75 vers., 8 mil
  car.). Hoje o capítulo é um único `TextView` nativo com trechos; no modo por
  versículo vira ~80 `TextView`s por página. A FlatList mantém até 3 páginas
  (`windowSize={3}`): até ~240 views.
- Regras para não travar:
  1. Modo por versículo **só na página atual**; as páginas vizinhas continuam em modo
     bloco (estão escondidas do TalkBack por L10 e quase fora da tela).
  2. `Versiculo` com `React.memo`; props só `numero`, `texto`, `marcado`, `destacado`
     e um `onToque` estável (`useCallback`). Selecionar um versículo re-renderiza 1
     componente, não 80.
  3. Trocar `selecionados={cap === capitulo ? selecionados : []}` (linha 215) por uma
     constante `VAZIO` fora do componente (o `[]` novo a cada render derruba o memo).
  4. `separarAcrescimos` calculado uma vez por capítulo (`useMemo`).
- Meta: abrir Lucas 1 com TalkBack em menos de ~300 ms e selecionar sem atraso
  perceptível num aparelho de entrada **[medir no aparelho]**. Se não bater, plano B:
  `FlatList` vertical de versículos dentro da página (virtualizada).

**Estados.**
- Nenhum selecionado: sem barra.
- 1 ou mais: barra com 4 botões; no topo da barra, a referência do que está
  selecionado ("Mateus 5:3-4", com `faixaDeVersiculos`) — reforço visual de L4.
- Aviso (Copiado etc.): como hoje, mas anunciado. Com TalkBack, manter 4 s em vez de 1,8 s.
- Destaque vindo da busca: 3 s como hoje; com TalkBack, o foco no versículo basta.
- Troca de capítulo: limpa a seleção (como hoje) e anuncia o novo capítulo (L9).
- Primeira vez: sem tutorial; a dica do TalkBack ("toque duas vezes para selecionar") explica.
- Erro: não há (tudo local). Se `Share.share` falhar, nada muda (como hoje).

**O que fica de fora.**
- Destaques, favoritos e notas (adiado até algum usuário pedir).
- Selecionar intervalo arrastando ou "do 3 ao 10" num passo.
- "Ir para o versículo N" (campo de número) — candidato a uma versão futura.
- Ler o capítulo em voz alta pelo app (é a função "ouvir o capítulo", ainda sem decisão).
- Mudar o texto copiado/compartilhado (`citacao.ts` não muda).
- Seleção por palavra dentro do versículo.

### 2.2 Número do versículo proporcional à letra

**Hoje (confirmado):** `styles.numero = { fontSize: 12, fontWeight: 700 }` em
`src/app/[livro]/[cap].tsx:435-438` e em `src/app/ajustes.tsx:244` (prévia). A letra do
texto vai de 14 a 32 (`FONTE_MIN`/`FONTE_MAX` em `src/lib/preferencias.tsx:12-13`,
padrão 19). O número em 12 px é 63% do texto no padrão e 37% na letra 32.

**Regra sugerida:** `tamanhoNumero = Math.max(12, Math.round(fonte * 0.7))`

| Letra do texto | 14 | 16 | 19 (padrão) | 22 | 24 | 28 | 32 |
|---|---|---|---|---|---|---|---|
| Número hoje | 12 | 12 | 12 | 12 | 12 | 12 | 12 |
| Número novo | 12 | 12 | 13 | 15 | 17 | 20 | 22 |

- 70% mantém o número claramente secundário (não compete com o texto) e cresce junto.
- Continua negrito e `textSecondary` (com a cor corrigida em C1, passa 4,5:1 também no
  versículo selecionado).
- A letra do sistema multiplica os dois igualmente (nada a fazer).
- Calcular em um só lugar (ex.: função em `src/constants/theme.ts` ou no
  `useFonteLeitura`) e usar na leitura e na prévia dos Ajustes.
- Não muda o cálculo de `aoMedirLinhas` (ele conta caracteres, não tamanho).
- No modo por versículo, o número não é lido à parte (já está no rótulo "Versículo N").

---

## 3. Para o desenvolvedor

### Ordem recomendada para a 1.5.0

Do mais barato e seguro para o maior; cada passo pode ir num commit separado.

1. **Cores** (`theme.ts`: C1; `index.tsx:110`: C3; marcos C2 em `index.tsx:149` e
   `ofensiva.tsx:73,91,119-122`). Minutos; sem risco.
2. **Número proporcional** (2.2) na leitura e na prévia.
3. **Rótulos, papéis e estados de uma linha:** L5, L7, L13, L14, A1 (seletor), A5, A7,
   A8, B1, B3, T1, I2, I3, I5, O1, O3, O5, S1, X3. Não mexer no estilo do `BotaoAjustes`.
4. **Anúncios:** L9, L12, B2.
5. **Ações acessíveis para segurar:** I1, G1.
6. **Alvos de 48 dp e caixas fixas:** L6, L8, A2, I7, G2, A6, O6.
7. **Seleção de versículo** (2.1): hook `useLeitorDeTela`, componente `Versiculo`,
   modo por versículo só na página atual, L10, rolagem/foco do `?v=N`. É o maior; se
   atrasar, a 1.5.0 pode sair com 1–6 e a seleção na 1.5.1.
8. **L11** (botão "Capítulo anterior"): só depois do OK do usuário.

Nada disso adiciona biblioteca, permissão ou internet. Funções anunciáveis na loja
("funciona com TalkBack") passam pelo diretor-marketing **depois** da validação no
aparelho.

### O que validar num celular real

O código não basta para confirmar:

1. **TalkBack na leitura hoje** (antes da mudança): o capítulo é lido como bloco único?
   Tocar duas vezes seleciona qual versículo? (confirma L1.)
2. **TalkBack depois da mudança:** ler Lucas 1 inteiro deslizando; selecionar 2
   versículos; chegar na barra; Copiar e colar em outro app; Compartilhar; voltar da
   busca com `?v=N` e conferir se o foco cai no versículo.
3. Como o TalkBack lê "Mateus 5:3" e "✕" (B3, L5).
4. Foco passando para o capítulo vizinho (L10) e deslize com dois dedos entre capítulos.
5. **Letra do sistema no máximo** (Configurações › Tela › Tamanho da fonte, e "Tamanho
   da exibição" no máximo) com a letra do app em 32: cabeçalho da leitura com
   "1 Tessalonicenses" (X2), seletor de 4 opções (A4), grade de capítulos "28 ✓" (G2),
   botões A−/A+ (A6), calendário (O6).
6. Contraste nos três temas sob sol/brilho baixo, com uma pessoa idosa se possível:
   marcos, número do versículo selecionado, sépia.
7. **Desempenho** em aparelho de entrada: abrir Lucas 1 e Mateus 26 com TalkBack;
   selecionar e desmarcar rápido; deslizar entre capítulos.
8. Acesso por Switch (Acesso com interruptor), se houver como: selecionar um versículo.
