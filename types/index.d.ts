export type Phase = 'plan' | 'design' | 'delegate' | 'review' | 'close'

export type PlannedTask = {
  title: string
  tier: string
  after: number[]
}

export type Flow = {
  title: string
  total: number
  done: number
  running: number
  phase: Phase
  isFinished: boolean
  tasks: PlannedTask[]
  /** Contado sozinho a partir dos subagentes, sem plano reportado. */
  isAuto?: boolean
  /** Copiado da lista de tarefas do app (update_plan), sem plano reportado. */
  isPlan?: boolean
  /** Quando a contagem começou (ms do relógio), para a previsão de tempo. */
  startedAt?: number
  /** Quando o último passo foi concluído. */
  lastAt?: number
}

/** Retrato tirado quando a pessoa manda a mensagem. */
export type TurnMark = {
  at: number
  five?: number
  fiveResets?: number
  week?: number
  weekResets?: number
}

export type LimitChange = {
  /** Uso agora, 0–100. */
  used: number
  /** Quanto subiu nesta resposta (pontos percentuais); sem leitura do começo, fica vazio. */
  delta?: number
}

/** O que aparece acima da caixa de mensagem quando a resposta termina. */
export type Summary = {
  ms: number
  endedAt: number
  five?: LimitChange
  week?: LimitChange
  context?: number
  isStopped: boolean
}

export type PlanStatus = 'pending' | 'in_progress' | 'completed'

/** Um passo da lista de tarefas que o app mostra embaixo das mensagens. */
export type PlanItem = {
  content: string
  status: PlanStatus
}

export type AgentStatus = 'running' | 'done' | 'failed'

export type AgentRun = {
  id: string
  agentId?: string
  type: string
  description: string
  model: string
  effort?: string
  status: AgentStatus
  startedAt: number
  endedAt?: number
  contextTokens: number
  contextMax: number
  tokens: number
  costUsd: number
  steps: number
  round: number
  /** Self-reported by the worker through the `step` tool. */
  stepDone?: number
  stepTotal?: number
  stepNote?: string
}

export type Panel = {
  isCompact: boolean
  isDoneCollapsed: boolean
  autoOpenedFor: string
}

declare module 'claude-code' {
  interface PluginState {
    'savvy-progress': {
      flow: Flow | null
      agents: AgentRun[]
      panel: Panel
      now: number
      plan: PlanItem[]
      mark: TurnMark | null
      summary: Summary | null
      limits: { five?: number; week?: number } | null
    }
  }
}

// O cache-tax (karanb192/cache-tax), quando instalado, expõe o estado do /keepwarm.
declare module 'claude-code' {
  interface EngineInterface {
    cacheTax: { status: () => Promise<{ keepwarm: 'on' | 'stopped' | 'off' }> }
  }
}

// O effortless local, quando instalado.
declare module 'claude-code' {
  interface EngineInterface {
    esforcoAuto: { abrirCompactar: () => Promise<void>; nivel: () => Promise<string | null> }
  }
}

// O botão do rodapé que mostra e esconde o resumo do savvy-progress local.
declare module 'claude-code' {
  interface EngineInterface {
    barraResumo: { existe: () => Promise<boolean>; alternar: () => Promise<void> }
  }
}
