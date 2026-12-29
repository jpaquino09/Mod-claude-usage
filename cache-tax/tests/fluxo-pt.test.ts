import { describe, expect, mock, test, tier } from 'claude-code/testing'
import type { Engine, Plugin, TestBody } from 'claude-code/testing'
import type { CommandRunInput, ConfigSetInput, ModelForkResult, On, PromptSubmitInput, RenderPropsOf, SessionRateLimit, SessionStartInput, TurnCompleteInput, TurnUsage } from 'claude-code'


tier('user')

const MIN = 60 * 1000
const HOUR = 60 * MIN
const START = 1_000_000

const session: SessionStartInput = { surface: null, isInteractive: true, cwd: '/work' }
type Surface = NonNullable<SessionStartInput['surface']>

const usage = (over: Partial<TurnUsage> = {}): TurnUsage => ({
  input_tokens: 2, output_tokens: 10, cache_read_input_tokens: 200000, cache_creation_input_tokens: 500, model: 'claude-fable-5-1', ...over,
})

// TurnCompleteInput is a union on `reason`; the tests only drive the answered arm.
type AnsweredTurn = Exclude<TurnCompleteInput, { reason: 'refusal' }>
let turns = 0
const turn = (over: Partial<AnsweredTurn> = {}): TurnCompleteInput => ({
  answer: 'ok', durationMs: 1000, isAborted: false, turnId: 't' + ++turns, reason: 'answer', usage: usage(), ...over,
})

const run = (command: 'keepwarm' | 'cache-tax', args: string): CommandRunInput => ({
  command, args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 },
})

const prompt = (text: string): PromptSubmitInput => ({ text, wait: false, origin: { kind: 'composer' } })
const themeChange = (value: string): ConfigSetInput => ({ key: 'theme', value, previous: 'dark', provider: { plugin: 'engine', tier: 'core' }, origin: { kind: 'composer' } })

type ForkAnswer = null | ModelForkResult | { read: number; write: number; out?: number; input?: number }

// Looser than the engine's type on purpose: the mod must cope with a report it cannot read.
type PromptCacheFixture = { isWarm?: boolean; expiresAt?: unknown; ttl?: string; recacheTokens?: number; lastMissCauses?: unknown }

