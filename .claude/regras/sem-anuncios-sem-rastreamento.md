# Sem anúncios, sem rastreamento

É a promessa do app. Nada de anúncios, login, analytics, SDK de terceiros que colete dados nem permissão de internet. O app continua 100% offline. Para medir, use só os números da Play Console que o usuário passar.

**Origem da instalação:** o app não lê por qual link a pessoa instalou, e essa permissão é bloqueada no `app.json`. Os links com utm continuam valendo: quem mede é a Play Console, com números somados por canal, nunca por pessoa.

**Para o marketing:**
- Nunca proponha medir pessoas dentro do app (origem, uso, abertura, SDK de campanha ou de rede social).
- Não prometa mais do que é verdade. Pode dizer "sem anúncios", "sem cadastro", "sem acesso à internet" e "nós não recebemos nenhum dado". Não diga "não pede nenhuma permissão" (o lembrete pede a de notificações) nem "os dados nunca saem do celular" (o backup do Android pode copiá-los para a conta Google da pessoa).
