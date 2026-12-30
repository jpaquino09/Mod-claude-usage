// Fork local: textos em português. Só troca o que aparece na tela; nomes internos e lógica ficam iguais.
export const PADRAO: boolean = true

const D: Record<string, string> = {
  Low: 'Baixo', Medium: 'Médio', High: 'Alto', XHigh: 'Extra', Max: 'Máximo', Min: 'Mínimo',
  low: 'Baixo', medium: 'Médio', high: 'Alto', xhigh: 'Extra', max: 'Máximo',
  'Deciding…': 'Escolhendo…', Paused: 'Pausado', Off: 'Desligado', Setup: 'Configurar', Settings: 'Ajustes',
  Compact: 'Compactar', Handoff: 'Nova conversa', 'Handing off…': 'Passando…', 'Not now': 'Agora não', Go: 'Ir',
  '✦ Compact': '✦ Compactar', '⇥ Handoff': '⇥ Nova conversa', 'Handoff instead': 'Nova conversa', 'Compact instead': 'Compactar',
  'Summary (optional)': 'O que manter (opcional)', Quick: 'Rápido', Full: 'Completo',
  'Clear & carry on': 'Limpar e continuar', 'Clear & wait': 'Limpar e esperar', 'Keep chat & copy': 'Manter a conversa e copiar',
  'A few seconds': 'Poucos segundos', 'Saves HANDOFF.md': 'Salva o arquivo HANDOFF.md',
  '✦ Chat went cold': '✦ O cache esfriou', 'Chat went cold': 'O cache esfriou',
  '✦ Chat is getting swamped': '✦ Conversa cheia', 'Chat is getting swamped': 'Conversa cheia',
  '✦ Running hot': '✦ Limite quase no fim', 'Running hot': 'Limite quase no fim', 'Save mode': 'Modo economia', 'Save mode on': 'Economia ligada',
  '✦ Judge down': '✦ Escolha automática com problema', 'Judge down': 'Escolha automática com problema', 'Open settings': 'Abrir ajustes',
  '✦ Handing off…': '✦ Preparando a nova conversa…', '✦ Handoff complete': '✦ Nova conversa pronta', '✦ Handoff copied': '✦ Resumo copiado',
  'Carried on from the last chat. The old one is cleared.': 'Continuando da conversa anterior, que foi limpa.',
  'Paste it into a new chat. This one stays.': 'Cole em uma conversa nova. Esta continua aqui.',
  '✦ Compacting…': '✦ Compactando…', 'The chat is being summed up. Takes a minute or so.': 'Resumindo a conversa. Leva cerca de um minuto.',
  '✦ Compact complete': '✦ Conversa compactada', 'The chat is summed up; the next message reads far less.': 'Conversa resumida. A próxima mensagem relê bem menos.',
  Effort: 'Esforço', Model: 'Modelo', 'Handoff & alerts': 'Nova conversa e avisos', Customize: 'Aparência', Judge: 'Quem escolhe',
  'How hard Claude thinks. The slider tips close calls; Min and Max are hard limits.': 'Quanto o Claude pensa. O controle pesa nas dúvidas; Mínimo e Máximo são limites fixos.',
  'Whether a simple prompt may run on a cheaper model, and which model writes a compaction.': 'Se um pedido simples pode usar um modelo mais barato, e qual modelo escreve o resumo ao compactar.',
  'The full handoff skill, when to suggest compacting, and which alerts show.': 'Quem escreve o resumo completo, quando sugerir compactar e quais avisos aparecem.',
  'How effortless looks and which parts it shows. Uninstall removes it.': 'Como o mod aparece e o que ele mostra. Desinstalar remove o mod.',
  'Haiku judges prompts and handoffs. Add Jev for quicker effort calls. Test checks it answers.': 'O Haiku lê cada mensagem e escolhe o esforço. Testar confere se ele responde.',
  'Cheaper when it can': 'Mais barato quando der', "Always the chat's": 'Sempre o da conversa', '⚠ experimental': '⚠ experimental',
  'A simple prompt may run on Haiku or Sonnet. Rarely pays: the other model has to reread the whole chat.': 'Pedido simples pode usar Haiku ou Sonnet. Raramente compensa: o outro modelo relê a conversa toda.',
  'Every prompt keeps the model you picked. Only effort changes.': 'Todo pedido usa o modelo que você escolheu. Só o esforço muda.',
  Cheapest: 'Mais barato', Cheaper: 'Barato', Balanced: 'Equilibrado', Smarter: 'Capaz', Smartest: 'Mais capaz', Helpers: 'Subagentes',
  "The judge picks each subagent's effort, medium or more": 'Cada subagente recebe um esforço próprio, no mínimo médio', "Subagents run at the chat's effort": 'Subagentes usam o esforço da conversa',
  'Haiku only': 'Só Haiku', 'Haiku (Jev if added)': 'Haiku (e Jev, se tiver chave)', Test: 'Testar', 'Testing…': 'Testando…', 'Paste TypeSafe key': 'Cole a chave TypeSafe',
  'Haiku gave no answer': 'O Haiku não respondeu', 'Compact with': 'Compactar com', "Chat's model": 'Modelo da conversa', 'Handoff skill': 'Skill do resumo', 'effortless (built in)': 'Do próprio mod',
  'Compact alert at': 'Avisar para compactar em', 'Handoff button': 'Botão de nova conversa', 'When advised': 'Quando fizer sentido', Always: 'Sempre',
  Look: 'Visual', Dashboard: 'Barra completa', Minimal: 'Mínimo', Appearance: 'Claro ou escuro', 'Match Claude Code': 'Igual ao Claude Code', Dark: 'Escuro', Light: 'Claro',
  Theme: 'Cor', Violet: 'Violeta', 'Claude orange': 'Laranja do Claude', 'Cherry blossom': 'Rosa', '← Back': '← Voltar', '· unsaved changes': '· mudanças não salvas',
  'Checking…': 'Verificando…', '✓ Up to date': '✓ Cópia local, sem atualização automática', 'Check for updates': 'Buscar atualização', 'Report a bug': 'Relatar problema', Save: 'Salvar',
  Uninstall: 'Desinstalar', 'Uninstalling…': 'Desinstalando…', 'Press again to uninstall': 'Clique de novo para desinstalar', '✦ Settings saved': '✦ Ajustes salvos', 'Settings saved': 'Ajustes salvos',
  'Switch to': 'Trocar para', '? The context reloads.': '? A conversa será relida.', Switch: 'Trocar', Keep: 'Manter',
}
const P: [RegExp, (...m: string[]) => string][] = [
  [/^(\w+) → (\w+)$/, (_, a, b) => `${D[a] ?? a} → ${D[b] ?? b}`],
  [/^(Quick|Full) handoff being written\. (.*)$/, (_, k) => (k === 'Full' ? 'Escrevendo o resumo completo. Demora um pouco.' : 'Escrevendo o resumo. Poucos segundos.')],
  [/^(\d+)k tokens re-read every message\.$/, (_, n) => `${n} mil tokens por mensagem`],
  [/^(?:Rereads|Next message rereads) (.+) tokens at full price\.$/, (_, n) => `A próxima mensagem relê ${n} tokens pelo preço cheio.`],
  [/^(\d+)% of your (.+) limit used(?: · resets (.+))?$/, (_, n, w, r) => `${n}% do limite ${w === 'weekly' ? 'da semana' : 'de 5 horas'} usado${r ? ` · renova ${dia(r)}` : ''}`],
  [/^(.+)\. Haiku stands in\.$/, (_, w) => `${w}. O Haiku está cobrindo.`],
  [/^([◉○☐☑]︎?) (.+)$/, (_, s, t) => `${s} ${CAIXAS[t] ?? D[t] ?? t}`],
  [/^(\w+) · (\w+) to (\w+)( · helpers)?$/, (_, a, b, c, h) => `${D[a] ?? a} · ${D[b] ?? b} a ${D[c] ?? c}${h ? ' · subagentes' : ''}`],
  [/^(Built in|\/\S+) · compact alert at (\d+)%$/, (_, a, n) => `${a === 'Built in' ? 'Do próprio mod' : a} · avisa em ${n}%`],
  [/^(Minimal|Dashboard) · (\d) of 2 on$/, (_, a, n) => `${D[a]} · ${n} de 2 ligados`],
  [/^(.+) · (working|failing)$/, (_, a, b) => `${a} · ${b === 'working' ? 'funcionando' : 'falhando'}`],
]
const CAIXAS: Record<string, string> = { 'Cache timer': 'Contagem do cache', 'Judge line': 'Motivo da escolha', 'Context alert': 'Aviso de conversa cheia', 'Running low alert': 'Aviso de limite', 'Cold cache alert': 'Aviso de cache frio' }
const DIAS: Record<string, string> = { Sun: 'dom', Mon: 'seg', Tue: 'ter', Wed: 'qua', Thu: 'qui', Fri: 'sex', Sat: 'sáb' }
const dia = (t: string) => t.replace(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)/, d => DIAS[d])

