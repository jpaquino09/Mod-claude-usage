import { expect, mock, test } from 'claude-code/testing'

const PLUGIN = 'savvy-progress'
const PLAN = 'mcp__ccd_turn__update_plan'
const WRAP = 'mcp__ccd_turn__wrap_up'
const T0 = Date.parse('2026-12-04T12:00:00Z')
const props = (isWorking: boolean) => ({
  hasSurvey: false,
  isCollapsed: false,
  isWorking,
  maxRows: 4,
  bodyColumns: 140,
  scroll: { offset: 0, bodyRows: 4 },
  view: {},
})

// O texto que a pessoa lê: os pedaços de texto juntos e o alt dos desenhos.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const flat = (n: any): string =>
  typeof n === 'string' ? n : n && typeof n === 'object' ? `${n.props?.alt ?? ''}${(n.children ?? []).map(flat).join('')}` : ''

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const band = async ($: any, surface: 'terminal' | 'desktop', isWorking: boolean) => {
  const ui = await $.ui.mount({ plugin: PLUGIN, surface, component: 'AbovePrompt', props: props(isWorking) as never })
  const svg = await ui.find({ type: 'Svg' })
  const drawn = await ui.drawn()
  const tree = JSON.stringify(drawn)
  const dismiss = await ui.find({ key: 'savvy-dismiss' })
  await ui.unmount()
  const src = svg ? String(svg.props.source) : ''
  // Tira o SVG do texto, para o texto ser só o que está fora da barra.
  return { svg: src, text: src ? tree.split(JSON.stringify(src).slice(1, -1)).join('') : tree, all: tree + ' ' + flat(drawn), dismiss }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const setup = (on: any) => {
  const clock = mock.clock(on, { now: T0 })
  let five = 60
  let week = 64.6
  on('tool.call', () => ({ result: 'ok' }) as never)
  on('turn.start', (_$: unknown, e: { turnId?: string }) => ({ turnId: e.turnId ?? 't' }) as never)
  on('turn.complete', () => ({ text: '' }) as never)
  on('session.usage', () =>
    ({ value: {
      startedAt: T0,
      context: { window: 200000, tokens: 148000, percent: 74 },
      rateLimits: [
        { kind: 'five_hour', percentUsed: five, resetsAt: new Date(T0 + 80 * 60000).toISOString() },
        { kind: 'seven_day', percentUsed: week, resetsAt: new Date(T0 + 3 * 86400000).toISOString() },
      ],
    } }) as never,
  )
  return {
    clock,
    spend: (f: number, w: number) => {
      five += f
      week += w
    },
  }
}

for (const surface of ['desktop', 'terminal'] as const) {
  test(`${surface}: sem ✕, com previsão de tempo e resumo no fim`, async ($, on) => {
    const { clock, spend } = setup(on)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const turn = $.turn as any
    await turn.start({ text: 'faz isso', turnId: 't1' })

    await $.tool.call({
      tool: PLAN,
      items: [
        { content: 'Ler', status: 'in_progress' },
        { content: 'Mudar', status: 'pending' },
        { content: 'Testar', status: 'pending' },
        { content: 'Instalar', status: 'pending' },
      ],
    } as never)
    let row = await band($, surface, true)
    expect(row.dismiss).toBeFalsy()
    expect(row.svg + row.text).toContain('0 s')
    expect(row.svg + row.text).not.toContain('calculando')
    expect(row.svg).not.toContain('>0%<')

    // Antes de concluir um passo, o cronômetro conta o tempo que já passou.
    await clock.advance(80000)
    row = await band($, surface, true)
    expect(row.svg + row.text).toContain('1 min 20 s')
    await clock.advance(40000)

    // O primeiro passo levou 2 min: faltam 3 passos, ~6 min.
    await $.tool.call({ tool: PLAN, advance: true } as never)
    row = await band($, surface, true)
    expect(row.svg + row.text).toContain('~6 min restantes')

    // Dois minutos depois sem concluir nada, a previsão desce.
    await clock.advance(120000)
    row = await band($, surface, true)
    expect(row.svg + row.text).toContain('~4 min restantes')

    await clock.advance(12000)
    spend(3, 0.4)
    await $.tool.call({ tool: WRAP, recap: 'pronto' } as never)
    await turn.complete({ reason: 'answer', answer: 'ok', turnId: 't1' })

    // Parado: o resumo no lugar da barra.
    row = await band($, surface, false)
    expect(row.all).not.toContain('clip-path')
    expect(row.all).toContain('Respondeu em 4 min 12 s')
    expect(row.all).toContain('limite 5h +3% (63%)')
    expect(row.all).toContain('semana +0,4% (65%)')
    expect(row.all).not.toContain('contexto')
    expect(row.all).not.toContain('renova')

    // A próxima mensagem tira a barra concluída e o resumo dá lugar à nova barra.
    await turn.start({ text: 'outra', turnId: 't2' })
    row = await band($, surface, true)
    expect(row.text).not.toContain('Respondeu')
  })
}

test('a faixa do skins some sempre, inclusive antes da primeira resposta', async ($, on) => {
  setup(on)
  const rows = [
    { plugin: 'skins', tree: { type: 'Text', props: {}, children: ['contexto'] } },
    { plugin: 'outro', tree: { type: 'Text', props: {}, children: ['x'] } },
  ]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const kept: any[] = []
  on('ui.render', { component: 'AbovePromptList' }, // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (_$: unknown, e: any) => {
    kept.push(e.props.rows.map((r: { plugin: string }) => r.plugin))
    return { type: 'Box', props: {}, children: [] } as never
  })
  const list = async (isWorking: boolean) => {
    const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'AbovePromptList', props: { ...props(isWorking), rows } as never })
    await ui.unmount()
  }

  // Conversa nova ou app recém-aberto: ainda sem resumo, e a faixa do skins já não aparece.
  await list(false)
  expect(kept.at(-1)).toEqual(['outro'])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const turn = $.turn as any
  await turn.start({ text: 'oi', turnId: 't1' })
  await turn.complete({ reason: 'answer', answer: 'ok', turnId: 't1' })
  await list(false)
  expect(kept.at(-1)).toEqual(['outro'])
  await list(true)
  expect(kept.at(-1)).toEqual(['outro'])
})

