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
    expect(row.all).toContain('cache esfria em 60 min')
    if (surface === 'desktop') expect(row.all).not.toContain('savvy-summary-box')

    // Faltando 15 min, amarelo; 5 min, vermelho.
    await clock.advance(45 * 60000)
    row = await band($, surface)
    expect(row.all).toContain('cache esfria em 15 min')
    expect(row.all).toContain('#e5b94e')

    await clock.advance(10 * 60000)
    row = await band($, surface)
    expect(row.all).toContain('cache esfria em 5 min')
    expect(row.all).toContain('#e5534b')

    // Passou de uma hora: frio.
    await clock.advance(6 * 60000)
    row = await band($, surface)
    expect(row.all).toContain('cache frio')
  })
}

test('desktop: sem espaço na linha, o cache desce para a linha de baixo', async ($, on) => {
  const clock = setup(on)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const turn = $.turn as any
  await turn.start({ text: 'oi', turnId: 't1' })
  await clock.advance(20000)
  await turn.complete({ reason: 'answer', answer: 'ok', turnId: 't1' })

  const row = await band($, 'desktop', 50)
  // Duas linhas: o resumo em cima e o cache sozinho embaixo.
  expect(row.all).toContain('savvy-summary-box')
  expect(row.all).toContain('cache esfria em 60 min')
})
