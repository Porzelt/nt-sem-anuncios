# Checklist de lançamento

Dono: engenheiro-qualidade. Vale para toda versão que vai à Play Console.
Fluxo atual (desde a 1.2.0 (8)): **build → conferir o .aab → teste fechado →
validar no celular → promover a MESMA versão para produção** (sem novo build).

Builds do EAS, `git push` e envios à Play Console só com OK do usuário: a cota
de builds é dividida com outro app.

## 1. Antes do build (no computador)

- [ ] `npm run verificar` verde (tipos, lint, testes, texto bíblico igual à
      fonte, temas válidos e `docs/revisao-temas.md` em dia).
- [ ] Testado no Expo Go o que mudou nesta versão.
- [ ] `app.json`: `version` nova (ex.: 1.5.0) e `android.versionCode` maior que
      o último enviado. Cada versionCode só pode ser enviado uma vez, mesmo em
      rascunho descartado.
- [ ] Nenhuma dependência nova sem OK; se houver, conferir que permissão ela
      traz (ver passo 3).
- [ ] `PROJETO.md` atualizado com o que entra na versão.
- [ ] Commit feito (com OK do usuário).

## 2. Build (com OK do usuário)

- [ ] `eas build -p android --profile production`
- [ ] Anotar o id do build no `PROJETO.md`.
- [ ] Baixar o `.aab` pelo link do EAS.

## 3. Conferir o manifesto

- [ ] `npm run conferir-manifesto -- <caminho do .aab>`
- [ ] Saída termina em `OK: manifesto dentro da lista aprovada.`
      Se falhar: **não enviar**. Ver qual permissão apareceu, de qual
      biblioteca veio e levar ao desenvolvedor. Permissão nova só entra na
      lista com decisão do usuário.
- Lista aprovada hoje: POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, WAKE_LOCK
  (lembrete diário) e `com.porzelt.ntsemanuncios.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`
  (AndroidX). Proibidas: INTERNET, AD_ID e tudo em `blockedPermissions`.

## 4. Teste fechado

- [ ] Play Console → Teste fechado (Alpha) → nova versão → enviar o `.aab`.
      Concluir o fluxo sem sair da tela.
- [ ] Notas da versão (curtas, em português) revisadas pelo diretor-marketing
      se citarem funções novas.
- [ ] Enviar para revisão e esperar a aprovação do Google.
- [ ] Quando aprovar: atualizar o app pela Play Store num celular de teste e
      rodar o **roteiro de 10 minutos** (abaixo). Com R8 ligado, o roteiro
      no build real é obrigatório: o Expo Go não mostra erros de minificação.
- [ ] Deixar os testadores usarem alguns dias quando a versão mexer em
      ofensiva, lembrete ou dados guardados.

## 5. Produção

- [ ] Roteiro de 10 minutos sem falhas e nenhuma falha nova nos Android vitals
      do teste fechado (o usuário passa os números).
- [ ] Promover a MESMA versão do teste fechado para produção (países e 100%
      como estão) e enviar para revisão.
- [ ] Depois de publicada: registrar no `PROJETO.md` (data, versão, versionCode,
      "manifesto conferido") e acompanhar falhas e ANRs na semana seguinte.

## Roteiro de validação no celular (~10 minutos)

Fazer no build do teste fechado, de preferência no aparelho mais simples
disponível. Anotar o modelo e a versão do Android.

**0. Preparação (1 min)**
- [ ] Modo avião **ligado** durante todo o roteiro (o app é 100% offline).
- [ ] Anotar a ofensiva e o "Continuar lendo" antes de atualizar.
- [ ] Escolher um dia em que ainda **não** houve leitura marcada e começar uns
      3 minutos antes de uma hora cheia ou meia hora (ex.: 14:27). O lembrete
      muda de 30 em 30 minutos e não avisa se já houve leitura no dia.

**1. Abertura (1 min)**
- [ ] Atualizado pela Play Store, abre sem travar; ofensiva, recorde, lidos
      e "Continuar lendo" iguais aos de antes (dados preservados).
- [ ] Tempo de abertura (frio, depois de fechar nas recentes): ____ s.
- [ ] Ajustes → anotar o horário do lembrete, ligar (aceitar a permissão, se
      pedir) e pôr no próximo horário (ex.: 14:30).

**2. Leitura (2 min)**
- [ ] Abrir Mateus 26 (capítulo longo): tempo até o texto aparecer ____ s;
      rolagem lisa até o fim.
- [ ] Colchetes aparecem em itálico; mudar tamanho da letra em Aa; o texto
      escurece/clareia com o tema.
- [ ] Girar a tela: texto realinha e não fica atrás do recorte da câmera.
- [ ] Sair do app e esperar a notificação do lembrete, com o modo avião ligado.
      Pode atrasar alguns minutos. Só depois dela seguir para o próximo item.
- [ ] "Próximo" no fim do capítulo marca como lido e abre o seguinte.

**3. Ofensiva e lidos (2 min)**
- [ ] Depois de marcar, o cartão 🔥 mostra hoje como lido; a tela "Sua
      leitura" abre com calendário e próximo marco.
- [ ] Segurar um cartão de capítulo na grade alterna lido/não lido e o
      "Continuar lendo" se ajusta.
- [ ] Livro de 1 capítulo (Judas) e Apocalipse 22: "Próximo"/fim do NT sem erro.

**4. Busca e temas (1 min)**
- [ ] Primeira busca "graca" (sem acento): tempo ____ s; resultados com
      "graça" destacada. Tocar num resultado abre o versículo certo.
- [ ] Abrir um tema e um versículo dele.

**5. Compartilhar e copiar (1 min)**
- [ ] Selecionar 2 versículos → copiar: texto com números e "(BLIVRE)".
- [ ] Compartilhar abre a folha do Android (sem enviar nada).

**6. Lembrete (1 min)**
- [ ] A notificação chegou no passo 2, com o modo avião ligado.
- [ ] Voltar o lembrete ao horário original (ou desligar).

**7. Ajustes e encerramento (1 min)**
- [ ] Ajustes: temas sistema/claro/escuro/sépia e fontes; "Sobre" com créditos da BLIVRE.
- [ ] Android → Configurações → Apps → Novo Testamento → Permissões: só
      Notificações (nada de rede, armazenamento ou localização).
- [ ] Nenhum fechamento inesperado durante o roteiro.

**Pedido de avaliação (só pela faixa de teste interno, com conta que ainda não avaliou)**
- [ ] No 3º dia de uso, ao voltar de um capítulo para o início, a janela do
      Google aparece. Não aparece ao abrir o app nem no meio da leitura.
      (No Expo Go e no teste fechado a ausência da janela não prova defeito.)

**8. TalkBack (~5 min a mais; obrigatório na 1.5.0 e quando a leitura mudar)**
- [ ] Ligar o TalkBack e abrir Lucas 1: cada versículo é um item ("Versículo 1. …")
      e o foco não passa para o capítulo vizinho. Tempo para abrir: ____ s.
- [ ] Toque duplo seleciona **uma** vez e anuncia; chegar a Copiar e colar em outro app.
- [ ] Abrir um resultado da busca: a tela rola até o versículo e o foco cai nele.
- [ ] Ajustes: cada opção diz se está escolhida. Na grade, a ação "Marcar como lido" aparece.
- [ ] Desligar o TalkBack: a leitura volta ao parágrafo corrido.
- [ ] Letra do sistema no máximo e letra 32 no app: nada cortado em Ajustes, na grade e no topo.

Resultado: [ ] aprovado para produção  [ ] reprovado (anotar o passo e o que
aconteceu, com print, e levar ao desenvolvedor).
