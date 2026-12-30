# effortless (cópia em português)

> **Fork em português** de [HeyCubit/effortless](https://github.com/HeyCubit/effortless), mantido em [Mod-claude-usage](https://github.com/jpaquino09/Mod-claude-usage). Para instalar: `/plugin install effortless --marketplace jpaquino09/Mod-claude-usage`.

Base: HeyCubit/effortless 1.72.0 (commit e5c590d, licença MIT). O que muda em relação ao original:

- `cacheSafe` aceita Opus/Sonnet 5.5 em diante (o original só aceitava 5.5).
- Textos da tela em português (`hooks/pt.ts`, tradução aplicada em `themedEls` e `avisa`).
- "esforço baixo/médio/alto" escrito no pedido vale como ordem.
- Sem busca de atualização (`SEM_ATUALIZACAO`) e sem o guia inicial (`GUIA_INICIAL`).
- Conselho de nova conversa desligado no visual mínimo (gastava Haiku sem aparecer).
- O Ir da nova conversa pergunta a próxima tarefa e sugere modelo e esforço antes de limpar (`sugereProxima`); Pular segue como antes.
- Expõe `$.esforcoAuto` (abrir a barra de compactar e ler o esforço enviado), usado pelo savvy-progress.
- Padrões: visual mínimo, teto alto, juiz Haiku, aviso de conversa cheia em 70% da janela em que o app compacta (`janelaDoApp`).
- Rodapé: a bolinha ● / ○ liga e desliga o esforço automático, e ◔ mostra ou esconde a barra do savvy-progress.
- Painel de ajustes sem número de versão, "Buscar atualização" e "Report a bug".

Testes do autor: `tests-original.ts.txt` (escritos para os textos em inglês e o visual padrão).
