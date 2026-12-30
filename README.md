# Mod Claude Usage

Os mods do Claude Code do jeito que eu uso: uma barra fina mostrando o progresso de cada resposta e, ao terminar, um resumo com o tempo e quanto do limite ela gastou.

## O que aparece acima da caixa de mensagem

- **Enquanto o Claude trabalha:** uma barra fina com "Trabalhando". À direita, um cronômetro até o primeiro passo terminar e depois "~N min restantes". A barra segue a lista de tarefas que o app mostra (e também o `/savvy-flow` e os subagentes).
- **Quando ele termina:** uma linha com `✓ X · limite 5h +N% (uso) · semana +N% (uso) · cache N min` e o botão **Compactar**. Se faltar espaço, saem primeiro a semana e depois o limite de 5h. As porcentagens mudam de cor pelo uso: verde abaixo de 30%, azul de 30 a 59%, amarelo de 60 a 90% e vermelho acima de 90%. O chip do cache fica amarelo com 20 min ou menos, vermelho com 10 ou menos, mostra "frio" depois de 1 hora e "aquecido" quando o `/keepwarm` do cache-tax está ligado.
- **◔ no rodapé** (com o mod effortless): esconde e mostra essa linha.
- **`×N`:** só aparece quando há subagentes. Ele abre o painel `/agents-info` com cada subagente, o modelo, o contexto, o custo e o tempo.
- A faixa de contexto e limites do mod **skins** fica sempre escondida, e no lugar dela aparecem só a barra e o resumo. O resumo fica guardado com a conversa, então volta quando você reabre o app.

## Instalar

São quatro mods independentes. Instale só os que quiser; a tabela em [O que cada um é](#o-que-cada-um-é) mostra para que serve cada um.

Precisa do Claude Code 2.1.287 ou mais novo. Num terminal com o Claude Code aberto, digite uma linha de cada vez. Na primeira, responda `y` para adicionar o marketplace e aperte Enter para o escopo de usuário.

```
/plugin install savvy-progress --marketplace jpaquino09/Mod-claude-usage
```

```
/plugin install skins --marketplace jpaquino09/Mod-claude-usage
```

```
/plugin install cache-tax --marketplace jpaquino09/Mod-claude-usage
```

```
/plugin install effortless --marketplace jpaquino09/Mod-claude-usage
```

Pelo shell, sem abrir o Claude Code:

```
claude plugin install savvy-progress --marketplace jpaquino09/Mod-claude-usage
claude plugin install skins --marketplace jpaquino09/Mod-claude-usage
claude plugin install cache-tax --marketplace jpaquino09/Mod-claude-usage
claude plugin install effortless --marketplace jpaquino09/Mod-claude-usage
```

No app do Claude para desktop (aba Code), onde o `/plugin` não funciona: clique no **+** ao lado da caixa de mensagem, depois em **Plugins**, **Add marketplace** com `jpaquino09/Mod-claude-usage` e, por fim, **Add plugin** para cada um que você quiser.

Depois abra uma conversa nova.

### Ajustes que eu uso

- **cache-tax:** o aquecimento automático (*Auto keepwarm*) já vem **desligado**, porque gasta limite. Veja abaixo como usar.
- **skins:** o `/skin` troca o tema. A faixa de uso dele fica escondida por causa do savvy-progress.
- **effortless:** o Haiku lê cada mensagem para escolher o esforço (de baixo a alto), o que gasta um pouco do limite. A bolinha do rodapé liga (●) e desliga (○).

## Como funciona o aquecimento do cache

O Claude guarda a conversa numa memória rápida, o cache, que nos planos por assinatura dura cerca de 1 hora sem uso. Se você volta depois disso, o cache esfriou e a próxima mensagem gasta mais limite, principalmente em conversas longas. O cache-tax avisa antes de você enviar uma mensagem assim.

Ele também pode manter o cache quente enquanto você está fora, mas para isso faz pequenas chamadas ao Claude, que **gastam limite**. Por isso essa parte vem desligada. Para usar:

- `/keepwarm 90m`: mantém quente por 90 minutos (você escolhe o tempo).
- `/keepwarm`: mantém quente por 6 horas.
- `/keepwarm off`: desliga.

Vale a pena numa conversa longa, quando a pausa vai passar de 1 hora e você sabe que volta. Para ele ligar sozinho por 3 horas sempre que você enviar uma mensagem com o cache frio, instale assim:

```
claude plugin install cache-tax@mod-claude-usage --config autoWarm=on
```

## O que cada um é

| Mod | De onde vem | Para que serve |
| --- | --- | --- |
| `savvy-progress` | este repositório, um fork do [savvy-progress](https://github.com/johnnyvizz/claude-kit/tree/main/plugins/savvy-progress) de johnnyvizz | barra de progresso, resumo de uso e painel de subagentes |
| `skins` | pasta [`skins`](skins), um fork do [claude-skins](https://github.com/hellosverre/claude-skins) 0.6.0 de hellosverre | temas e cartões das ferramentas |
| `cache-tax` | pasta [`cache-tax`](cache-tax), um fork do [cache-tax](https://github.com/karanb192/cache-tax) 2.7.1 de karanb192 | aviso de custo com o cache frio e `/keepwarm` |
| `effortless` | pasta [`effortless`](effortless), um fork do [effortless](https://github.com/HeyCubit/effortless) 1.72.0 de HeyCubit | esforço automático, aviso de conversa cheia e nova conversa com resumo |

Os quatro são instalados a partir deste repositório. As atualizações dos autores não chegam sozinhas: precisam ser trazidas à mão.

## O que mudou em relação aos originais

### savvy-progress

- A barra vale para qualquer subagente, não só para o `savvy-*`, e acompanha a lista de tarefas do app.
- Tem o resumo de cada resposta (tempo, limite de 5h, semana e cache) com as cores pelo uso, guardado com a conversa.
- Tem o cronômetro e a previsão de "~N min restantes". O tempo fica num espaço fixo, para o número nunca aparecer cortado.
- A barra concluída some sozinha na mensagem seguinte. Não tem mais o ✕ nem o caranguejo.
- A faixa de uso do skins fica sempre escondida, inclusive numa conversa nova ou logo depois de abrir o app.

### skins

- Textos em português. `/skin language en` volta para o inglês.
- Os grupos de ações mostram o nome da skill usada, e o painel do `/skin` explica cada opção.
- As tabelas e os cards de código são texto de verdade no app: dá para selecionar uma palavra.

### cache-tax

- Textos em português. A opção `language` com o valor `en` volta para o inglês.
- O aquecimento automático (`autoWarm`) vem desligado de fábrica. No original ele vem ligado. O resto funciona igual.
- Guarda o horário da última resposta, para não avisar de cache frio quando o app só reiniciou.

### effortless

- Textos em português, liberado para o Opus e o Sonnet 5.6, visual mínimo e sem busca de atualização.
- O **Ir** da nova conversa pergunta a próxima tarefa e sugere o modelo e o esforço.
- O aviso de conversa cheia usa a janela em que o app compacta, e não o limite do modelo.

## Licença

MIT. Veja o [LICENSE](LICENSE), o do [skins](skins/LICENSE), o do [cache-tax](cache-tax/LICENSE) e o do [effortless](effortless/LICENSE), com o crédito de cada autor.
