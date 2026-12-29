import json,io
R = r'''
cache-tax: the conversation changed while the question was open, so this was not sent. Send it again. => cache-tax: a conversa mudou enquanto a pergunta estava aberta, então a mensagem não foi enviada. Envie de novo.
Don't send => Não enviar
Send anyway? => Enviar mesmo assim?
Send anyway => Enviar mesmo assim
it is not valid JSON => não é um JSON válido
it is not a JSON object of model to [cache read, 1h cache write, output] => não é um objeto JSON de modelo para [leitura do cache, gravação de 1h, saída]
a model name holds a character outside plain ASCII, such as a line break => o nome de um modelo tem um caractere inválido, como uma quebra de linha
an entry names no model => uma das linhas não diz o modelo
it names {x} twice => ele repete o modelo {1}
the entry for {x} is not three positive numbers: [cache read, 1h cache write, output] in dollars per million tokens => a linha de {1} não tem três números positivos: [leitura do cache, gravação de 1h, saída] em dólares por milhão de tokens
no price row for {x} yet, so dollar figures show n/a. Token counts are unaffected. The Prices option in /config can add a row. => ainda não tenho o preço do {1}, por isso os valores aparecem como "sem preço". A contagem de tokens continua certa. Dá para informar o preço na opção Preços do mod.
the Prices option was ignored: {x}. Every price is the built-in one. => a opção Preços foi ignorada: {1}. Estou usando os preços de fábrica.
the latest {w} reading is {n}% used, but => a última leitura do limite {1} é de {2}% usado, mas
the latest {w} reading, {n}% used, was for a window that has since reset, but => a última leitura do limite {1}, {2}% usado, era de um período que já renovou, mas
an earlier {w} reading of {n}% still counts until its window resets => uma leitura anterior do limite {1}, de {2}%, ainda vale até ele renovar
the {w} limit is {n}% used => o limite {1} está {2}% usado
{w} {n}% used, resets in {d} => limite {1} {2}% usado, renova em {3}
{w} {n}% used, reset since => limite {1} {2}% usado, já renovou
the model is not known => não sei qual é o modelo
the rewrite has no price => não tenho o preço da regravação
the rewrite reaches your {u} ceiling => a regravação atinge o seu teto de {1}
the Fable share of the weekly limit is not reported to mods => o Claude não informa aos mods a parte do Fable no limite semanal
which share of the weekly limit Mythos draws on is not documented => não está documentado quanto o Mythos consome do limite semanal
guard limits is set to ask on Fable and Mythos models => a proteção por limites está configurada para perguntar nos modelos Fable e Mythos
Claude Code reports no weekly figure => o Claude Code não informou o limite semanal
this process has no plan-limit reading yet => ainda não há leitura dos limites do plano
the {w} window has reset since the last reading => o limite {1} já renovou desde a última leitura
the plan-limit reading is dated in the future => a leitura dos limites está com data no futuro
the {w} reading is {d} old => a leitura do limite {1} tem {2}
since it is under your {u} ceiling and => porque está abaixo do seu teto de {1} e
since the reported plan limits have room ( => porque os limites informados do plano têm folga (
since your plan limits have room ( => porque os limites do seu plano têm folga (
limits: ask when a plan window has {n}% or less left or the rewrite is {u} or more => por limites: pergunta quando restar {1}% ou menos do plano ou a regravação custar {2} ou mais
, and on Fable and Mythos models => , e nos modelos Fable e Mythos
no plan-limit reading yet, so the ceiling alone decides => ainda sem leitura dos limites, então só o teto decide
warn only (/cache-tax guard refuse to be asked first) => só avisa (/cache-tax guard refuse para perguntar antes)
ask first at {u} or more, warn below (/cache-tax guard refuse to ask at any price) => pergunta a partir de {1}, abaixo disso só avisa (/cache-tax guard refuse para perguntar sempre)
ask first (/cache-tax guard warn to only show the price) => pergunta antes (/cache-tax guard warn para só mostrar o preço)
this cache lasts {x}, and a ping every {d} cannot hold it => este cache dura {1}, e um ping a cada {2} não consegue segurá-lo
the system prompt changed => as instruções do sistema mudaram
the tool list changed => a lista de ferramentas mudou
the model changed => o modelo mudou
fast mode changed => o modo rápido mudou
the cache scope or lifetime changed => o alcance ou a duração do cache mudou
a beta setting changed => uma configuração beta mudou
the effort level changed => o nível de esforço mudou
the thinking mode changed => o modo de raciocínio mudou
the thinking display changed => a exibição do raciocínio mudou
auto mode changed => o modo automático mudou
the five-minute cache had expired => o cache de cinco minutos tinha vencido
the one-hour cache had expired => o cache de uma hora tinha vencido
something on the server side, with no change on this one => algo do lado do servidor, sem nenhuma mudança aqui
Claude Code's likely cause for its latest miss:  => Causa provável segundo o Claude Code: 
Claude Code could not tell why its latest miss happened => O Claude Code não soube dizer por que o cache se perdeu
Claude Code named no cause for its latest miss => O Claude Code não informou a causa
If prompt caching is off, this send pays ordinary input on {n} tokens, as every send does; if it writes a cache, it pays the cache-write rate. => Se o cache estiver desligado, este envio paga o preço normal de {1} tokens, como todo envio; se ele gravar um cache, paga o preço de gravação.
If prompt caching is off, this send pays ordinary input on {n} tokens, about {u}, as every send does; if it writes a cache, up to {u}. => Se o cache estiver desligado, este envio paga o preço normal de {1} tokens, cerca de {2}, como todo envio; se ele gravar um cache, até {3}.
Sending this re-writes up to {n} tokens at {r} = {u} => Enviar agora regrava até {1} tokens, a {2} = {3}
(a warm turn would have cost {u}) => (com o cache quente custaria {1})
the cache-write rate => o preço de gravação do cache
Claude Code reports nothing cached after the last request. => O Claude Code informa que nada ficou no cache depois do último pedido.
the prompt cache went cold {d} ago. => o cache da conversa esfriou há {1}.
cache-tax test: => teste do cache-tax:
cache-tax test, => teste do cache-tax,
If caching is off: ordinary input on {n} tokens => Se o cache estiver desligado: preço normal de {1} tokens
, as every send pays. If this send writes a cache: up to {u}. => , como em todo envio. Se este envio gravar um cache: até {1}.
, as every send pays. If this send writes a cache: the cache-write rate. => , como em todo envio. Se este envio gravar um cache: o preço de gravação.
Keepwarm: nothing to hold unless this send writes a cache. => Aquecimento: nada para segurar, a menos que este envio grave um cache.
As if cold. => como se o cache estivesse frio.
cache-tax: Cold for {d}. => cache-tax: cache frio há {1}.
Rewrite: up to {n} tokens; price unavailable, so no estimate. => Regravar: até {1} tokens; sem preço para estimar.
Rewrite: up to {n} tokens at {r}, about {u} => Regravar: até {1} tokens a {2}, cerca de {3}
(warm turn: {u}) => (com o cache quente: {1})
Keepwarm: stays off (/keepwarm to arm it). => Aquecimento: continua desligado (/keepwarm para ligar).
Keepwarm: no pings, since => Aquecimento: sem pings, porque
Keepwarm: if rewritten, up to {d} => Aquecimento: se regravar, por até {1}
, about {u}/ping in cache reads => , cerca de {1} por ping
Errors or the idle spending limit can stop pings; cache may go cold. => Erros ou o limite de gasto parado podem interromper os pings, e o cache pode esfriar.
Errors can stop pings; cache may go cold. => Erros podem interromper os pings, e o cache pode esfriar.
resuming cold. The first message re-writes {n} tokens, about {u}. => conversa retomada com o cache frio. A primeira mensagem regrava {1} tokens, cerca de {2}.
/clear and paste a summary if you only need the conclusions. => Se só precisa das conclusões, use /clear e cole um resumo.
resumed with up to {n} tokens of context and no time of its last response, so the cache may be cold. => conversa retomada com até {1} tokens, sem o horário da última resposta, então o cache pode estar frio.
If it is, this message re-writes them at {r} = {u}. => Se estiver, esta mensagem regrava tudo a {1} = {2}.
keepwarm stopped: => aquecimento parou:
 · last ping read {n} {u} =>  · último ping leu {1} ({2})
keepwarm paused · cold now, no pings until the next turn · window ends in {d} => aquecimento em pausa · cache frio, sem pings até a próxima mensagem · termina em {1}
 · waiting for the first turn after compaction =>  · esperando a primeira mensagem depois de compactar
 · waiting for the first turn =>  · esperando a primeira mensagem
 · no pings: =>  · sem pings:
 · ping sent, waiting for its reply =>  · ping enviado, esperando a resposta
 · nothing to fork yet, first ping after the next turn =>  · nada para aquecer ainda, primeiro ping depois da próxima mensagem
 · ping skipped, idle budget {u} reached =>  · ping pulado, atingiu o limite de gasto parado de {1}
 · API busy, ping retry {n} of {n} =>  · servidor ocupado, tentativa {1} de {2}
 · the cache lapses in {d}, before a ping is due =>  · o cache vence em {1}, antes do próximo ping
 · the window ends before a ping is due =>  · o aquecimento termina antes do próximo ping
 · ping in {d} =>  · ping em {1}
keepwarm {d} left => aquecimento por mais {1}
the next message re-writes {n} tokens, price n/a => a próxima mensagem regrava {1} tokens, sem preço
the next message re-writes {n} tokens, about {u} => a próxima mensagem regrava {1} tokens, cerca de {2}
 · /clear starts without them =>  · /clear começa sem eles
 · {t} rewrite up to {u} =>  · regravar custa até {2}
prune could not list the stored keys, so nothing was removed => não consegui listar o que está guardado, então nada foi apagado
no keys were removed for windows that ended more than 168 hours ago => nada para apagar de aquecimentos encerrados há mais de 168 horas
removed {n} windows that ended more than 168 hours ago (keys deleted: {n} deadline, {n} ping period, {n} warm ping) => apaguei {1} aquecimentos encerrados há mais de 168 horas (registros: {2} de prazo, {3} de intervalo, {4} de ping)
removed {n} window that ended more than 168 hours ago (keys deleted: {n} deadline, {n} ping period, {n} warm ping) => apaguei {1} aquecimento encerrado há mais de 168 horas (registros: {2} de prazo, {3} de intervalo, {4} de ping)
. The store failed on {n} windows, so some old keys may be left => . Houve falha em {1} aquecimentos, então pode ter sobrado algum registro antigo
. The store failed on {n} window, so some old keys may be left => . Houve falha em {1} aquecimento, então pode ter sobrado algum registro antigo
the ping failed, => o ping falhou,
the engine did not send the ping, either the snapshot was cold or the API call failed => o ping não foi enviado: ou o cache já estava frio, ou a chamada falhou
keepwarm is on, but there is nothing to fork yet, so no ping goes out until your next message. Send one more message and the pings start. => o aquecimento está ligado, mas ainda não há nada para aquecer. Envie mais uma mensagem e os pings começam.
the API call failed => a chamada ao servidor falhou
the ping was interrupted => o ping foi interrompido
the ping returned no text => o ping voltou sem texto
the ping read {n} and wrote {n} tokens ({u}), the cache was already gone => o ping leu {1} e regravou {2} tokens ({3}); o cache já tinha se perdido
keepwarm skipped a ping: this break spent {u}; the next ping is estimated at {u}, reaching the rewrite ({u}) divided by {n}. => pulei um ping do aquecimento: esta pausa já gastou {1}; o próximo custaria cerca de {2} e atingiria o custo de regravar ({3}) dividido por {4}.
The cache is left to go cold; your next turn starts a new budget. Ping floor 0 disables this limit. => O cache vai esfriar; sua próxima mensagem começa um novo orçamento. Limite de ping em 0 desliga essa trava.
 after {n} retries =>  depois de {1} tentativas
 after {n} retry =>  depois de {1} tentativa
keepwarm has nothing to hold unless this send writes a cache => o aquecimento não tem o que segurar, a menos que este envio grave um cache
keepwarm stays off (/keepwarm to arm it) => o aquecimento continua desligado (/keepwarm para ligar)
keepwarm sends no pings: => o aquecimento não envia pings:
keepwarm will be armed for up to {d} => o aquecimento fica ligado por até {1}
, but may stop sooner at the idle spending limit => , mas pode parar antes se atingir o limite de gasto parado
keepwarm will then hold the cache for {d} => depois o aquecimento segura o cache por {1}
keepwarm will hold the cache for {d} once it lands => o aquecimento segura o cache por {1} depois do envio
Always keeps keepwarm armed for up to {d}. => O modo sempre mantém o aquecimento por até {1}.
The existing keepwarm window remains armed for up to {d}; it was not extended for a cold write. => O aquecimento atual continua por até {1}; não foi estendido.
Keepwarm remains stopped: {x}. No automatic warming window was opened. => O aquecimento continua parado: {1}. Nenhum aquecimento automático foi ligado.
Auto keepwarm is off; keepwarm stays off. => O aquecimento automático está desligado e continua assim.
No automatic warming window was opened; /keepwarm to arm one. => Nenhum aquecimento automático foi ligado; use /keepwarm para ligar.
No cold rewrite was detected in the reported usage. => O cache ainda estava quente: nada foi regravado.
, but no ping will go out: => , mas nenhum ping vai sair:
A period under {x} does, such as /keepwarm 30m every 4m => Um intervalo menor que {1} consegue, como /keepwarm 30m every 4m
At the current timing, the window ends before a ping is due; use a longer window or a shorter every period => Do jeito que está, ele termina antes do primeiro ping; use um tempo maior ou um intervalo menor
The cache is cold now, so the first ping comes {d} after the next turn => O cache está frio agora, então o primeiro ping vem {1} depois da próxima mensagem
The cache lapses in {d}, before a ping is due, so the first ping comes {d} after the next turn => O cache vence em {1}, antes do próximo ping, então o primeiro ping vem {2} depois da próxima mensagem
keepwarm on for {d}, a ping {d} after each idle stretch keeps the cache read, not re-written => aquecimento ligado por {1}: um ping depois de {2} parado evita regravar o cache
keepwarm on for {d} => aquecimento ligado por {1}
; pings may stop sooner at the idle spending limit => ; os pings podem parar antes se atingirem o limite de gasto parado
model not seen yet => modelo ainda não identificado
State: reset by compaction, waiting for the first turn => Estado: zerado ao compactar, esperando a primeira mensagem
State: unknown, resumed without the time of its last response => Estado: desconhecido, conversa retomada sem o horário da última resposta
State: resumed without the time of its last response, warm for up to {d} more => Estado: conversa retomada sem o horário da última resposta, quente por até mais {1}
State: no request yet this session => Estado: nenhuma mensagem nesta conversa ainda
State: nothing cached, as Claude Code reports for the last request, {d} ago => Estado: nada no cache, segundo o Claude Code, no último pedido, há {1}
State: COLD, last request {d} ago => Estado: FRIO, último pedido há {1}
State: warm, {d} left => Estado: quente por mais {1}
(estimated from the last warm ping before restart) => (estimado pelo último ping antes de reiniciar)
({t} cache) => (cache de {1})
Context: {n} tokens => Contexto: {1} tokens
Cold cost: {u} if the next send writes a cache, {u} as ordinary input if prompt caching is off => Custo com cache frio: {1} se o próximo envio gravar um cache, {2} no preço normal se o cache estiver desligado
Cold cost: {u} to re-write it (warm turn {u}) => Custo com cache frio: {1} para regravar (com ele quente, {2})
Prices: yours for this model, from the Prices option, not list price => Preços: os seus para este modelo, da opção Preços, e não os de tabela
Prices: list price for this model; the Prices option sets {x}, and this session's totals use it for those => Preços: de tabela para este modelo; a opção Preços define {1}, e os totais desta conversa usam esses valores
Prices: none for this model; the Prices option sets {x}, and this session's totals use it for those => Preços: nenhum para este modelo; a opção Preços define {1}, e os totais desta conversa usam esses valores
off until the next turn, which arms {d} (always) => desligado até a próxima mensagem, que liga por {1} (sempre)
off (/keepwarm to arm it for 6h00m) => desligado (/keepwarm liga por 6h)
Keepwarm: on, {d} left => Aquecimento: ligado por mais {1}
Keepwarm: on, paused · cold now, no pings until the next turn · window ends in {d} => Aquecimento: em pausa · cache frio, sem pings até a próxima mensagem · termina em {1}
Keepwarm: on, => Aquecimento: ligado,
Keepwarm: stopped, => Aquecimento: parado,
Keepwarm: => Aquecimento:
(always) => (sempre)
Break-even: up to {n} pings at the read rate cost one cold write, about {d} of idle at one ping per {d} => Ponto de equilíbrio: até {1} pings custam o mesmo que uma regravação, cerca de {2} parado com um ping a cada {3}
Break-even: up to {n} pings at the read rate cost one cold write; none go out, since => Ponto de equilíbrio: até {1} pings custam o mesmo que uma regravação; nenhum sai, porque
; this rewrite is judged at the one-hour price, {u}, until a turn confirms the five-minute lifetime a ping timer read => ; esta regravação é avaliada pelo preço de uma hora, {1}, até uma mensagem confirmar a duração de cinco minutos
Guard: => Proteção:
{u} and {n} with no price row => {1} e {2} sem preço
no price row => sem preço
Session: {n} cold writes paid, => Nesta conversa: {1} regravações pagas,
Session: {n} cold write paid, => Nesta conversa: {1} regravação paga,
Last miss: {d} ago, {n} tokens. => Última perda do cache: há {1}, {2} tokens.
cost unavailable => custo indisponível
 plus {n} unpriced =>  mais {1} sem preço
Main cache: {n} tokens read, {n} written (since this conversation loaded) => Cache principal: {1} tokens lidos, {2} gravados (desde que a conversa abriu)
Warming: {n} ping receipts, => Pings de aquecimento: {1},
Warming: {n} ping receipt, => Pings de aquecimento: {1},
Keep the prompt cache warm: bare for 6h, a window such as 90m, always (or always 24h), off, or status (cache-tax) => Mantém o cache quente: sozinho vale 6h; aceita um tempo como 90m, always (sempre, ou always 24h), off (desliga) ou status
Prompt cache state, cold price and this session's cold writes; guard default|warn|refuse|limits|test; prune old keys (cache-tax, the Mod) => Estado do cache, custo se ele esfriar e regravações desta conversa; guard default|warn|refuse|limits|test muda a proteção; prune limpa registros antigos
the hook form (cache-tax@claude-code-hooks) is also installed, so a cold send is warned about or refused twice. Uninstall it, or /cache-tax guard warn here. => a outra versão do cache-tax (cache-tax@claude-code-hooks) também está instalada, então o aviso sai em dobro. Desinstale-a ou use /cache-tax guard warn aqui.
keepwarm takes a window from 1m to 168h, such as 6h or 90m, or always, off, or status; keepwarm is unchanged => o /keepwarm aceita um tempo de 1m a 168h, como 6h ou 90m, ou always, off ou status; nada mudou
{k} takes no other words; keepwarm is unchanged => {1} não aceita mais nada junto; nada mudou
always takes one window from 1h to 168h, such as always 24h => always aceita um tempo de 1h a 168h, como always 24h
every takes a period from 1m to 59m => every aceita um intervalo de 1m a 59m
keepwarm was superseded by a newer command or conversation => esse pedido foi substituído por um comando ou conversa mais recente
keepwarm is off, and always is off for every session from its next turn => aquecimento desligado, inclusive o modo sempre, em todas as conversas a partir da próxima mensagem
keepwarm is off => o aquecimento está desligado
No ping goes out here: => Aqui nenhum ping sai:
keepwarm always on: every session is armed for up to {d} after its last turn; /keepwarm off turns it off for good => aquecimento sempre ligado: toda conversa fica aquecida por até {1} depois da última mensagem; /keepwarm off desliga de vez
Always is on, so your next turn makes it at least {d} at one ping per {d} => O modo sempre está ligado, então sua próxima mensagem aumenta para pelo menos {1}, com um ping a cada {2}
/cache-tax prune takes no other words; nothing was removed => /cache-tax prune não aceita mais nada junto; nada foi apagado
guard reset to default: ask before cold sends; Headless prompts controls non-interactive SDK sends => proteção no padrão: pergunta antes de enviar com o cache frio
the next prompt you send asks as if the cache were cold, priced at this session's context; the test scores nothing, though a send into a cache that really is cold is scored as usual => sua próxima mensagem vai abrir a pergunta como se o cache estivesse frio, com o preço desta conversa; o teste não conta nos totais, a não ser que o cache esteja frio de verdade
/cache-tax guard limits takes an optional reserve, ceiling and no-fable, such as guard limits 20% $30 no-fable; whatever is left out takes its default (15%, $20, Fable and Mythos models included) => /cache-tax guard limits aceita reserva, teto e no-fable, como guard limits 20% $30 no-fable; o que faltar usa o padrão (15%, $20, com Fable e Mythos)
guard set to limits: a cold send waits for {s} when a reported plan window has {n}% or less left or the rewrite is {u} or more; otherwise it goes through with its price shown, on the ceiling alone when there is no recent plan-limit reading. => proteção por limites: com o cache frio, espera você escolher entre Enviar mesmo assim e Não enviar quando restar {2}% ou menos do plano ou a regravação custar {3} ou mais; fora disso, envia e mostra o preço. Sem leitura recente dos limites, só o teto decide.
Fable and Mythos models are judged the same way, though their share of the weekly limit is not reported to mods; add no-fable to ask on them instead => Fable e Mythos seguem a mesma regra, embora a parte deles no limite semanal não seja informada; acrescente no-fable para sempre perguntar neles
Fable and Mythos models always ask => Nos modelos Fable e Mythos sempre pergunta
Each guard limits command sets all three, so name the ones you want to keep => Cada comando guard limits define os três valores, então repita os que quiser manter
/cache-tax guard takes default, warn, refuse, refuse with a dollar floor such as refuse 5, limits, or test => /cache-tax guard aceita default, warn, refuse, refuse com um valor mínimo em dólar (como refuse 5), limits ou test
guard set to warn: a cold send goes through with its price shown => proteção só avisa: com o cache frio, envia e mostra o preço
guard set to ask at {u} or more: a cold send waits for {s}, a cheaper one goes through with its price shown => proteção pergunta a partir de {1}: abaixo disso, envia e mostra o preço
guard set to ask: a cold send waits for {s} => proteção pergunta sempre: com o cache frio, espera você escolher entre Enviar mesmo assim e Não enviar
cache-tax test: not sent. => teste do cache-tax: não enviado.
Sending it, since it was refused once. => Enviando, porque você já tinha recusado uma vez.
, since Headless prompts is set to send => , porque a opção de envios automáticos está em send
, since this {x} prompt cannot be sent again => , porque esta mensagem automática não pode ser reenviada
, since it is under your {u} floor => , porque está abaixo do seu mínimo de {1}
Sending anyway => Enviando mesmo assim
Asking because {x}. => Pergunto porque {1}.
The five-minute lifetime was read by a ping timer and no turn has confirmed it, so this was judged at the one-hour price, {u}. => A duração de cinco minutos ainda não foi confirmada por uma mensagem, então usei o preço de uma hora, {1}.
cache-tax: not sent, nothing paid => cache-tax: não enviado, nada foi gasto
({u} saved) => (economia de {1})
Send it again to be asked again, or /clear and start from a note. => Envie de novo para eu perguntar outra vez, ou use /clear e comece com um resumo.
Headless prompts: send is overridden by guard {x}. Use /cache-tax guard default to restore the default. => A proteção em {1} vale mais que a opção de envios automáticos. Use /cache-tax guard default para voltar ao padrão.
Send it again to pay it, and => Envie de novo para confirmar, e
Or /clear and start from a note. => Ou use /clear e comece com um resumo.
cold write of {n} tokens paid ({u}). => o cache estava frio: {1} tokens foram regravados ({2}).
Keepwarm was not armed: => O aquecimento não foi ligado:
Keepwarm armed for up to {d} => Aquecimento ligado por até {1}
/keepwarm off to stop. => /keepwarm off desliga.
Keeping the cache warm for {d} so it is not paid again today; => Mantendo o cache quente por {1} para não pagar de novo hoje;
, about {u} => , cerca de {1}
'''
rows=[]
for l in R.split('\n'):
    if not l.strip(): continue
    a,b=l.split(' => ',1)
    rows.append((a,b))