// The world beneath the mod: its store, the engine's answers, and a fork that
// replies from a script so each test decides what the cache looked like.
function world(on: On, forkAnswers: ForkAnswer[], opts: { store?: Map<string, unknown>; commands?: string[]; live?: { tokens?: number }; startedAt?: () => number; sid?: string | (() => string); model?: string | (() => string); version?: { version: string; builtAt?: string }; modelGate?: () => Promise<void>; usageGate?: () => Promise<void>; stepGate?: () => Promise<void>; compactGate?: () => Promise<void>; compactSkip?: string; bandText?: string; theme?: { value: string }; noColor?: boolean; denyTheme?: boolean; writtenTheme?: string; themeGate?: () => Promise<void>; themeFails?: () => boolean; envGate?: () => Promise<void>; startGate?: () => Promise<void>; surfacesGate?: () => Promise<void>; surfacesFail?: () => boolean; roster?: Array<[string, Surface]>; rosterGate?: (op: 'attach' | 'detach', clientId: string) => Promise<void>; gate?: () => Promise<void>; steps?: TurnUsage[]; rateLimits?: SessionRateLimit[] | (() => SessionRateLimit[]); promptCache?: PromptCacheFixture | (() => PromptCacheFixture | undefined); storeGate?: (op: 'get' | 'set' | 'delete', key: string) => Promise<void>; keysGate?: () => Promise<void> } = {}) {
  if (opts.store) {
    const store = opts.store
    // A read takes its value first and is delivered after the gate, as a reply can arrive late.
    on('store.get', async ($, e) => { const value = store.get(e.key); await opts.storeGate?.('get', e.key); return { value } })
    on('store.set', async ($, e) => { await opts.storeGate?.('set', e.key); store.set(e.key, e.value); return { value: undefined } })
    on('store.delete', async ($, e) => { await opts.storeGate?.('delete', e.key); store.delete(e.key); return { value: undefined } })
    on('store.keys', async () => { const value = [...store.keys()]; await opts.keysGate?.(); return { value } })
  } else mock.store(on, {})
  const reads = { theme: 0, env: 0 }
  on('env.get', async ($, e) => { reads.env++; await opts.envGate?.(); return { value: e.name === 'NO_COLOR' && opts.noColor ? '1' : undefined } })
  on('config.list', async () => {
    reads.theme++
    await opts.themeGate?.()
    if (opts.themeFails?.()) throw new Error('config unavailable')
    return { value: [{ key: 'theme', label: 'Theme', kind: 'choice', value: opts.theme?.value ?? 'dark', provider: { plugin: 'engine', tier: 'core' }, isLocked: false }] }
  })
  on('config.set', ($, e) => opts.denyTheme ? { deny: 'theme locked' } : { value: opts.writtenTheme ?? e.value })
  const forks: number[] = []
  const status: Array<string | undefined> = []
  const logs: string[] = []
  const entered: string[] = []
  // The engine's roster of surfaces, by client: changed as an event is raised, before anything waits on it. A start
  // surface is the client the engine would name `<surface>:default`, unless one of that surface is already attached.
  const roster = new Map<string, Surface>(opts.roster ?? [])
  // A read takes the roster first and is delivered, or fails, after the gate.
  // How often each was asked of the engine beneath the mod.
  const calls = { surfaces: 0, attach: 0, detach: 0 }
  on('session.surfaces', async () => {
    calls.surfaces++
    const value = [...new Set(roster.values())]
    await opts.surfacesGate?.()
    if (opts.surfacesFail?.()) throw new Error('roster unavailable')
    return { value }
  })
  on('session.start', async ($, e) => {
    if (e.surface && ![...roster.values()].includes(e.surface)) roster.set(`${e.surface}:default`, e.surface)
    await opts.startGate?.()
    return { cwd: e.cwd }
  })
  on('session.end', ($, e) => ({ sessionId: e.sessionId }))
  on('session.attach', async ($, e) => { calls.attach++; roster.set(e.clientId, e.surface); await opts.rosterGate?.('attach', e.clientId); return { clientId: e.clientId } })
  on('session.detach', async ($, e) => { calls.detach++; roster.delete(e.clientId); await opts.rosterGate?.('detach', e.clientId); return { clientId: e.clientId } })
  on('session.id', () => ({ value: typeof opts.sid === 'function' ? opts.sid() : opts.sid ?? 'S1' }))
  on('session.version', () => ({ value: opts.version ?? { version: '1.2.3', builtAt: 'test-build' } }))
  on('session.model', async () => { await opts.modelGate?.(); return { value: (typeof opts.model === 'function' ? opts.model() : opts.model) ?? 'claude-fable-5-1' } })
  on('session.usage', async () => {
    await opts.usageGate?.()
    const pc = typeof opts.promptCache === 'function' ? opts.promptCache() : opts.promptCache
    return { value: { startedAt: opts.startedAt?.() ?? START, context: { window: 1000000, tokens: opts.live?.tokens }, rateLimits: (typeof opts.rateLimits === 'function' ? opts.rateLimits() : opts.rateLimits) ?? [], ...(pc === undefined ? {} : { promptCache: pc }) } as never }
  })
  const registered: string[] = []
  on('command.register', ($, e) => { registered.push(e.name); return { value: { command: e.name } } })
  on('command.list', () => ({ value: (opts.commands ?? []).map(name => ({ name, description: '', source: 'plugin' as const })) }))
  on('turn.complete', ($, e) => ({ text: e.answer }))
  on('turn.step', async function* ($, e) {
    const u = opts.steps?.shift() ?? null
    await opts.stepGate?.()
    yield { kind: 'stop' as const, stopReason: 'end_turn' as const, usage: u }
    return { turnId: e.turnId, index: e.index, answer: '', toolUses: [], stopReason: 'end_turn' as const, usage: u }
  })
  on('prompt.submit', ($, e) => { entered.push(e.text); return { text: e.text } })
  on('session.compact', async ($, e) => {
    await opts.compactGate?.()
    return opts.compactSkip === undefined ? { messages: e.messages } : { skip: opts.compactSkip }
  })
  on('classic.SessionStart', () => ({}))
  on('ui.log', ($, e) => { logs.push(e.text); return { value: undefined } })
  on('ui.status', ($, e) => { status.push(e.text); return { value: undefined } })
  on('ui.render', ($, e) => $.ui.resolve(e).Text({ children: [opts.bandText ?? ''] }))
  on('model.fork', async () => {
    forks.push(forks.length)
    if (opts.gate) await opts.gate()
    const a = forkAnswers.shift()
    // Older Claude Code releases returned null instead of a failure object.
    if (a === null || a === undefined) return { value: null as unknown as ModelForkResult }
    if ('isAnswered' in a) return { value: a }
    const value: ModelForkResult = { isAnswered: true, text: 'warm', usage: { input_tokens: a.input ?? 2, output_tokens: a.out ?? 1, cache_read_input_tokens: a.read, cache_creation_input_tokens: a.write } }
    return { value }
  })
  return { forks, status, logs, entered, reads, registered, calls }
}

