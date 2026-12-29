# Mod Claude Usage

Os mods do Claude Code do jeito que eu uso: uma barra fina mostrando o progresso de cada resposta e, ao terminar, um resumo com o tempo e quanto do limite ela gastou.

## O que aparece acima da caixa de mensagem

- **Enquanto o Claude trabalha:** uma barra fina com "Trabalhando". À direita, um cronômetro até o primeiro passo terminar e depois "~N min restantes". A barra segue a lista de tarefas que o app mostra (e também o `/savvy-flow` e os subagentes).
- **Quando ele termina:** `✓ Respondeu em X · limite 5h +N% (uso) · semana +N% (uso) · cache esfria em N min`. As porcentagens mudam de cor pelo uso: verde abaixo de 30%, azul de 30 a 59%, amarelo de 60 a 90% e vermelho acima de 90%. O chip do cache fica amarelo com 20 min ou menos, vermelho com 10 ou menos, mostra "frio" depois de 1 hora e "aquecido" quando o `/keepwarm` do cache-tax está ligado.
- **`×N`:** só aparece quando há subagentes. Ele abre o painel `/agents-info` com cada subagente, o modelo, o contexto, o custo e o tempo.
- A faixa de contexto e limites do mod **skins** fica sempre escondida, e no lugar dela aparecem só a barra e o resumo. O resumo fica guardado com a conversa, então volta quando você reabre o app.

## Instalar tudo igual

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

Pelo shell, sem abrir o Claude Code:

```
claude plugin install savvy-progress --marketplace jpaquino09/Mod-claude-usage
claude plugin install skins --marketplace jpaquino09/Mod-claude-usage
claude plugin install cache-tax --marketplace jpaquino09/Mod-claude-usage
```

No app do Claude para desktop (aba Code), onde o `/plugin` não funciona: clique no **+** ao lado da caixa de mensagem, depois em **Plugins**, **Add marketplace** com `jpaquino09/Mod-claude-usage` e, por fim, **Add plugin** para cada um dos três.

Depois abra uma conversa nova.

### Ajustes que eu uso

- **cache-tax:** deixo o *Auto keepwarm* **desligado**, porque os pings gastam limite. Ligo o `/keepwarm` só quando quero manter o cache aquecido numa pausa.
- **skins:** o `/skin` troca o tema. A faixa de uso dele fica escondida por causa do savvy-progress.

## O que cada um é

| Mod | De onde vem | Para que serve |
| --- | --- | --- |
| `savvy-progress` | este repositório, um fork do [savvy-progress](https://github.com/johnnyvizz/claude-kit/tree/main/plugins/savvy-progress) de johnnyvizz | barra de progresso, resumo de uso e painel de subagentes |
| `skins` | pasta [`skins`](skins), um fork do [claude-skins](https://github.com/hellosverre/claude-skins) 0.6.0 de hellosverre | temas e cartões das ferramentas |
| `cache-tax` | pasta [`cache-tax`](cache-tax), um fork do [cache-tax](https://github.com/karanb192/cache-tax) 2.7.1 de karanb192 | aviso de custo com o cache frio e `/keepwarm` |

Os três são instalados a partir deste repositório. As atualizações dos autores não chegam sozinhas: precisam ser trazidas à mão.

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

### cache-tax

- Textos em português. A opção `language` com o valor `en` volta para o inglês. O funcionamento é o mesmo do original.

## Licença

MIT. Veja o [LICENSE](LICENSE), o do [skins](skins/LICENSE) e o do [cache-tax](cache-tax/LICENSE), com o crédito de cada autor.
