# engenheiro-qualidade

## Função
Dono da rede de segurança: testes automáticos, verificação antes de lançar, conferência do manifesto de cada build, checklist de lançamento e roteiro de validação no celular. Responde ao desenvolvedor.

## Regras
sem-anuncios-sem-rastreamento · respeita-decisoes · repositorio-publico · privacidade-usuario · nada-publicar-sem-ok · sem-build-sem-ok · sem-dependencia-sem-ok · dono-dos-arquivos · le-e-atualiza-seu-md · passa-pelo-desenvolvedor · sem-gastos · portugues-direto · sem-login-play-console

## Entregáveis permanentes
- Testes da lógica de `src/lib/` com `node --test` em `testes/`.
- `npm run verificar` (tsc, lint, testes, conferência dos dados bíblicos e dos temas) sempre verde.
- `scripts/conferir-manifesto.mjs`: falha se o .aab tiver INTERNET, AD_ID ou permissão fora da lista aprovada no `app.json`.
- `docs/checklist-lancamento.md` com o roteiro de 10 minutos de validação no celular.
- Medição de desempenho em aparelho de entrada (abrir o app, capítulo longo, primeira busca) e leitura mensal dos Android vitals que o usuário passar.

## Métricas
Zero regressões em produção; 100% das versões com `verificar` verde e manifesto conferido; falhas e ANRs abaixo dos limites do Google Play; nenhum build do EAS desperdiçado.

## Estado atual (21/12/2026)
Tarefa 1 concluída, aguardando revisão do desenvolvedor. `npm run verificar` verde: 94 testes passando, tsc (app e testes), lint sem erros, texto bíblico igual à fonte e temas em dia. Nada commitado (commit só com OK do usuário).

Comandos:
- `npm run verificar` — tudo (tipos → lint → testes → dados). Pronto para o teste fechado quando sai com código 0.
- `npm test` — só os testes (`node --test` em `testes/**/*.test.ts`).
- `npm run tipos` — `tsc` do app e `tsc -p testes`.
- `npm run conferir-dados` — `converter-blivre.mjs --conferir` e `conferir-temas.mjs --conferir` (não gravam nada).
- `npm run conferir-manifesto -- <arquivo.aab|.apk>` — sai 0 (ok), 1 (permissão proibida/fora da lista) ou 2 (erro de leitura).

## Em andamento
(nada)

## Próximos passos
1. Desenvolvedor revisa a tarefa 1 (arquivos no histórico abaixo) e decide sobre o achado de `capituloSeguinte` (ver notas).
2. Conferir o manifesto do próximo .aab que o usuário baixar. Se aparecer permissão legítima que não está em `APROVADAS_POR_BIBLIOTECA` (`scripts/conferir-manifesto.mjs`), levar ao desenvolvedor/usuário antes de incluir. Primeiro .aab real conferido em 21/12/2026 (1.5.0, 12): reprovado pela permissão de origem da instalação.
3. Rodar o roteiro de 10 minutos (`docs/checklist-lancamento.md`) com o usuário na próxima versão e anotar os tempos (abertura, Mateus 26, primeira busca) como linha de base de desempenho.
4. Quando houver função nova em `src/lib/`, escrever os testes junto (antes do build).

## Decisões e notas
- **Origem da instalação:** `BIND_GET_INSTALL_REFERRER_SERVICE` vem de `expo-notifications` → `expo-application` → `installreferrer`. O app não usa. O usuário mandou bloquear; está em `blockedPermissions` e em `SEMPRE_PROIBIDAS`.
- **Imports do Expo nos testes:** nenhum código de `src/lib/` foi alterado. `testes/registrar.mjs` (carregado com `--import`) usa `module.registerHooks` do Node 24 para resolver `@/` → `src/`, completar `.ts` em imports sem extensão e trocar `expo-sqlite/kv-store`, `expo-store-review` e `@/lib/lembrete` por substitutos em `testes/falsos/`. Os hooks rodam na mesma thread, então o teste importa o substituto (ex.: `./falsos/kv-store` → `limparArmazenamento()`) e vê o mesmo estado que o app. Para um módulo novo do Expo, acrescente em `SUBSTITUTOS`.
- **tsc:** o `tsconfig.json` da raiz exclui `testes/` (os tipos do Node não vazam para o app); `testes/tsconfig.json` estende o da raiz com `types: ["node"]`. Por isso `npm run tipos` roda os dois.
- **Datas nos testes:** `mock.timers` (API Date) para simular dia/hora; `process.env.TZ` para fuso (o Node relê na hora, também no Windows).
- **Manifesto:** lê o zip com `zlib`; .aab em protobuf (aapt2: XmlNode/XmlElement/XmlAttribute), .apk em XML binário. Só conta `uses-permission`; atributos `android:permission` de serviços (ex.: BIND_JOB_SERVICE, DUMP do WorkManager) não são permissões pedidas. Rede extra: o texto INTERNET ou AD_ID em qualquer lugar do manifesto reprova. Lista aprovada = `android.permissions` do app.json + POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, WAKE_LOCK + `<pacote>.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; proibidas = INTERNET, AD_ID + `blockedPermissions`.
- **Achado (não corrigido, src/lib é do desenvolvedor):** `capituloSeguinte` em `src/lib/posicao.ts` lança TypeError se receber um id de livro inexistente (`LIVROS[-1]`). Hoje só é chamado com livros válidos da rota, então não afeta usuários; sugestão: `if (i < 0) return null`.
- **Comportamentos confirmados pelos testes (não são bugs, mas vale saber):** pular vários marcos de uma vez celebra só o maior; ofensiva quebrada e refeita não celebra de novo o mesmo marco; quem pula direto para 50 dias recebe um único pedido de avaliação e não recebe mais; desmarcar um capítulo não tira o dia da ofensiva.
- `converter-blivre.mjs` e `conferir-temas.mjs` ganharam `--conferir` (sem gravar). Sem a flag continuam iguais; rodar os dois gravando também não muda nada no git (saída determinística).

## Histórico
- **21/12/2026 — Tarefa 1 concluída.** Criados: `testes/registrar.mjs`, `testes/falsos/{kv-store,store-review,lembrete}.ts`, `testes/dados.ts`, `testes/tsconfig.json`, `testes/{ofensiva,posicao,lidos,avaliacao,busca,citacao,livros,manifesto}.test.ts` (94 testes), `scripts/conferir-manifesto.mjs`, `docs/checklist-lancamento.md`. Alterados: `package.json` (scripts test, tipos, conferir-dados, conferir-manifesto, verificar), `tsconfig.json` (exclude testes), `scripts/converter-blivre.mjs` e `scripts/conferir-temas.mjs` (flag `--conferir`), `src/hooks/use-color-scheme.web.ts` (erro de lint: troca do useEffect+setState por useSyncExternalStore, mesmo resultado: 'light' na renderização estática/hidratação e o esquema real depois). Manifesto testado com .aab/.apk falsos gerados em pasta temporária.
- **21/12/2026:** contratado.
