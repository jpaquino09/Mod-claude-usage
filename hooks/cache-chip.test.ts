import { expect, mock, test } from 'claude-code/testing'

const PLUGIN = 'savvy-progress'
const T0 = Date.parse('2026-12-04T12:00:00Z')
const props = (isWorking: boolean, bodyColumns = 140) => ({
  hasSurvey: false,
  isCollapsed: false,
  isWorking,
  maxRows: 4,
  bodyColumns,
  scroll: { offset: 0, bodyRows: 4 },
  view: {},
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const flat = (n: any): string =>
  typeof n === 'string' ? n : n && typeof n === 'object' ? `${n.props?.alt ?? ''}${(n.children ?? []).map(flat).join('')}` : ''

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const band = async ($: any, surface: 'terminal' | 'desktop', bodyColumns = 140) => {
  const ui = await $.ui.mount({ plugin: PLUGIN, surface, component: 'AbovePrompt', props: props(false, bodyColumns) as never })
  const drawn = await ui.drawn()
  await ui.unmount()
  return { all: JSON.stringify(drawn) + ' ' + flat(drawn) }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const setup = (on: any) => {
  const clock = mock.clock(on, { now: T0 })
  on('tool.call', () => ({ result: 'ok' }) as never)
  on('turn.start', (_$: unknown, e: { turnId?: string }) => ({ turnId: e.turnId ?? 't' }) as never)
  on('turn.complete', () => ({ text: '' }) as never)
  on('session.usage', () =>
    ({ value: {
      startedAt: T0,
      context: { window: 200000, tokens: 1000, percent: 1 },
      rateLimits: [
        { kind: 'five_hour', percentUsed: 90, resetsAt: new Date(T0 + 80 * 60000).toISOString() },
        { kind: 'seven_day', percentUsed: 69, resetsAt: new Date(T0 + 3 * 86400000).toISOString() },
      ],
    } }) as never,
  )
  return clock
}

for (const surface of ['desktop', 'terminal'] as const) {
  test(`${surface}: o resumo conta quanto falta para o cache esfriar`, async ($, on) => {
    const clock = setup(on)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const turn = $.turn as any
    await turn.start({ text: 'oi', turnId: 't1' })
    await clock.advance(20000)
    await turn.complete({ reason: 'answer', answer: 'ok', turnId: 't1' })

    let row = await band($, surface)
    expect(row.all).toContain('semana')
    expect(row.all).toContain('cache 60 min')
    if (surface === 'desktop') expect(row.all).not.toContain('savvy-summary-box')

    // Faltando 15 min, amarelo; 5 min, vermelho.
    await clock.advance(45 * 60000)
    row = await band($, surface)
    expect(row.all).toContain('cache 15 min')
    expect(row.all).toContain(surface === 'desktop' ? '#f3cd6b' : '#e5b94e')

    await clock.advance(10 * 60000)
    row = await band($, surface)
    expect(row.all).toContain('cache 5 min')
    expect(row.all).toContain(surface === 'desktop' ? '#ff8a80' : '#e5534b')

    // Passou de uma hora: frio.
    await clock.advance(6 * 60000)
    row = await band($, surface)
    expect(row.all).toContain('cache frio')
  })
}

for (const largura of [140, 98, 50]) test(`desktop, ${largura} colunas: uma linha só, com o cache e o Compactar, sem o esforço`, async ($, on) => {
  const clock = setup(on)
  let abriu = 0
  on('engine.create', async (_$, e, next) => ({ ...(await next(e)), esforcoAuto: { abrirCompactar: async () => { abriu++ }, nivel: async () => 'Médio' } }))
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const turn = $.turn as any
  await turn.start({ text: 'oi', turnId: 't1' })
  await clock.advance(20000)
  await turn.complete({ reason: 'answer', answer: 'ok', turnId: 't1' })
  const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'AbovePrompt', props: props(false, largura) as never })
  const linha = ((await ui.findAll({ type: 'Svg' })) as unknown as { props: { source: string; width: number; alt: string } }[]).find(x => x.props.alt.includes('cache'))!
  expect(linha.props.width).toBeLessThan(largura * 8 - 120)
  expect(linha.props.source).toContain('>60 min<')
  expect(linha.props.source).not.toContain('esforço')
  expect(linha.props.source).not.toContain('Respondeu')
  expect(linha.props.source.includes('>semana<')).toBe(largura > 50)
  await ui.press({ key: 'savvy-compactar' })
  expect(abriu).toBe(1)
  await ui.unmount()
})

test('desktop: sem o effortless, o Compactar roda o /compact', async ($, on) => {
  const clock = setup(on)
  const comandos: string[] = []
  on('command.run', (_$, e) => { comandos.push(e.command); return {} as never })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const turn = $.turn as any
  await turn.start({ text: 'oi', turnId: 't1' })
  await clock.advance(20000)
  await turn.complete({ reason: 'answer', answer: 'ok', turnId: 't1' })
  const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'AbovePrompt', props: props(false) as never })
  await ui.press({ key: 'savvy-compactar' })
  expect(comandos).toEqual(['compact'])
  await ui.unmount()
})

// O rodapé do effortless chama a barra por aqui.
const RODAPE = { name: 'rodape', register: (on: any) => {
  on('command.run', { command: 'alterna' }, async ($: any) => { await $.barraResumo.alternar(); return { text: String(await $.barraResumo.existe()) } })
} }
test('desktop: o botão do rodapé esconde o resumo, mostra de novo e guarda a escolha', { plugins: [RODAPE] } as never, async ($, on) => {
  const guardado = new Map<string, unknown>()
  on('store.get', (_$, e) => ({ value: guardado.get(e.key) }) as never)
  on('store.set', (_$, e) => { guardado.set(e.key, e.value); return { value: undefined } as never })
  on('session.start', () => ({ cwd: 'C:/x' }) as never)
  on('tool.register', () => ({ value: undefined }) as never)
  const clock = setup(on)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tudo = $ as any
  await tudo.session.start({ surface: 'desktop', isInteractive: true, source: 'startup', cwd: 'C:/x' })
  await tudo.turn.start({ text: 'oi', turnId: 't1' })
  await clock.advance(20000)
  await tudo.turn.complete({ reason: 'answer', answer: 'ok', turnId: 't1' })
  const alterna = () => tudo.command.run({ command: 'alterna', args: '' })
  expect((await band($, 'desktop')).all).toContain('savvy-summary-row')
  expect((await alterna()).text).toBe('true')
  expect((await band($, 'desktop')).all).not.toContain('savvy-summary-row')
  expect(guardado.get('resumoOculto')).toBe(true)
  await alterna()
  expect((await band($, 'desktop')).all).toContain('savvy-summary-row')
  expect(guardado.get('resumoOculto')).toBe(false)
})
