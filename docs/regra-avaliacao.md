# Pedido de avaliação — diagnóstico e proposta

Autor: desenvolvedor · 21/12/2026 · situação: **aprovada pelo usuário e implementada na 1.5.0** (`src/lib/avaliacao.ts`). Falta avisar o diretor-marketing e conferir no celular.

## O que está acontecendo

- A página pública da loja (Brasil, 21/12/2026) mostra **nota 5,0 com 8 avaliações**, das quais **2 com comentário**. A versão publicada é a 1.4.1, que já tem o pedido.
- "Avaliação" na loja inclui quem só toca nas estrelas. A lista de comentários da Play Console mostra só quem escreveu. Para ver as 8 notas: Play Console › Notas e avaliações › Notas.
- Não dá para saber quantas das outras 6 vieram da janela do app: o Google não informa isso.
- Não encontramos defeito que impeça a janela de abrir, mas ela ainda não foi confirmada num celular com o app instalado pela Play Store.

## Onde a regra da 1.4 era fraca

Regra: `src/lib/avaliacao.ts` pedia nos marcos de 3, 14 e 50 dias **seguidos**, no início, depois da comemoração.

1. Só alcança quem lê em dias seguidos (com uma folga por semana). Quem lê aos domingos ou de vez em quando nunca é convidado.
2. Só conta quem toca em "Marcar como lido" ou no botão do próximo capítulo. Quem lê deslizando, pela busca ou pelos temas nunca é convidado.
3. O pedido é dado como feito antes de a janela abrir. Se ela falhar, aquela chance se perde.
4. Aparece logo depois de outro aviso (a comemoração): duas janelas seguidas.

## Regra da 1.5.0

Convidar quem **usa** o app, não só quem mantém a ofensiva.

- **Contar dias de uso:** cada dia em que a pessoa abriu um capítulo, seguido ou não, marcado ou não. Fica só no celular.
- **Primeiro pedido:** no 3º dia de uso.
- **Pedidos seguintes:** no 10º e no 30º dia de uso, com pelo menos 60 dias entre um pedido e outro.
- **Momento:** ao voltar da leitura para o início. Nunca ao abrir o app, no meio da leitura nem junto de comemoração ou do convite do lembrete (nesse caso, fica para a próxima volta).
- **Só conta como feito** se a chamada ao Google terminar sem erro. Se falhar, tenta de novo em outro dia.
- **Quem já usa o app:** os dias de leitura já guardados contam como dias de uso, e os pedidos já feitos continuam contando. Como a 1.4 não guardava a data do pedido, para quem já foi convidado os 60 dias contam a partir da atualização.
- **Continua igual:** janela oficial do Google, sem pergunta antes ("gostou?"), sem recompensa, no máximo 3 pedidos, botão "Avaliar na Play Store" nos Ajustes. O Google ainda decide se a janela aparece.

## Como conferir

- Testes automáticos: leitor de domingo, leitor que nunca marca, falha da janela, intervalo de 60 dias, atualização da 1.4.1.
- No celular: instalar pela faixa de **teste interno** da Play Store, onde o Google não aplica o limite de exibições, com uma conta que ainda não avaliou o app.
- Depois de lançar: comparar a cada 28 dias o número de notas com os ativos/mês.
