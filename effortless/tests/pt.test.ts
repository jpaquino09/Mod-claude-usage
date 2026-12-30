import { describe, expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'
import { cacheSafe, isFollowUp, keepsEffort, namedEffort } from '../hooks/register'
import { aviso, traduz } from '../hooks/pt'

const USO = { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
const RODAPE = { plugin: 'effortless', component: 'SessionMode', surface: 'desktop', props: { modes: [] } } as const
function motor(on: On, modelo = 'claude-opus-5-6', ditas: { role: string; text: string }[] = [], vivo?: { modelo: string; enviados: string[] }) {
  mock.store(on); mock.env(on, {}); const relogio = mock.clock(on)
  on('prompt.submit', (_$, e) => { vivo?.enviados.push(e.text); return { text: e.text } })
  on('ui.status', () => ({ value: undefined }))
  on('session.messages', () => ({ value: ditas }) as never)
  on('session.model', () => ({ value: vivo?.modelo ?? modelo }))
  on('command.list', () => ({ value: [] as never }))
  return relogio
}
function juiz(on: On, texto: string) {
  const v: string[] = []
  on('model.complete', (_$, e) => { v.push(e.prompt); return { value: { isAnswered: true as const, text: texto, usage: USO } } })
  return v
}
function envios(on: On) {
  const v: { model: string; effort: unknown }[] = []
  on('turn.step', async function* (_$, e) { v.push({ model: e.model, effort: e.effort }); return { turnId: e.turnId, index: e.index, answer: '', toolUses: [], stopReason: 'end_turn', usage: null } })
  return v
}
const manda = ($: any, text: string) => $.prompt.submit({ text, wait: false, origin: { kind: 'composer' } })
async function passo($: any, effort = 'high', model = 'claude-opus-5-6') {
  for await (const _ of $.turn.step({ turnId: 't1', index: 0, model, effort, messageCount: 1 })) { /* drena */ }
}

// Outro mod usando o que o effortless oferece, como faz o savvy-progress.
const VIZINHO = { name: 'vizinho', register: (on: On) => {
  on('command.run', { command: 'vizinho' }, async ($, e) => {
    if (e.args === 'abrir') await ($ as any).esforcoAuto.abrirCompactar()
    return { text: String(await ($ as any).esforcoAuto.nivel()) }
  })
} }
describe('cópia em português', () => {
  test('esforço muda no Opus 5.6 e no Sonnet 5.6; nos antigos não', () => {
    for (const m of ['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-opus-5-5', 'claude-opus-5-6[1m]']) expect(cacheSafe(m)).toBe(true)
    for (const m of ['claude-opus-5', 'claude-opus-4-8', 'claude-fable-5-2', 'claude-opus-5-20260101']) expect(cacheSafe(m)).toBe(false)
  })
  test('pedido simples no Opus 5.6 sai em esforço baixo, sem trocar o modelo', async ($, on) => {
    motor(on); juiz(on, '{"model":"haiku","effort":"low","why":"pergunta simples"}'); const s = envios(on)
    await manda($, 'qual é o nome da pasta do cliente?'); await passo($)
    expect(s[0]).toEqual({ model: 'claude-opus-5-6', effort: 'low' })
  })
  test('o juiz pede máximo e o teto segura em alto', async ($, on) => {
    motor(on); juiz(on, '{"model":"opus","effort":"max","why":"muito difícil"}'); const s = envios(on)
    await manda($, 'refaça a automação inteira e teste tudo'); await passo($, 'medium')
    expect(s[0].effort).toBe('high')
  })
  test('"pode" depois de um pedido mantém o esforço; depois de uma pergunta, o juiz decide', () => {
    for (const t of ['sim', 'pode', 'pode fazer', 'manda']) { expect(isFollowUp(t)).toBe(true); expect(keepsEffort(t, 'user: x\nassistant: Feito.')).toBe(true); expect(keepsEffort(t, 'user: x\nassistant: Posso criar?')).toBe(false) }
  })
  test('esforço pedido por escrito', () => {
    expect(namedEffort('faz com esforço baixo')).toBe('low'); expect(namedEffort('esforço: médio')).toBe('medium'); expect(namedEffort('Esforço máximo aqui')).toBe('max')
    expect(namedEffort('não use esforço alto')).toBeUndefined(); expect(namedEffort('Bastava: Sonnet, esforço baixo')).toBeUndefined(); expect(namedEffort('texto do anúncio mais alto')).toBeUndefined()
    expect(namedEffort('max effort')).toBe('max')
  })
  test('o rodapé aparece em português, sem Configurar e sem Handoff', async ($, on) => {
    motor(on); juiz(on, '{"model":"haiku","effort":"low","why":"simples"}')
    on('ui.render', () => null as never)
    const r = await $.ui.mount(RODAPE as never)
    await manda($, 'qual é o nome da pasta?')
    const t = JSON.stringify(await (r as any).drawn())
    expect(t).toMatch(/Baixo|Escolhendo/); expect(t).not.toContain('Configurar'); expect(t).not.toContain('Setup'); expect(t).not.toContain('"Low')
    await r.unmount()
  })
  test('o rodapé tem o botão da barra de limites só com o savvy-progress', async ($, on) => {
    motor(on); on('ui.render', () => null as never)
    let cliques = 0
    const vivo = { tem: false }
    on('engine.create', async (_$, e, next) => ({ ...(await next(e)), barraResumo: { existe: async () => vivo.tem, alternar: async () => { cliques++ } } }) as never)
    const sem = await $.ui.mount(RODAPE as never); expect(await sem.find({ key: 'resumo' })).toBeUndefined(); await sem.unmount()
    vivo.tem = true
    const com = await $.ui.mount(RODAPE as never); await com.press({ key: 'resumo' }); expect(cliques).toBe(1); await com.unmount()
  })
  test('o liga/desliga fica por último, colado no nível: roxo ligado, cinza desligado', async ($, on) => {
    motor(on); on('ui.render', () => null as never)
    const r = await $.ui.mount(RODAPE as never)
    const linha = async () => ((await (r as any).drawn()).children ?? []).filter((c: any) => c && typeof c === 'object')
    const bolinha = (l: any[]) => { const i = l.findIndex(c => c.props?.key === 'auto' || c.key === 'auto'); return { i, t: JSON.stringify(l[i]) } }
    let l = await linha(); let b = bolinha(l)
    expect(b.t).toContain('●'); expect(b.t).toMatch(/"color":"#/)
    expect(l.findIndex((c: any) => c.type === 'Text')).toBe(b.i + 1)
    expect(l.slice(b.i + 1).some((c: any) => c.type === 'Button')).toBe(false)
    await r.press({ key: 'auto' })
    l = await linha(); b = bolinha(l)
    expect(b.t).toContain('○'); expect(b.t).toContain('"dimColor":true'); expect(JSON.stringify(l[b.i + 1])).toContain('Desligado')
    await r.unmount()
  })
  test('textos', () => {
    expect(traduz(' Low → High ')).toBe(' Baixo → Alto '); expect(traduz(' Deciding… ')).toBe(' Escolhendo… ')
    expect(traduz('312k tokens re-read every message.')).toBe('312 mil tokens por mensagem')
    expect(traduz('Balanced · low to high')).toBe('Equilibrado · Baixo a Alto'); expect(traduz('/minha-skill')).toBe('/minha-skill'); expect(traduz('constructor')).toBe('constructor')
    expect(aviso('effortless: Auto is off. You picked High; turn Auto on to hand it back.')).toContain('esforço Alto')
  })

  test('o guia de configuração não abre sozinho', async ($, on) => {
    motor(on); on('session.start', (_$, e) => ({ cwd: (e as any).cwd }) as never)
    await ($ as any).session.start({ surface: 'desktop', cwd: '/x' })
    const b = await $.ui.mount({ plugin: 'effortless', surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 100, scroll: { offset: 0, bodyRows: 10 }, view: {} } } as never)
    const t = JSON.stringify(await (b as any).drawn())
    expect(t).not.toContain('setup')
    await b.unmount()
  })

  test('o aviso de conversa cheia aparece em português, com Compactar', async ($, on) => {
    const rel = motor(on)
    on('session.usage', () => ({ value: { context: { tokens: 320_000, window: 1_000_000, percent: 32, breakdown: { rawMaxTokens: 400_000 } } } }) as never)
    on('session.start', (_$, e) => ({ cwd: (e as any).cwd }) as never)
    await ($ as any).session.start({ surface: 'desktop', cwd: '/x' })
    await rel.advance(16_000)
    const b = await $.ui.mount({ plugin: 'effortless', surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 100, scroll: { offset: 0, bodyRows: 10 }, view: {} } } as never)
    const t = JSON.stringify(await (b as any).drawn())
    expect(t).toContain('Conversa cheia'); expect(t).toContain('80%'); expect(t).not.toContain('32%'); expect(t).toContain('320 mil tokens por mensagem'); expect(t).toContain('"Compactar"'); expect(t).toContain('"Nova conversa"')
    await b.unmount()
  })

  for (const largura of [75, 140]) test(`barra de nova conversa cabe em ${largura} colunas`, async ($, on) => {
    motor(on)
    const r = await $.ui.mount(RODAPE as never); await (r as any).press({ key: 'handoff' }); await r.unmount()
    const b = await $.ui.mount({ plugin: 'effortless', surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: largura, scroll: { offset: 0, bodyRows: 10 }, view: {} } } as never)
    const t = JSON.stringify(await (b as any).drawn())
    expect(t).toContain('⇥ Nova conversa'); expect(t).not.toContain('"Compactar"'); expect(t).not.toContain('com resumo'); expect(t).not.toContain('Prefiro')
    expect(t.includes('Poucos segundos')).toBe(largura > 120)
    await b.unmount()
  })

  const ABOVE = { plugin: 'effortless', surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 98, scroll: { offset: 0, bodyRows: 10 }, view: {} } }
  const RESUMO = 'resumo da conversa'
  async function preparaIr($: any, on: On, veredito: string) {
    const comandos: string[] = []; const enviados: string[] = []; const vivo = { modelo: 'claude-opus-5-6', enviados }
    const rel = motor(on, vivo.modelo, [], vivo); juiz(on, veredito)
    on('command.run', (_$: any, e: any) => { comandos.push(`${e.command} ${e.args}`.trim()); if (e.command === 'model') vivo.modelo = `claude-${e.args}-5-6`; return {} as never })
    on('model.fork', () => ({ value: { isAnswered: true, text: RESUMO, usage: USO } }) as never)
    on('session.start', (_$: any, e: any) => ({ cwd: e.cwd }) as never)
    await $.session.start({ surface: 'desktop', cwd: '/x' })
    const r = await $.ui.mount(RODAPE as never); await r.press({ key: 'handoff' }); await r.unmount()
    const b = await $.ui.mount(ABOVE as never)
    return { rel, b, comandos, enviados }
  }
  test('Ir pergunta a tarefa, sugere o modelo e só então abre a conversa nele', async ($, on) => {
    const { rel, b, comandos, enviados } = await preparaIr($, on, '{"model":"sonnet","effort":"medium","why":"texto simples"}')
    await b.press({ key: 'handoff-go' })
    expect(JSON.stringify(await b.drawn())).toContain('Próxima tarefa'); expect(comandos).toEqual([])
    await b.input({ key: 'proxima-tarefa', text: 'escrever a legenda do post' })
    await rel.advance(100)
    const t = JSON.stringify(await b.drawn())
    expect(t).toContain('Sugestão: Sonnet, esforço médio'); expect(comandos).toEqual([])
    await b.press({ key: 'proxima-abrir' }); await rel.advance(5000)
    expect(comandos).toEqual(['clear', 'model sonnet'])
    expect(enviados[0]).toContain(RESUMO); expect(enviados[0]).toContain('escrever a legenda do post')
    await b.unmount()
  })
  test('Pular abre como antes, sem trocar o modelo', async ($, on) => {
    const { rel, b, comandos, enviados } = await preparaIr($, on, '{}')
    await b.press({ key: 'handoff-go' }); await b.press({ key: 'proxima-pular' }); await rel.advance(5000)
    expect(comandos).toEqual(['clear']); expect(enviados[0]).toContain(RESUMO); expect(enviados[0]).not.toContain('My next task')
    await b.unmount()
  })
  test('o Compactar de outro mod abre a barra e o nível enviado pode ser lido', { plugins: [VIZINHO] }, async ($, on) => {
    envios(on); const { rel, b } = await preparaIr($, on, '{"model":"haiku","effort":"low","why":"simples"}')
    await manda($, 'qual é o nome da pasta?'); await passo($)
    expect((await ($ as any).command.run({ command: 'vizinho', args: 'nivel' })).text).toBe('Baixo')
    await ($ as any).command.run({ command: 'vizinho', args: 'abrir' }); await rel.advance(3000)
    expect(JSON.stringify(await b.drawn())).toContain('compact-go'); await b.unmount()
  })
})