const AVISOS: [RegExp, string][] = [
  [/Auto is off\. You picked (\w+); turn Auto on to hand it back\./, 'você escolheu esforço $1, então a escolha automática foi desligada. Para religar, clique na bolinha ○ do rodapé.'],
  [/(.+)\. Haiku judges for now\./, '$1. O Haiku escolhe por enquanto.'],
  [/save mode off/, 'modo economia desligado'],
  [/save mode on, .*/, 'modo economia ligado: esforço no máximo médio até o limite renovar'],
  [/compact failed: /, 'não consegui compactar: '],
  [/handoff copied\. Paste it into a new chat\./, 'resumo copiado. Cole em uma conversa nova.'],
  [/the clipboard refused, so the handoff is in the prompt box/, 'não consegui copiar; o resumo está na caixa de mensagem'],
  [/the handoff was not written, nothing was cleared/, 'o resumo não foi escrito e nada foi apagado'],
  [/handoff failed: /, 'não consegui preparar a nova conversa: '],
  [/could not save /, 'não consegui salvar '],
]

/** Um texto da tela em português; o que não está na lista volta igual. */
export function traduz(texto: string): string {
  if (!PADRAO) return texto
  const m = texto.match(/^(\s*)([\s\S]*?)(\s*)$/)!
  const t = m[2]
  if (!t) return texto
  if (Object.hasOwn(D, t)) return m[1] + D[t] + m[3]
  for (const [re, f] of P) {
    const a = t.match(re)
    if (a) return m[1] + f(...(a as unknown as string[])) + m[3]
  }
  return texto
}
/** Um aviso rápido (toast) em português. */
export function aviso(texto: string): string {
  if (!PADRAO) return texto
  for (const [re, por] of AVISOS) if (re.test(texto)) return texto.replace(re, (_, a) => por.replace('$1', D[a] ?? a))
  return texto
}

type Peca = (props: Record<string, unknown>) => unknown
const filhos = (c: unknown): unknown => (typeof c === 'string' ? traduz(c) : Array.isArray(c) ? c.map(filhos) : c)
const feitas = new WeakMap<object, Peca>()
/** O elemento que traduz seus textos antes de desenhar. */
export function emPt<T>(Part: T): T {
  if (!PADRAO || typeof Part !== 'function') return Part
  let w = feitas.get(Part as object)
  if (!w) {
    const dentro = Part as unknown as Peca
    w = props => {
      if (!props || typeof props !== 'object') return dentro(props)
      const p: Record<string, unknown> = { ...props }
      if ('children' in p) p.children = filhos(p.children)
      for (const k of ['label', 'placeholder']) if (typeof p[k] === 'string') p[k] = traduz(p[k] as string)
      if (Array.isArray(p.options)) p.options = p.options.map(o => (o && typeof o === 'object' && typeof (o as { label?: unknown }).label === 'string' ? { ...o, label: traduz((o as { label: string }).label) } : o))
      return dentro(p)
    }
    feitas.set(Part as object, w)
  }
  return w as unknown as T
}
