# Dono dos arquivos

Cada arquivo tem um dono. Para mudar arquivo de outro dono, peça a ele pelo md do desenvolvedor.

| Arquivos | Dono |
|---|---|
| `src/app/`, `src/components/`, `src/constants/`, `app.json`, `eas.json` | desenvolvedor |
| `src/lib/` | desenvolvedor (o engenheiro-qualidade pode extrair lógica pura para testar, sem mudar comportamento) |
| `testes/`, `scripts/conferir-*`, `scripts` do `package.json`, `docs/checklist-lancamento.md` | engenheiro-qualidade |
| `scripts/conferir-privacidade.mjs`, `testes/privacidade.test.ts`, `.claude/privado/` | seguranca-informacao |
| `docs/acessibilidade.md` e especificações de funções em `docs/` | designer-ux-acessibilidade |
| `docs/equipe-produto.md`, `README.md`, `AGENTS.md`, `.claude/equipe/README.md` | desenvolvedor |
| `.claude/equipe/<agente>.md` | o próprio agente (o desenvolvedor escreve as tarefas) |
| `PROJETO.md` | desenvolvedor e diretor-marketing (cada um na sua seção) |
| `docs/marketing.md`, `docs/loja-textos.md`, `docs/divulgacao.md`, `docs/roteiros-videos.md`, `docs/mensagens-comunidades.md`, `docs/pauta-*` | diretor-marketing |
| `.claude/regras/`, `.claude/agents/` | usuário (mudanças só com OK dele) |
