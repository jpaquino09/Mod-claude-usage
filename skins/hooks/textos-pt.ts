import type { Prefs, SkinSlot } from '../types'

// Fork local: o que cada configuração faz, em português, para o painel, /skin list e /skin help.

export type Ajuste = {
  // A palavra do comando /skin e a tecla do painel original.
  word: string
  nome: string
  faz: string
  valor: (prefs: Prefs) => string
  ligado: (prefs: Prefs) => boolean
  // Só muda algo no Claude Code do terminal.
  soTerminal?: boolean
}

const simNao = (on: boolean): string => (on ? 'ligado' : 'desligado')
const chave = (word: string, field: keyof Prefs, nome: string, faz: string, soTerminal = false): Ajuste => ({
  word,
  nome,
  faz,
  valor: prefs => simNao(prefs[field] === true),
  ligado: prefs => prefs[field] === true,
  ...(soTerminal ? { soTerminal } : {}),
})

export const GRUPOS: readonly { titulo: string; ajustes: readonly Ajuste[] }[] = [
  {
    titulo: 'Enquanto eu trabalho',
    ajustes: [
      { word: 'calm', nome: 'Modo calmo', faz: 'tira as animações dos ícones e dos cartões', valor: prefs => simNao(prefs.calm !== null), ligado: prefs => prefs.calm !== null },
      chave('quiet', 'quiet', 'Esconder consultas', 'o que eu só li ou busquei fica em uma linha, sem o resultado'),
      chave('expand', 'expand', 'Abrir os grupos', 'mostra cada ação já aberta; desligado, fica só o resumo com as miniaturas e você abre com um clique'),
      chave('shell', 'shell', 'Cartão de comandos', 'resultado de comando em um cartão com “deu certo” ou “falhou”'),
      chave('highlight', 'highlight', 'Cores no resultado', 'pinta caminhos, números e erros dentro do cartão de comandos'),
    ],
  },
  {
    titulo: 'Nas respostas',
    ajustes: [
      {
        word: 'tables',
        nome: 'Tabelas',
        faz: 'cartão (bonito, copia pelo botão), texto (dá para selecionar) ou o padrão do Claude',
        valor: prefs => ({ on: 'cartão', text: 'texto', off: 'padrão' })[prefs.tables],
        ligado: prefs => prefs.tables !== 'off',
      },
      chave('fold', 'fold', 'Encurtar código longo', 'corta em 24 linhas com um botão “▾ mais”'),
      chave('copy', 'copy', 'Botão Copiar', 'em tabelas, códigos e diagramas'),
      chave('charts', 'charts', 'Diagramas', 'desenha o fluxograma em vez de mostrar o código dele'),
      chave('hints', 'hints', 'Avisar que há diagramas', 'me conta que posso responder com diagrama aqui'),
      chave('markdown', 'markdown', 'Avisos e listas de tarefas', 'caixas de “atenção” e itens com ☑ desenhados'),
      chave('math', 'math', 'Fórmulas', 'contas escritas como fórmula'),
      chave('commands', 'commands', 'Comandos com /', 'a resposta de /cost e parecidos vira tabela'),
      chave('links', 'links', 'Links', 'endereços de site ficam clicáveis'),
    ],
  },
  {
    titulo: 'Acima da caixa de mensagem',
    ajustes: [
      chave('band', 'band', 'Medidores', 'quanto da conversa, das 5 horas e da semana você já usou'),
      chave('countdown', 'countdown', 'Tempo para renovar', 'quanto falta para cada limite zerar, ao lado do medidor'),
      chave('compact', 'compact', 'Botão Compactar', 'resume a conversa com um clique; avisa a partir de 70%'),
    ],
  },
  {
    titulo: 'Só no terminal',
    ajustes: [
      chave('rail', 'rail', 'Linha lateral', 'liga as ações com um risco colorido', true),
      chave('shimmer', 'shimmer', 'Brilho', 'luz passando pela palavra enquanto trabalho', true),
      chave('time', 'time', 'Data e hora', 'no fim de cada resposta', true),
      chave('clip', 'clipOutput', 'Cortar resultado', 'só vale com o Cartão de comandos desligado', true),
      { word: 'prompt', nome: 'Sua mensagem', faz: 'lado do contorno', valor: prefs => ({ left: 'esquerda', right: 'direita', plain: 'sem contorno' })[prefs.prompt], ligado: () => true, soTerminal: true },
      { word: 'code', nome: 'Código na frase', faz: 'na cor da skin ou em vermelho', valor: prefs => (prefs.code === 'skin' ? 'cor da skin' : 'vermelho'), ligado: () => true, soTerminal: true },
      { word: 'icons', nome: 'Símbolos', faz: 'use simples se aparecerem quadradinhos', valor: prefs => (prefs.icons === 'unicode' ? 'normais' : 'simples'), ligado: () => true, soTerminal: true },
    ],
  },
]