head='''// Tradução dos textos do cache-tax para o português (cópia local).
// A lógica do mod continua em inglês: pt() só troca as frases na hora de mostrar. Frase nova que não estiver aqui
// aparece em inglês, sem quebrar nada. Marcadores: {d} duração, {u} dólar, {n} número, {r} preço por milhão,
// {w} limite semanal ou de 5h, {t} duração do cache, {s} os dois botões, {k} comando, {x} qualquer texto.

let ligado = true

/** Lê a opção "language": só "en" mantém os textos originais. */
export const setLanguage = (options: Readonly<Record<string, unknown>> | undefined) => { ligado = PADRAO && options?.language !== 'en' }
const PADRAO: boolean = true

const TIPOS: Record<string, string> = {
  d: '(\\\\d+d \\\\d+h|\\\\d+h\\\\d\\\\dm|\\\\d+m)',
  u: '(~?\\\\$[\\\\d,]+(?:\\\\.\\\\d+)?|n/a)',
  n: '(\\\\d[\\\\d.,]*[kM]?)',
  r: '(\\\\$[\\\\d.]+/MTok|the cache-write rate)',
  w: '(weekly|5h)',
  t: '(\\\\d+[hm])',
  s: '(Send anyway or Don\\'t send)',
  k: '(off|status)',
  x: '([^\\\\n]+?)',
}

const FRASES: ReadonlyArray<readonly [string, string]> = [
'''
tail=''']

const literal = (text: string) => text.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')

// As frases mais longas vêm primeiro, para um pedaço curto nunca quebrar uma frase maior.
const REGRAS = [...FRASES]
  .sort((a, b) => b[0].replace(/\\{\\w\\}/g, '').length - a[0].replace(/\\{\\w\\}/g, '').length)
  .map(([en, br]) => [new RegExp(en.split(/(\\{[a-z]\\})/).map(p => TIPOS[p[1] ?? ''] && /^\\{[a-z]\\}$/.test(p) ? TIPOS[p[1]!] : literal(p)).join(''), 'g'), br] as const)

const VALORES: Record<string, string> = { weekly: 'semanal', '5h': 'de 5h', 'the cache-write rate': 'preço de gravação' }

/** 2.61 → 2,61 e 326,719 → 326.719. */
const numero = (n: string) => n.replace(/[.,]/g, c => c === '.' ? ',' : '.')

/** A frase em português; o que não for conhecido fica como veio. */
export function pt(text: string): string {
  if (!ligado) return text
  let out = text
  for (const [en, br] of REGRAS) {
    out = out.replace(en, (...m) => br.replace(/\\{(\\d)\\}/g, (_, i) => VALORES[String(m[Number(i)])] ?? String(m[Number(i)])))
  }
  return out
    .replace(/\\$([\\d,]+(?:\\.\\d+)?)\\/MTok/g, (_, n) => `US$ ${numero(n)} por milhão`)
    .replace(/(?<!no-fable.*|guard limits.*|padrão \\(15%, )\\$(\\d[\\d,]*(?:\\.\\d+)?)/g, (_, n) => `US$ ${numero(n)}`)
    .replace(/\\bn\\/a\\b/g, 'sem preço')
    .replace(/\\b(\\d{1,3}(?:,\\d{3})+)(?=\\s|$)/g, n => numero(n))
    .replace(/\\b(\\d+)k\\b/g, '$1 mil')
    .replace(/\\b(\\d+)\\.(\\d)M\\b/g, '$1,$2 mi')
}

const ESTADOS: Record<string, string> = { warm: 'quente', cold: 'frio', stopped: 'parado', unknown: 'aguardando' }

/** O estado do cache na faixa acima da mensagem. */
export const estado = (state: string): string => ligado ? ESTADOS[state] ?? state : state
'''
body=''.join('  [%s, %s],\n'%(json.dumps(a,ensure_ascii=False),json.dumps(b,ensure_ascii=False)) for a,b in rows)
io.open('ct/hooks/pt.ts','w',encoding='utf-8',newline='\n').write(head+body+tail)
print(len(rows),'frases')

