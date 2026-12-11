import { expect, test } from 'claude-code/testing'

const PLUGIN = 'savvy-progress'
const PLAN = 'mcp__ccd_turn__update_plan'
const WRAP = 'mcp__ccd_turn__wrap_up'
const PROGRESS = 'mcp__savvy-progress__progress'
const band = { hasSurvey: false, isCollapsed: false, isWorking: true, maxRows: 4, bodyColumns: 100, scroll: { offset: 0, bodyRows: 4 }, view: {} }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const row = async ($: any) => {
  const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'AbovePrompt', props: band as never })
  const svg = await ui.find({ type: 'Svg' })
  await ui.unmount()
  return svg ? String(svg.props.source) : null
}

test('a lista de tarefas do app vira a barra e anda com ela', async ($, on) => {
  on('tool.call', () => ({ result: 'ok' }) as never)
  expect(await row($)).toBeNull()

  await $.tool.call({
    tool: PLAN,
    scope: 'first_task',
    items: [
      { content: 'Ler o código', status: 'in_progress' },
      { content: 'Escrever a mudança', status: 'pending' },
      { content: 'Testar', status: 'pending' },
    ],
  } as never)
  let svg = await row($)
  expect(svg).toContain('Ler o código')
  expect(svg).toContain('Tasks 0/3')

  await $.tool.call({ tool: PLAN, advance: true } as never)
  svg = await row($)
  expect(svg).toContain('Escrever a mudança')
  expect(svg).toContain('Tasks 1/3')

  await $.tool.call({ tool: PLAN, done: [2], start: 3 } as never)
  svg = await row($)
  expect(svg).toContain('Testar')
  expect(svg).toContain('Tasks 2/3')

  await $.tool.call({ tool: WRAP, recap: 'pronto' } as never)
  svg = await row($)
  expect(svg).toContain('Done')

  // Uma lista nova recomeça a barra.
  await $.tool.call({ tool: PLAN, items: [{ content: 'Outra coisa', status: 'in_progress' }] } as never)
  svg = await row($)
  expect(svg).toContain('Outra coisa')
  expect(svg).toContain('Tasks 0/1')
})

test('a lista de um subagente não mexe na barra', async ($, on) => {
  on('tool.call', () => ({ result: 'ok' }) as never)
  await $.tool.call({ tool: PLAN, agentId: 'a1', items: [{ content: 'Do subagente', status: 'in_progress' }] } as never)
  expect(await row($)).toBeNull()
})

test('um fluxo do savvy-flow em andamento continua mandando na barra', async ($, on) => {
  on('tool.call', { tool: PLAN }, () => ({ result: 'ok' }) as never)
  await $.tool.call({ tool: PROGRESS, title: 'Fluxo grande', phase: 'delegate', total: 4, done: 1 } as never)
  await $.tool.call({ tool: PLAN, items: [{ content: 'Passo', status: 'in_progress' }] } as never)
  const svg = await row($)
  expect(svg).toContain('Fluxo grande')
  expect(svg).toContain('Tasks 1/4')
})