test('sem leitura do começo, o resumo mostra só o uso, sem repetir o total como aumento', async ($, on) => {
  mock.clock(on, { now: T0 })
  // Leituras em ordem: começo e fim da 1ª resposta, começo e fim da 2ª. As do começo vêm vazias.
  const reads: [number, number][] = [[0, 0], [82, 68], [0, 0], [83, 68]]
  let calls = 0
  on('tool.call', () => ({ result: 'ok' }) as never)
  on('turn.start', () => ({ turnId: 't' }) as never)
  on('turn.complete', () => ({ text: '' }) as never)
  on('session.usage', () => {
    const [five, week] = reads[Math.min(calls++, reads.length - 1)] ?? [0, 0]
    return { value: {
      startedAt: T0,
      context: { window: 200000, tokens: 1000, percent: 1 },
      rateLimits: five === 0 ? [] : [
        { kind: 'five_hour', percentUsed: five, resetsAt: new Date(T0 + calls * 60 * 60000).toISOString() },
        { kind: 'seven_day', percentUsed: week },
      ],
    } } as never
  })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const turn = $.turn as any
  await turn.start({ text: 'oi', turnId: 't1' })
  await turn.complete({ reason: 'answer', answer: 'ok', turnId: 't1' })
  let row = await band($, 'desktop', false)
  expect(row.all).toContain('limite 5h (82%)')
  expect(row.all).not.toContain('+82%')

  // Na resposta seguinte, a leitura que faltou vem da anterior: +1% (83%), mesmo com o horário de renovação mudando.
  await turn.start({ text: 'de novo', turnId: 't2' })
  await turn.complete({ reason: 'answer', answer: 'ok', turnId: 't2' })
  row = await band($, 'desktop', false)
  expect(row.all).toContain('limite 5h +1% (83%)')
  expect(row.all).toContain('semana +0% (68%)')
})