const warm: ForkAnswer = { read: 200000, write: 0 }

// The dialog beneath the mod: answers with a label, or null to dismiss it, and records each question and its options.
function answering(on: On, answer: string | null) {
  const asked: Array<{ question: string; options: string[] }> = []
  on('tool.call', { tool: 'AskUserQuestion' }, ($, e) => {
    const q = e.questions[0]!
    asked.push({ question: q.question, options: q.options.map(o => o.label) })
    if (answer === null) return { deny: 'dismissed' }
    return { result: { questions: e.questions, answers: { [q.question]: answer } } }
  })
  return asked
}

// Fluxo inteiro em português: o botão traduzido precisa ser reconhecido como a resposta original.
async function conversaFria($: any, on: On) {
  const clock = mock.clock(on, { now: START })
  const store = new Map<string, unknown>()
  const w = world(on, [warm], { store })
  return { clock, w, store, abrir: async () => { await $.session.start(session); await $.turn.complete(turn()); await clock.advance(3 * HOUR) } }
}

test('pt: "Enviar mesmo assim" envia a mensagem e conta a regravação', async ($, on) => {
  const { w, abrir } = await conversaFria($, on)
  const asked = answering(on, 'Enviar mesmo assim (US$ 4,01)')
  await abrir()
  const r = await $.prompt.submit(prompt('oi'))
  expect(r.drop).toBe(undefined)
  expect(w.entered).toEqual(['oi'])
  expect(asked[0]!.options).toEqual(['Enviar mesmo assim (US$ 4,01)', 'Não enviar'])
  expect(asked[0]!.question).toContain('cache-tax: cache frio há 2h00m. Regravar: até 200.502 tokens a US$ 20 por milhão')
  await $.turn.complete(turn({ usage: usage({ cache_read_input_tokens: 0, cache_creation_input_tokens: 200000 }) }))
  expect(w.logs.some(l => l.startsWith('o cache estava frio: 200 mil tokens foram regravados (US$ 4,00)'))).toBe(true)
})

test('pt: "Não enviar" segura a mensagem', async ($, on) => {
  const { w, abrir } = await conversaFria($, on)
  answering(on, 'Não enviar')
  await abrir()
  const r = await $.prompt.submit(prompt('oi'))
  expect(r.drop).toBe('cache-tax: não enviado, nada foi gasto (economia de US$ 4,01). Envie de novo para eu perguntar outra vez, ou use /clear e comece com um resumo.')
  expect(w.entered).toEqual([])
})

test('pt: fechar a pergunta recusa uma vez, e reenviar passa', async ($, on) => {
  const { w, abrir } = await conversaFria($, on)
  answering(on, null)
  await abrir()
  expect((await $.prompt.submit(prompt('oi'))).drop).toContain('Envie de novo para confirmar')
  expect((await $.prompt.submit(prompt('oi'))).drop).toBe(undefined)
  expect(w.entered).toEqual(['oi'])
})

test('pt: comandos respondem em português', async ($, on) => {
  const { abrir } = await conversaFria($, on)
  await abrir()
  expect((await $.command.run(run('cache-tax', ''))).text).toContain('Estado: FRIO')
  expect((await $.command.run(run('keepwarm', 'off'))).text).toBe('o aquecimento está desligado')
})

// Neste fork o aquecimento automático vem desligado: sem opção nenhuma, regravar o cache não dispara pings.
for (const [nome, options, liga] of [['sem opção', {}, false], ['com off', { autoWarm: 'off' }, false], ['com on', { autoWarm: 'on' }, true]] as const) {
  test(`pt: aquecimento automático ${nome}: ${liga ? 'liga' : 'fica desligado'} depois de regravar`, { options }, async ($, on) => {
    const { clock, w, abrir } = await conversaFria($, on)
    answering(on, 'Enviar mesmo assim (US$ 4,01)')
    await abrir()
    await $.prompt.submit(prompt('oi'))
    await $.turn.complete(turn({ usage: usage({ cache_read_input_tokens: 0, cache_creation_input_tokens: 200000 }) }))
    await clock.advance(55 * MIN)
    expect(w.forks.length > 0).toBe(liga)
  })
}

test('pt: com o automático desligado, /keepwarm ainda aquece quando pedido', async ($, on) => {
  const { clock, w } = await conversaFria($, on)
  await $.session.start(session)
  await $.turn.complete(turn())
  await $.command.run(run('keepwarm', '90m'))
  await clock.advance(55 * MIN)
  expect(w.forks.length).toBe(1)
})
