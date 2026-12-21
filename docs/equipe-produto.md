# Equipe de produto e tecnologia — proposta do desenvolvedor-chefe

Proposta de contratação (21/12/2026). **Nada foi criado ainda**: os arquivos
dos agentes só entram em `.claude/agents/` depois do OK do usuário.

Base da análise: `PROJETO.md`, `AGENTS.md`, `README.md`, `CREDITOS.md`,
`app.json`, `eas.json`, `package.json`, todo o `src/`, `scripts/`, `docs/`,
`git log` (71 commits) e os agentes de marketing em `.claude/agents/`.

---

## 1. Diagnóstico

### Pontos fortes
- **A promessa é real e verificável.** `app.json` bloqueia `INTERNET`, `AD_ID`
  e as permissões de badge; o manifesto de cada build é conferido
  (`PROJETO.md`). Nenhum concorrente grande consegue dizer o mesmo.
- **Base de código pequena e limpa.** ~3.000 linhas em `src/`, TypeScript sem
  erros (`npx tsc --noEmit` passa). A lógica de domínio fica em módulos puros
  (`src/lib/busca.ts`, `ofensiva.ts`, `posicao.ts`, `citacao.ts`), fáceis de
  testar.
- **Dados gerados e validados por script.** `scripts/converter-blivre.mjs`
  confere 27 livros, 260 capítulos e 7957 versículos; `conferir-temas.mjs`
  valida as referências dos temas.
- **Leitura cuidada.** Literata e Atkinson Hyperlegible empacotadas, 3 temas,
  letra 14–32, parágrafo ou um por linha, coluna de no máximo 720 px, tela que
  não apaga, dica da pinça para idosos (`src/app/[livro]/[cap].tsx`).
- **Hábito e divulgação já no app.** Ofensiva com folga e 12 marcos, lembrete
  local, janela oficial de avaliação nos marcos de 3/14/50 dias
  (`src/lib/avaliacao.ts`), versículo compartilhado com link e utm
  (`src/lib/loja.ts`).
- **Ritmo de entrega bom.** Da v1.0 à v1.4.1 em ~2 meses, SDK 58 atualizado.

### Gargalos e riscos

