import type { On, RenderElement } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

// Fork local: textos em português, skill com nome e painel do /skin explicado.

const SITE = { plugin: 'skins', viewport: { columns: 100, rows: 30 } } as const
const STOCK: RenderElement = { type: 'Text', props: {}, children: ['stock row'] }

const call = (tool: string, input: unknown, state: object = {}) => ({ tool_use_id: 'tu1', tool, input, isRunning: false, isErrored: false, isInterrupted: false, ...state })

const runSkin = ($: Engine, args: string) =>
  $.command.run({ command: 'skin', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 100 } })

function stub(on: On, asked: { props: Record<string, unknown> }[] = []) {
  mock.clock(on, { now: 10_000 })
  on('session.cwd', () => ({ value: '/work' }))
  on('env.get', () => ({ value: undefined }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.log', () => ({ value: undefined }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000, percent: 75 }, rateLimits: [{ kind: 'seven_day', percentUsed: 18 }] } }))
  on('tool.call', { tool: 'Skill' }, () => ({ result: 'Launching skill' }))
  on('ui.render', ($, e) => {
    asked.push(e as never)

    return STOCK
  })
}

const text = async (ui: { find: (q: { type: string; text: RegExp }) => Promise<unknown> }, re: RegExp) => (await ui.find({ type: 'Text', text: re })) !== undefined

const group = (calls: ReturnType<typeof call>[], surface: 'desktop' | 'terminal' = 'terminal') =>
  ({ ...SITE, surface, component: 'ToolGroup', requestId: 'g1', props: { calls, isActive: false, isExpanded: false } }) as const

test('o grupo fechado conta em português e diz o nome da skill', async ($, on) => {
  stub(on)
  await runSkin($, 'language pt')

  const um = await $.ui.mount(group([call('Read', {}), call('ToolSearch', {}), call('Bash', {}), call('Bash', {}), call('Edit', {})]))
  expect(await text(um, /1 leitura · 1 outra ação · 2 comandos · 1 edição +▸/)).toBe(true)
  await um.unmount()

  const dois = await $.ui.mount(group([call('Read', {}), call('Skill', { skill: 'nano-banana' }), call('Skill', { skill: 'reel' })]))
  expect(await text(dois, /1 leitura · skill nano-banana, reel/)).toBe(true)
})

test('no app, o grupo fica fechado com o resumo do próprio Claude Code', async ($, on) => {
  const asked: { props: Record<string, unknown> }[] = []
  stub(on, asked)
  await runSkin($, 'language pt')

  const row = await $.ui.mount(group([call('Read', {}), call('Bash', {})], 'desktop'))
  expect(await text(row, /stock row/)).toBe(true)
  expect(asked.at(-1)!.props.isExpanded).toBe(false)
})

test('as linhas dizem em português o que foi feito, e o conector pelo nome', async ($, on) => {
  stub(on)
  await runSkin($, 'language pt')

  const linha = async (tool: string, input: unknown) => {
    const ui = await $.ui.mount({ ...SITE, surface: 'desktop', component: 'ToolUse', requestId: tool, props: call(tool, input) })
    const lido = JSON.stringify(await ui.findAll({ type: 'Text' }))
    await ui.unmount()

    return lido
  }

  expect(await linha('Bash', { command: 'ls' })).toContain('Comando')
  expect(await linha('Edit', { file_path: '/work/a.ts' })).toContain('Editou')
  expect(await linha('Skill', { skill: 'nano-banana', args: 'x' })).toContain('nano-banana')
  expect(await linha('mcp__google-ads__ads_get_ad_entities', {})).toContain('Google Ads: ads get ad entities')
})

test('a faixa acima do prompt mostra a skill usada na resposta e os medidores em português', async ($, on) => {
  stub(on)
  on('session.measure', () => ({ changed: [] }) as never)
  on('turn.start', ($, e) => ({ turnId: e.turnId }))
  await runSkin($, 'language pt')
  const faixa = () =>
    $.ui.mount({ ...SITE, surface: 'terminal', component: 'AbovePrompt', requestId: 'band', props: { isCollapsed: false, hasSurvey: false, isWorking: false, maxRows: 4, bodyColumns: 100, scroll: { offset: 0, bodyRows: 4 }, view: {} } } as never)

  await $.tool.call({ tool: 'Skill', skill: 'nano-banana' } as never)
  await $.session.measure({ context: { window: 200000, percent: 75 }, rateLimits: [] } as never)

  const ui = await faixa()
  const lido = JSON.stringify(await ui.findAll({ type: 'Text' }))
  expect(lido).toContain('Skills nesta resposta: ')
  expect(lido).toContain('nano-banana')
  expect(lido).toContain('75% contexto')
  expect(lido).toContain('Conversa 75% cheia')
  expect(lido).toContain('18% semana')
  await ui.unmount()

  await $.turn.start({ text: 'oi', turnId: 't1' } as never)
  const nova = await faixa()
  expect(JSON.stringify(await nova.findAll({ type: 'Text' })), 'uma resposta nova começa sem skills').not.toContain('nano-banana')
})

test('no app, o passo em andamento sai em português, com e sem o modo calmo', async ($, on) => {
  const asked: { props: Record<string, unknown> }[] = []
  stub(on, asked)
  await runSkin($, 'language pt')
  const passo = (message: string | null, mode: string) =>
    $.ui.mount({ ...SITE, surface: 'desktop', component: 'Spinner', requestId: 'main', props: { word: 'Sauteing', message, suffix: '…', mode } } as never)

  const lendo = await passo('Reading notes.md', 'tool-use')
  expect(await text(lendo, /^Lendo notes\.md$/)).toBe(true)
  await lendo.unmount()

  const pensando = await passo(null, 'thinking')
  expect(await text(pensando, /^Pensando$/)).toBe(true)
  await pensando.unmount()

  await runSkin($, 'calm')
  const calmo = await passo(null, 'thinking')
  expect(asked.at(-1)?.props.word).toBe('Pensando')
  await calmo.unmount()
})

const PANE = (surface: 'terminal' | 'desktop') =>
  ({ ...SITE, surface, component: 'Pane', requestId: 'skins-settings', props: { title: 'Skins', isFocused: true, bodyColumns: 80, placement: 'inline', scroll: { offset: 0, bodyRows: 30 }, view: {} } }) as const

test('o painel explica cada ajuste, esconde no app os que só valem no terminal e aplica o recomendado', async ($, on) => {
  stub(on)
  await runSkin($, 'language pt')
  await runSkin($, 'calm')
  await runSkin($, 'fold off')

  const pane = await $.ui.mount(PANE('desktop'))
  expect(await text(pane, /tira as animações/)).toBe(true)
  expect(await pane.find({ type: 'Button', key: 'ajuste-quiet' } as never)).toBeDefined()
  expect(await pane.find({ type: 'Button', key: 'ajuste-rail' } as never)).toBeUndefined()
  await pane.press({ key: 'ajuste-band' })
  await pane.press({ key: 'ajuste-tables' })
  expect((await runSkin($, 'list')).text).toContain('| Medidores | desligado |')
  expect((await runSkin($, 'list')).text).toContain('| Tabelas | texto |')
  await pane.unmount()

  const de = await $.ui.mount(PANE('desktop'))
  await de.press({ key: 'recomendado' })
  await de.unmount()
  const lista = (await runSkin($, 'list')).text ?? ''
  expect(lista).toContain('| Medidores | ligado |')
  expect(lista).toContain('| Modo calmo | desligado |')
  expect(lista).toContain('| Encurtar código longo | ligado |')

  const terminal = await $.ui.mount(PANE('terminal'))
  expect(await terminal.find({ type: 'Button', key: 'ajuste-rail' } as never)).toBeDefined()
})