# --- pontos de saída no register.ts
import re,subprocess
src=subprocess.run(['git','-C','ct','show','HEAD:hooks/register.ts'],capture_output=True).stdout.decode('utf-8').replace('\r\n','\n')
def wrap(src,key):
    out='';i=0;n=0
    while True:
        j=src.find('{ '+key+': ',i)
        if j<0: return out+src[i:],n
        ls=src.rfind('\n',0,j)+1
        if not re.match(r'\s*(if|return|const|\w)',src[ls:j+1]) or 'return' not in src[ls:j]:
            out+=src[i:j+2]; i=j+2; continue
        st=j+len('{ '+key+': ');d=1;k=st
        while d:
            c=src[k]
            if c=='{':d+=1
            elif c=='}':d-=1
            k+=1
        out+=src[i:st]+'pt('+src[st:k-1].rstrip()+') }'; i=k;n+=1
src,a=wrap(src,'text'); src,b=wrap(src,'drop')
c=src.count('$.ui.log('); src=src.replace('$.ui.log(','say($, ')
def one(o,n):
    global src
    assert src.count(o)==1,(o,src.count(o)); src=src.replace(o,n)
one("import { statusIcons } from './status-icons'\n","import { statusIcons } from './status-icons'\nimport { estado, pt, setLanguage } from './pt'\n")
one("/** Asks in the engine's own dialog,","/** Toda mensagem do mod passa por aqui, para sair em português. */\nconst say = ($: Pick<EngineInterface, 'ui'>, text: string) => $.ui.log(pt(text))\n\n/** Asks in the engine's own dialog,")
one("    return await $.ui.ask(question, { header: 'Cache Tax', options: [send, KEEP_LABEL] })\n","    // A resposta volta em português e é comparada com o rótulo original.\n    const labels = [send, KEEP_LABEL]\n    const answer = await $.ui.ask(pt(question), { header: 'Cache Tax', options: labels.map(pt) })\n    return labels.find(label => pt(label) === answer) ?? answer\n")
one("$.ui.status(text && s.display === 'status' ? `cache-tax · ${cacheState(s, now)} · ${text}` : text)","$.ui.status(text && s.display === 'status' ? `cache-tax · ${estado(cacheState(s, now))} · ${pt(text)}` : text && pt(text))")
one("Text({ color, bold: true, children: [state] })","Text({ color, bold: true, children: [estado(state)] })")
one("          ` · ${text}`,\n","          ` · ${pt(text)}`,\n")
src,nd=re.subn(r"description: ('(?:[^'\\]|\\.)*')",r"description: pt(\1)",src)
m=re.search(r"export const register: Register = \(on, options\) => \{\n",src); src=src[:m.end()]+"  setLanguage(options)\n"+src[m.end():]
io.open('ct/hooks/register.ts','w',encoding='utf-8',newline='\n').write(src)
print('text',a,'drop',b,'log',c,'desc',nd)