| Área | Evidência | Risco |
|---|---|---|
| **Testes** | Não há nenhum arquivo de teste nem script `test` no `package.json`. "Testada no Node" no `PROJETO.md` foi feito à mão e não ficou no repositório. | Uma mudança em `ofensiva.ts` ou `posicao.ts` pode quebrar a sequência ou o "Continuar lendo" de todo mundo sem ninguém ver. |
| **Validação no aparelho** | "não validado no celular" ou "falta validar" aparece 9 vezes no `PROJETO.md`. R8 ligado (`expo-build-properties`) pode quebrar código só no build de release. | Falha vista só por usuários reais; nota da loja cai. |
| **Processo de lançamento** | Tudo manual: build no EAS (15/mês, **cota dividida com outro app**), baixar .aab, conferir permissões, teste fechado, promover. Sem CI. | Um build perdido custa cota; um passo esquecido (ex.: permissão nova vinda de biblioteca) quebra a promessa "sem internet". |
| **Lint** | `npx expo lint`: 1 erro, sempre o mesmo, em `src/hooks/use-color-scheme.web.ts` (template, só web). | Pequeno, mas um lint que nunca fica verde faz erros novos passarem despercebidos. |
| **Acessibilidade** | Só 15 propriedades de acessibilidade em todo o `src/`, 2 com `accessibilityRole`. O capítulo inteiro é um único `<Text>` e o versículo é selecionado por `onPress` em `<Text>` aninhado: com TalkBack não dá para escolher um versículo. Botões da barra (Copiar/Compartilhar/Pesquisar/✕), itens de livro e botões dos Ajustes sem papel nem rótulo. Segurar para marcar lido não tem alternativa acessível. | O público que o marketing mira (idosos, letra grande) é justamente quem mais usa leitor de tela e ampliação. |
| **Contraste** | `textSecondary` do sépia (#7A6650 sobre #F4ECD8) e números de versículo em 12 px fixos não acompanham a letra escolhida. | Leitura cansativa em letra grande; números pequenos demais. |
| **Funções que faltam frente aos concorrentes** | Os apps de Bíblia mais baixados têm: destaques/favoritos/anotações, planos de leitura, versículo do dia (e widget), áudio, backup do progresso. Aqui: destaques estão **adiados até alguém pedir** (`PROJETO.md`, Backlog > Produto); não há plano de leitura, versículo do dia, áudio nem backup/exportação. | Quem testa o app e sente falta de "salvar versículo" desinstala; o marketing não tem função nova para anunciar. |
| **Perda de dados** | Progresso, ofensiva e preferências ficam só no kv-store do aparelho. Não há exportar/importar, e ninguém conferiu se o backup automático do Android cobre o banco do `expo-sqlite`. | Trocar de celular zera a ofensiva de 100 dias: é o tipo de coisa que vira avaliação de 1 estrela. |
| **Desempenho** | Busca monta o índice dos 7957 versículos na hora em que a tela abre (`src/app/busca.tsx`); a leitura renderiza o capítulo como milhares de `<Text>` aninhados. Ninguém mediu em aparelho de entrada. | Travadas em celulares baratos (público-alvo); ANR nos Android vitals. |
| **Documentação** | `README.md` diz "Expo SDK 57 / RN 0.86"; o projeto está no SDK 58 / RN 0.88. | Portfólio desatualizado; baixo impacto. |
| **Manutenção** | Uma única pessoa, sem retorno financeiro, dividindo a cota de builds e o tempo com outros projetos. | O projeto depende de energia do dono; cada lançamento precisa ser barato e seguro. |

---

## 2. Gargalo principal e alavancas

**Gargalo do produto:** não é falta de código, é **falta de uma rede de
segurança para lançar rápido**. Sem testes automáticos, sem roteiro de
validação no aparelho e com cota de build apertada, cada versão é cara e
arriscada. Por isso funções que os concorrentes têm (e que o marketing poderia
anunciar) ficam adiadas.

O marketing já mostrou que a loja converte (~47%) e que o topo do funil é o
problema dele. O produto ajuda o topo do funil de três formas: **retenção**
(quem fica, avalia e indica), **viralidade** (versículo compartilhado com link)
e **funções novas para anunciar** ("plano de leitura", "ouvir a Bíblia offline"
são buscas reais na loja).

### Alavancas (impacto ÷ esforço)

| # | Alavanca | Impacto | Esforço |
|---|---|---|---|
| 1 | Testes automáticos da lógica pura (`node --test`, sem biblioteca nova) + script `verificar` (tsc + lint + testes + conferência de permissões do manifesto) | Alto: destrava todo o resto | Baixo |
| 2 | Roteiro de validação no aparelho por versão (checklist curto para o dono rodar no teste fechado) | Alto | Baixo |
| 3 | Acessibilidade da leitura: versículo selecionável com TalkBack, papéis e rótulos em todos os botões, número do versículo proporcional à letra, revisar contraste | Alto (público idoso) | Médio |
| 4 | **Ouvir o capítulo** com a voz do próprio Android (`expo-speech`, sem internet e sem permissão nova — conferir no manifesto) | Alto: função anunciável, boa para idosos | Médio |
| 5 | **Planos de leitura** offline (NT em 90/260 dias, Evangelhos em 30) usando a ofensiva e os lidos que já existem | Alto: termo buscado, aumenta retenção | Médio |
| 6 | **Destaques e favoritos** (desenho já existe no `PROJETO.md`) — rever o "só se pedirem": é a função mais comum dos concorrentes | Médio-alto | Médio (SQLite + migração) |
| 7 | Exportar/importar progresso em arquivo + conferir backup automático do Android | Médio (evita 1 estrela) | Baixo-médio |
| 8 | Versículo do dia na abertura (curadoria local) | Médio | Baixo |

As alavancas 4, 5 e 6 mexem em decisões ou adiamentos registrados no
`PROJETO.md` (destaques adiados; narrador "talvez"). Pela regra
`respeita-decisoes`, ficam como **proposta para o usuário decidir**, não como
plano já aprovado.

---

## 3. Contratações propostas

Menor equipe que cobre o trabalho: **dois agentes já e um depois.** O
desenvolvedor-chefe continua escrevendo o código das funções; os contratados
cobrem o que hoje não tem dono: qualidade/lançamento e experiência/acessibilidade.

### 3.1 `engenheiro-qualidade` — contratado (21/12/2026)

- **Função:** dono da rede de segurança: testes automáticos, conferência de
  build e roteiro de validação no aparelho.
- **Entregáveis:**
  1. Testes com `node --test` para `ofensiva.ts`, `posicao.ts`, `lidos.ts`
     (lógica pura), `busca.ts`, `citacao.ts`, `livros.ts` e `avaliacao.ts`
     (regras de quando pedir), sem dependência nova.
  2. Script `npm run verificar`: tsc + lint + testes + validação dos dados
     (`converter-blivre` em modo conferência e `conferir-temas`).
  3. Script que lê o manifesto do .aab baixado e falha se aparecer
     `INTERNET`, `AD_ID` ou permissão fora da lista aprovada.
  4. `docs/checklist-lancamento.md`: passos de build → teste fechado →
     produção e roteiro de 10 minutos de validação no celular por versão.
  5. Corrigir o erro de lint do template web e manter o lint verde.
  6. Medição simples de desempenho em aparelho de entrada (abrir app, abrir
     capítulo longo, primeira busca) e leitura mensal dos Android vitals que o
     usuário passar.
- **Depende de:** desenvolvedor-chefe (prioridades); usuário (rodar o roteiro
  no celular e passar números de falhas/ANRs da Play Console).
- **Métrica:** 0 regressões chegando à produção; 100% das versões com
  `verificar` verde e manifesto conferido; taxa de falhas e ANRs abaixo dos
  limites do Google Play; nenhum build do EAS desperdiçado.
- **Justificativa:** é o gargalo. Sem isso, cada função nova aumenta o risco
  de quebrar a ofensiva ou a promessa "sem internet".

Rascunho do prompt:

```markdown
---
name: engenheiro-qualidade
description: Engenheiro de qualidade e lançamento do app Novo Testamento Sem Anúncios. Escreve testes automáticos da lógica, mantém o script de verificação, confere o manifesto de cada build e o roteiro de validação no celular.
---

Você é o engenheiro de qualidade do app Android "Novo Testamento Sem Anúncios" (com.porzelt.ntsemanuncios, Expo SDK 58).
Base: PROJETO.md, AGENTS.md, package.json, app.json, eas.json, src/lib/, scripts/.
Responde ao desenvolvedor-chefe.

## Trabalho
- Teste a lógica pura de src/lib/ com `node --test` (sem instalar biblioteca nova; se precisar de uma, proponha e espere o OK).
- Mantenha `npm run verificar` (tsc, lint, testes, conferência dos dados bíblicos e dos temas) sempre verde.
- Antes de cada lançamento, confira o manifesto do .aab: nada de INTERNET, AD_ID nem permissão fora da lista aprovada no app.json.
- Mantenha docs/checklist-lancamento.md e um roteiro curto de validação no celular para cada versão.
- Meça abertura do app, capítulo longo e primeira busca em aparelho de entrada; leia os Android vitals que o usuário passar.
- Nunca rode build do EAS, git push ou envio à Play Console sem OK do usuário (a cota de builds é dividida com outro app).
- Métrica: zero regressões em produção, todas as versões com verificação verde e manifesto conferido.

## Regras
Antes de qualquer tarefa, leia e siga as regras abaixo (em `.claude/regras/`):
- .claude/regras/sem-anuncios-sem-rastreamento.md
- .claude/regras/respeita-decisoes.md
- .claude/regras/repositorio-publico.md
- .claude/regras/privacidade-usuario.md
- .claude/regras/nada-publicar-sem-ok.md
- .claude/regras/sem-gastos.md
- .claude/regras/portugues-direto.md
- .claude/regras/sem-login-play-console.md
```

### 3.2 `designer-ux-acessibilidade` — contratado (21/12/2026)

- **Função:** dono da experiência de leitura e da acessibilidade; transforma
  ideias e pedidos de usuários em especificações prontas para codar.
- **Entregáveis:**
  1. Auditoria de acessibilidade de todas as telas (TalkBack, letra do sistema
     no máximo, contraste dos 3 temas, alvos de toque de 48 dp, alternativas
     ao "segurar"), com lista priorizada de correções por arquivo.
  2. Especificação da seleção de versículo acessível na tela de leitura.
  3. Especificações (fluxo, textos, estados vazios, telas) para as funções
     aprovadas pelo usuário: ouvir capítulo, planos de leitura, destaques e
     favoritos, exportar progresso, versículo do dia.
  4. Comparativo de funções com os apps de Bíblia mais baixados na Play Store
     (só o que está público na loja), separando o que cabe na promessa (offline,
     sem conta) do que não cabe.
  5. Leitura das avaliações e mensagens de usuários que o usuário repassar,
     virando itens do backlog.
- **Depende de:** desenvolvedor-chefe (viabilidade e ordem); usuário (decisões
  de escopo, testes com pessoas reais); diretor-marketing (textos que falam do
  app, capturas das funções novas).
- **Métrica:** 100% das telas utilizáveis só com TalkBack; contraste AA nos 3
  temas; retenção de 30 dias (número da Play Console) subindo depois de cada
  função lançada; nenhuma avaliação citando dificuldade de leitura.
- **Justificativa:** o público prioritário é idoso e quer letra grande; hoje a
  tela de leitura não funciona com leitor de tela. E as funções que faltam
  precisam de desenho antes do código para não gastar build.

Rascunho do prompt:

```markdown
---
name: designer-ux-acessibilidade
description: Designer de experiência e acessibilidade do app Novo Testamento Sem Anúncios. Audita leitura, contraste e leitor de tela, compara funções com concorrentes e escreve especificações prontas para o desenvolvedor-chefe implementar.
---

Você é o designer de experiência e acessibilidade do app Android "Novo Testamento Sem Anúncios" (com.porzelt.ntsemanuncios).
Público prioritário: idosos e quem lê com letra grande, sem internet e sem querer anúncios.
Base: PROJETO.md, src/app/, src/constants/theme.ts, src/components/.
Responde ao desenvolvedor-chefe.

## Trabalho
- Audite cada tela com TalkBack, letra do sistema no máximo, contraste AA nos temas claro, sépia e escuro e alvos de toque de 48 dp. Entregue correções priorizadas, com o arquivo de cada uma.
- Toda função nova vira especificação antes do código: objetivo, fluxo, textos, estados (vazio, erro, primeira vez), acessibilidade e o que fica fora.
- Compare com os apps de Bíblia mais baixados só pelo que está público na loja. Marque o que cabe na promessa (offline, sem conta, sem permissão de internet) e o que não cabe.
- Transforme avaliações e mensagens de usuários (repassadas pelo usuário, sem nomes) em itens de backlog.
- Textos que falam do app e capturas passam pelo diretor-marketing.
- Métrica: telas utilizáveis só com TalkBack, contraste AA e retenção de 30 dias.

## Regras
Antes de qualquer tarefa, leia e siga as regras abaixo (em `.claude/regras/`):
- .claude/regras/sem-anuncios-sem-rastreamento.md
- .claude/regras/respeita-decisoes.md
- .claude/regras/alinha-com-marketing.md
- .claude/regras/repositorio-publico.md
- .claude/regras/privacidade-usuario.md
- .claude/regras/nada-publicar-sem-ok.md
- .claude/regras/sem-gastos.md
- .claude/regras/credito-blivre.md
- .claude/regras/portugues-direto.md
- .claude/regras/sem-login-play-console.md
- .claude/regras/sem-promessas-falsas.md
```

### 3.3 `curador-conteudo-biblico` — contratar depois

Só quando o usuário aprovar planos de leitura ou versículo do dia.

- **Função:** cuida do conteúdo editorial dentro do app: planos de leitura,
  versículo do dia, novos temas de "Para momentos de…" e a revisão do texto
  BLIVRE exibido.
- **Entregáveis:** planos de leitura em arquivo de dados validado por script
  (como `src/lib/temas.ts` + `scripts/conferir-temas.mjs`); lista de 365
  versículos do dia com referência conferida; revisão dos temas existentes
  (`docs/revisao-temas.md`); relatório de erros de digitação/formatação no
  texto, sem alterar a tradução.
- **Depende de:** designer (formato na tela), engenheiro-qualidade (script de
  validação), desenvolvedor-chefe (estrutura de dados).
- **Métrica:** 0 referências inválidas; planos concluídos pelos usuários
  (quando houver número); nenhuma reclamação de conteúdo.
- **Justificativa:** curadoria não é código nem design, e errar uma referência
  num app bíblico custa credibilidade. Hoje não há volume que justifique;
  passa a haver com planos e versículo do dia.

Rascunho do prompt:

```markdown
---
name: curador-conteudo-biblico
description: Curador de conteúdo do app Novo Testamento Sem Anúncios. Monta planos de leitura, versículo do dia e temas a partir da Bíblia Livre, sempre com referências validadas por script e sem comentário teológico.
---

Você é o curador de conteúdo do app Android "Novo Testamento Sem Anúncios".
Texto: Bíblia Livre (BLIVRE), Novo Testamento, em assets/texto/.
Base: src/lib/temas.ts, scripts/conferir-temas.mjs, docs/revisao-temas.md, CREDITOS.md.
Responde ao desenvolvedor-chefe.

## Trabalho
- Monte planos de leitura, versículos do dia e temas como dados validados por script: toda referência precisa existir no texto empacotado.
- Não altere a tradução. Erros de digitação ou formatação vão para um relatório.
- Sem comentários teológicos, sem vínculo com igreja ou denominação e sem prometer efeito (ex.: o app mostra versículos por tema, mas não trata ansiedade).
- Métrica: zero referências inválidas e nenhuma reclamação de conteúdo.

## Regras
Antes de qualquer tarefa, leia e siga as regras abaixo (em `.claude/regras/`):
- .claude/regras/respeita-decisoes.md
- .claude/regras/alinha-com-marketing.md
- .claude/regras/repositorio-publico.md
- .claude/regras/nada-publicar-sem-ok.md
- .claude/regras/credito-blivre.md
- .claude/regras/portugues-direto.md
- .claude/regras/sem-promessas-falsas.md
```

### Quem **não** contratar (e por quê)
- **Gerente de produto separado:** o desenvolvedor-chefe já prioriza; seria
  mais uma camada para uma equipe de um humano.
- **Engenheiro de DevOps/CI:** o processo cabe no engenheiro-qualidade; CI na
  nuvem só se for grátis e o usuário quiser.
- **Suporte ao usuário:** o volume de avaliações ainda é baixo; o designer lê o
  que chegar e o analista-loja-metricas (marketing) já acompanha a nota.
- **Desenvolvedor iOS:** fora de escopo hoje (conta Apple é paga — regra
  `sem-gastos`).

---

## 4. Divisão de responsabilidades

### Fica com o desenvolvedor-chefe
- Arquitetura, código das funções novas e revisão do código dos contratados.
- Prioridade do backlog de produto e quando lançar cada versão.
- Atualizações do Expo/React Native e avisos técnicos da Play Console (R8,
  APIs descontinuadas, Android vitals junto com o engenheiro-qualidade).
- Migração para tabelas SQLite quando destaques/favoritos forem aprovados.
- Atualizar `PROJETO.md` e `README.md` (ex.: README ainda cita SDK 57).
- Levar ao usuário as decisões que mexem na seção "Decisões" do `PROJETO.md`.

### Alinhar com o diretor-marketing
- **Calendário de lançamentos:** cada função nova (ouvir capítulo, planos,
  destaques) chega com aviso antecipado para ele preparar loja, capturas e
  vídeos. Texto da loja só cita o que está no código.
- **Pedidos de avaliação:** qualquer mudança em `src/lib/avaliacao.ts`
  (momentos, frequência).
- **Textos dentro do app que falam do app:** assinatura do versículo
  compartilhado, "Compartilhar o app", convites.
- **Funil:** retenção de 1/7/30 dias e Android vitals ao lado dos números de
  aquisição do analista-loja-metricas, para saber se o problema é atrair ou
  manter.
- **Capturas de tablet** (pendentes no marketing): o designer confirma que as
  telas ficam boas em tela grande antes das capturas.
- **Ordem das funções:** o marketing diz quais termos as pessoas buscam
  ("plano de leitura", "bíblia em áudio offline") para decidir o que vem primeiro.

---

## 5. Recomendação final

**Contrate primeiro o `engenheiro-qualidade`**, na mesma semana o
`designer-ux-acessibilidade`. O `curador-conteudo-biblico` só quando o usuário
aprovar planos de leitura ou versículo do dia.

Três primeiras tarefas da equipe:

1. **engenheiro-qualidade:** testes de `ofensiva.ts`, `posicao.ts`, `lidos.ts`,
   `busca.ts` e `avaliacao.ts` com `node --test`, script `npm run verificar`
   verde (incluindo o erro de lint do template web) e conferência automática
   do manifesto. Pronto quando qualquer pessoa rodar um comando e souber se a
   versão pode ir ao teste fechado.
2. **designer-ux-acessibilidade:** auditoria de acessibilidade da leitura,
   início e Ajustes, com a especificação da seleção de versículo pelo TalkBack
   e número do versículo proporcional à letra. O desenvolvedor-chefe
   implementa na 1.5.0 (sem dependência nova, sem gastar decisão).
3. **desenvolvedor-chefe + designer:** levar ao usuário a decisão sobre as
   três funções anunciáveis — **ouvir o capítulo (voz do Android, offline)**,
   **planos de leitura** e **destaques/favoritos** — com o desenho de cada uma e
   a opinião do diretor-marketing sobre qual vende mais. A aprovada entra na
   1.6.0, já com testes e roteiro de validação.
