import { expect, test } from 'claude-code/testing'

const PLUGIN = 'savvy-progress'
const band = { hasSurvey: false, isWorking: true, maxRows: 4, bodyColumns: 100, scroll: { offset: 0, bodyRows: 4 }, view: {} }
const spawn = (id: string, subagentType: string) => ({
  tool_use_id: `t-${id}`, prompt: 'faça algo', description: `Tarefa ${id}`, subagentType,
  provider: 'engine', parentModel: 'claude-opus-5-5', background: false, fork: false,
})

test('qualquer subagente acende a barra, recebe a instrução e conta ao terminar', async ($, on) => {
  on('clock.now', () => ({ value: 1_000_000 }))
  const opened: string[] = []
  on('ui.open', (_$, e) => { opened.push(e.id); return { value: { isPlaced: true } } })
  const prompts: string[] = []
  let n = 0
  on('agent.spawn', (_$, e) => { prompts.push(e.prompt); n += 1; return { model: 'claude-sonnet-5-5', agentId: `a${n}` } })
  on('turn.complete', () => ({ text: '' }) as never)

  await $.agent.spawn(spawn('1', 'Explore') as never)
  await $.agent.spawn(spawn('2', 'general-purpose') as never)
  expect(prompts[0]).toContain('mcp__savvy-progress__step')
  expect(opened).toEqual(['savvy-agents'])

  const bar = await $.ui.mount({ plugin: PLUGIN, surface: 'terminal', component: 'AbovePrompt', props: band })
  expect(await bar.find({ type: 'Text', text: /Trabalhando/ })).toBeDefined()
  expect(await bar.find({ type: 'Text', text: /Tasks 0\/2/ })).toBeDefined()
  await bar.unmount()

  const done = $.turn.complete as (e: unknown) => Promise<unknown>
  await done({ agentId: 'a1', reason: 'answer', answer: 'ok' })
  await done({ agentId: 'a1', reason: 'answer', answer: 'ok' }) // repetido não conta duas vezes
  const mid = await $.ui.mount({ plugin: PLUGIN, surface: 'terminal', component: 'AbovePrompt', props: band })
  expect(await mid.find({ type: 'Text', text: /Tasks 1\/2/ })).toBeDefined()
  await mid.unmount()

  await done({ agentId: 'a2', reason: 'answer', answer: 'ok' })
  const end = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'AbovePrompt', props: band })
  expect((await end.find({ key: 'savvy-agents' }))?.props.label).toBe('×2')
  await end.unmount()
})