export const NOMES_CORES: Readonly<Record<SkinSlot, string>> = {
  user: 'destaque e skills',
  fg: 'texto',
  muted: 'texto apagado',
  surface: 'topo da tabela',
  zebra: 'linha da tabela',
  border: 'contorno do prompt',
  ok: 'deu certo',
  err: 'erro',
  warn: 'interrompido',
  read: 'leitura',
  write: 'edição',
  run: 'comando',
  search: 'busca',
  web: 'página web',
  mcp: 'conector',
  other: 'outras ações',
}

// O conjunto sugerido: com movimento, sem o resultado das consultas, código longo encurtado.
export function recomendado(prefs: Prefs): Prefs {
  return {
    ...prefs,
    shimmer: true,
    rail: true,
    calm: null,
    quiet: true,
    expand: false,
    shell: true,
    highlight: true,
    tables: 'on',
    fold: true,
    copy: true,
    charts: true,
    hints: true,
    markdown: true,
    math: true,
    commands: true,
    links: true,
    band: true,
    countdown: true,
    compact: true,
  }
}

const tabela = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [head, head.map(() => '---'), ...rows].map(cells => `| ${cells.join(' | ')} |`).join('\n')

export function listaPt(
  prefs: Prefs,
  names: readonly string[],
  isBuiltIn: (name: string) => boolean,
  extra: readonly (readonly [string, string])[],
): string {
  const suas = names.filter(name => !isBuiltIn(name))
  const prontas = names.filter(isBuiltIn)

  return [
    `Skin em uso: **${prefs.skin}**`,
    '',
    `Suas: ${suas.length === 0 ? 'nenhuma' : suas.join(', ')}`,
    '',
    `Prontas: ${prontas.join(', ')}`,
    '',
    tabela(
      ['Configuração', 'Está', 'O que faz', 'Comando'],
      GRUPOS.flatMap(grupo => grupo.ajustes.map(um => [um.nome, um.valor(prefs), `${um.faz}${um.soTerminal === true ? ' (só no terminal)' : ''}`, `/skin ${um.word}`])),
    ),
    ...(extra.length === 0 ? [] : ['', extra.map(([name, value]) => `${name}: ${value}`).join(' · ')]),
    '',
    'Trocar de skin: `/skin nome`. Painel: `/skin`. Voltar ao visual do Claude: `/skin off`.',
  ].join('\n')
}

export const ajudaPt = (): string =>
  [
    'Comandos do skins',
    '',
    tabela(
      ['Comando', 'O que faz'],
      [
        ['`/skin`', 'abre o painel de configurações'],
        ['`/skin nome`', 'troca para aquela skin'],
        ['`/skin list`', 'todas as skins e configurações'],
        ['`/skin gallery`', 'todos os elementos desenhados, numerados'],
        ['`/skin off` · `on`', 'visual original do Claude, ou skins de volta'],
        ['`/skin copy` · `copy code`', 'copia a última resposta, ou só o último código'],
        ['`/skin pin` · `unpin` · `share`', 'visual próprio para esta pasta, desfazer, ou usar em todas'],
        ['`/skin language pt/en`', 'idioma dos textos'],
        ...GRUPOS.flatMap(grupo => grupo.ajustes.map(um => [`\`/skin ${um.word}\``, `${um.nome}: ${um.faz}`])),
      ],
    ),
  ].join('\n')
