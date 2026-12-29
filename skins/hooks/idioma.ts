import type { Kind } from './skin'

// Fork local: os textos do mod em português. A chave é o texto original em inglês, então um
// texto sem tradução aparece em inglês em vez de sumir. O idioma vem de `prefs.language`.

export type Language = 'en' | 'pt'

let current: Language = 'en'

export const setLanguage = (language: Language): void => {
  current = language
}

export const isPt = (): boolean => current === 'pt'

const PT: Readonly<Record<string, string>> = {
  // Nomes das ferramentas nas linhas
  Bash: 'Comando',
  PowerShell: 'Comando',
  Read: 'Leu',
  Edit: 'Editou',
  MultiEdit: 'Editou',
  Write: 'Gravou',
  NotebookEdit: 'Editou',
  Glob: 'Procurou',
  Grep: 'Buscou',
  WebFetch: 'Abriu página',
  WebSearch: 'Pesquisou na web',
  Skill: 'Skill',
  Searched: 'Buscou',
  Listed: 'Procurou',
  Looked: 'Consultou',
  // Botões e avisos
  Copy: 'Copiar',
  ' Copy ': ' Copiar ',
  'Copy as text': 'Copiar como texto',
  ' as text ': ' como texto ',
  ' new only ': ' só o novo ',
  'copy reply': 'copiar resposta',
  Copied: 'Copiado',
  'Could not copy here': 'Não deu para copiar aqui',
  'Copied the reply': 'Resposta copiada',
  'Copied the code': 'Código copiado',
  less: 'menos',
  more: 'mais',
  'show less': 'mostrar menos',
  Compact: 'Compactar',
  'Compact now': 'Compactar agora',
  // Cartões
  Output: 'Resultado',
  'no output': 'sem resultado na tela',
  ok: 'deu certo',
  failed: 'falhou',
  interrupted: 'interrompido',
  'timed out': 'passou do tempo',
  // Detalhes de uma linha aberta
  path: 'arquivo',
  background: 'segundo plano',
  mode: 'modo',
  'ignore case': 'ignorar maiúsculas',
  'line numbers': 'número das linhas',
  after: 'depois',
  before: 'antes',
  limit: 'limite',
  lines: 'linhas',
  command: 'comando',
  description: 'o que faz',
  pattern: 'busca',
  query: 'pesquisa',
  timeout: 'tempo máximo',
  skill: 'skill',
  args: 'pedido',
  // Medidores acima do prompt
  context: 'contexto',
  '7d': 'semana',
  now: 'agora',
}

export const t = (text: string): string => (current === 'pt' ? (PT[text] ?? text) : text)

// `3 lines` / `3 linhas`, em cada idioma.
export function countOf(n: number, word: 'line' | 'file' | 'result' | 'tool'): string {
  if (current !== 'pt') {
    return `${n} ${word}${n === 1 ? '' : 's'}`
  }

  const [one, many] = { line: ['linha', 'linhas'], file: ['arquivo', 'arquivos'], result: ['resultado', 'resultados'], tool: ['ação', 'ações'] }[word] as [string, string]

  return `${n} ${n === 1 ? one : many}`
}

const GROUP: Readonly<Record<Kind, readonly [string, string]>> = {
  read: ['leitura', 'leituras'],
  write: ['edição', 'edições'],
  run: ['comando', 'comandos'],
  search: ['busca', 'buscas'],
  web: ['página web', 'páginas web'],
  mcp: ['conector', 'conectores'],
  skill: ['skill', 'skills'],
  other: ['outra ação', 'outras ações'],
}

export const groupWord = (kind: Kind, count: number): string => GROUP[kind][count === 1 ? 0 : 1]

// Conectores da conta que chegam com um código no lugar do nome.
const CONNECTORS: Readonly<Record<string, string>> = {
  Claude_Browser: 'Navegador do app',
  'claude-in-chrome': 'Chrome',
  'claude-artifacts': 'Artefatos',
  'google-ads': 'Google Ads',
  'google-ads-alteracoes': 'Google Ads (alterações)',
  'scheduled-tasks': 'Agendamentos',
  'computer-use': 'Computador',
  ccd_turn: 'Lista de tarefas',
  terminal: 'Terminal',
  visualize: 'Visual',
}

export const connectorName = (server: string): string => (current === 'pt' ? (CONNECTORS[server] ?? server) : server)

// O passo que o app escreve ao lado do ícone ("Creating notes.md"), com o verbo traduzido.
const STEPS: readonly (readonly [RegExp, string])[] = [
  [/^Creating\b/, 'Criando'],
  [/^Writing the reply\b/, 'Escrevendo a resposta'],
  [/^Writing\b/, 'Gravando'],
  [/^Editing\b/, 'Editando'],
  [/^Updating\b/, 'Atualizando'],
  [/^Reading\b/, 'Lendo'],
  [/^Running\b/, 'Rodando'],
  [/^Searching\b/, 'Buscando'],
  [/^Fetching\b/, 'Abrindo'],
  [/^Loading\b/, 'Carregando'],
  [/^Using\b/, 'Usando'],
  [/^Thinking\b/, 'Pensando'],
  [/^Waiting for\b/, 'Esperando'],
  [/^Waiting\b/, 'Esperando'],
  [/^Compacting conversation\b/, 'Compactando a conversa'],
  [/^Compacting\b/, 'Compactando'],
]

export function step(message: string): string {
  const found = current === 'pt' ? STEPS.find(([verb]) => verb.test(message)) : undefined

  return found === undefined ? message : message.replace(found[0], found[1])
}

const MODES: Readonly<Record<string, string>> = {
  thinking: 'Pensando',
  responding: 'Escrevendo a resposta',
  'tool-use': 'Trabalhando',
  'tool-input': 'Preparando a próxima ação',
  requesting: 'Enviando',
}

// A palavra do passo quando o app não diz nenhum: em português, o que está acontecendo.
export const modeWord = (mode: string, fallback: string): string => (current === 'pt' ? (MODES[mode] ?? fallback) : fallback)
