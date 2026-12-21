# Equipe de produto — como funciona

Esta pasta é a memória da equipe de produto e tecnologia do app "Novo Testamento Sem Anúncios". Cada agente lê o seu md antes de trabalhar e o atualiza ao terminar (regra `.claude/regras/le-e-atualiza-seu-md.md`). Ninguém depende da conversa para saber o que fazer.

## Organograma

- **Usuário:** dono do projeto, dá a palavra final, aprova builds, envios e funções novas.
- **diretor-marketing** (sócio): loja, divulgação e a equipe de marketing (analista-loja-metricas, produtor-videos-curtos, relacoes-comunidades). Estado em `docs/marketing.md`.
- **seguranca-informacao:** fiscaliza o que o marketing escreve antes de commit, push ou publicação; pode barrar. Responde direto ao usuário.
- **desenvolvedor** (desenvolvedor-chefe): produto, código, prioridades e lançamentos. Coordena:
  - **engenheiro-qualidade:** testes, verificação, manifesto e checklist de lançamento.
  - **designer-ux-acessibilidade:** acessibilidade, especificações e comparativo com concorrentes.
  - **curador-conteudo-biblico:** ainda não contratado (só se o usuário aprovar planos de leitura ou versículo do dia).

## Arquivos

| Arquivo | Para quê |
|---|---|
| `desenvolvedor.md` | Função, prioridades, backlog e próximos passos do desenvolvedor e da equipe |
| `engenheiro-qualidade.md` | Função, estado e próximos passos do engenheiro |
| `designer-ux-acessibilidade.md` | Função, estado e próximos passos do designer |
| `seguranca-informacao.md` | Função, roteiro da revisão e próximos passos da segurança |
| `../regras/*.md` | Regras: cada agente segue as listadas no seu md |
| `../agents/*.md` | Definição curta de cada agente (aponta para o md daqui) |
| `../../docs/equipe-produto.md` | Proposta original da equipe (diagnóstico e justificativas) |

## Fluxo de uma tarefa

1. O desenvolvedor escreve a tarefa em "Próximos passos" do md do agente (com o que é "pronto").
2. O agente lê o README, as regras e o seu md, faz a tarefa e atualiza o seu md.
3. O desenvolvedor revisa a entrega (regra `passa-pelo-desenvolvedor.md`), registra a decisão no `desenvolvedor.md` e leva ao usuário o que precisa de OK.
4. O que toca loja, avaliações ou textos sobre o app passa pelo diretor-marketing (`alinha-com-marketing.md`).
5. O que o marketing produz passa pelo seguranca-informacao antes de commit, push ou publicação (`seguranca-antes-de-commitar.md`).

## Modelo de md de agente

Função · Regras · Entregáveis permanentes · Métricas · Estado atual · Em andamento · Próximos passos · Decisões e notas · Histórico (mais recente em cima, com data).
