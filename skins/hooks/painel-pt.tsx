import type { SkinSlot } from '../types'
import { TOGGLES } from './command'
import type { ToggleWord } from './command'
import { SLOTS } from './custom'
import type { Table } from './markdown'
import { groupRow, skillsLine, tableRows, toolRow } from './rows'
import type { Look } from './rows'
import type { PaneUi, SettingsActions, SettingsModel } from './settings'
import { colourOf } from './skin'
import { GRUPOS, NOMES_CORES } from './textos-pt'
import type { Ajuste } from './textos-pt'

// Fork local: o painel do /skin em português. Cada configuração em uma linha, com o que ela
// muda; no app, as que só funcionam no terminal ficam de fora.

const EXEMPLO: Table = {
  kind: 'table',
  header: ['Campanha', 'Resultados', 'Custo'],
  align: ['left', 'right', 'right'],
  rows: [
    ['Pesquisa', '18', 'R$ 32'],
    ['Reels', '11', 'R$ 41'],
  ],
}

const feito = { isRunning: false, isErrored: false, isInterrupted: false }

function previa(look: Look, width: number) {
  const { Box } = look.ui

  return (
    <Box flexDirection="column" borderStyle="round" borderColor={look.skin.palette.muted} paddingX={1}>
      {toolRow(look, { tool: 'Skill', input: {}, ...feito }, 'skill', 'nano-banana', {})}
      {toolRow(look, { tool: 'Bash', input: {}, ...feito }, 'run', 'npm run build', { ms: 2140 })}
      {toolRow(look, { tool: 'Edit', input: {}, ...feito }, 'write', 'src/Home.tsx', { ms: 380, added: 18, removed: 3 })}
      {groupRow(look, [
        { tool: 'Read', input: {}, ...feito },
        { tool: 'Read', input: {}, ...feito },
        { tool: 'Grep', input: {}, ...feito },
        { tool: 'WebSearch', input: {}, ...feito },
        { tool: 'mcp__x__y', input: {}, ...feito },
      ])}
      {tableRows(look, EXEMPLO, Math.max(20, width - 4))}
      {skillsLine(look, ['nano-banana'])}
    </Box>
  )
}

export function painelPt(look: Look, ui: PaneUi, model: SettingsModel, actions: SettingsActions) {
  const { Box, Text, Button, Input, Select } = ui
  const { palette } = look.skin
  const { prefs } = look
  const noTerminal = look.surface === 'terminal'

  const acionar = (word: string): void => {
    switch (word) {
      case 'calm':
        return actions.calm()
      case 'tables':
        return actions.tables()
      case 'prompt':
        return actions.prompt()
      case 'code':
        return actions.code()
      case 'icons':
        return actions.icons()
      default:
        return Object.hasOwn(TOGGLES, word) ? actions.toggle(word as ToggleWord) : undefined
    }
  }

  const linha = (um: Ajuste) => {
    const valor = um.valor(prefs)
    const on = um.ligado(prefs)
    const estado = valor === 'ligado' || valor === 'desligado' ? '' : `: ${valor}`

    return (
      <Box flexDirection="row" columnGap={1}>
        <Box flexShrink={0}>
          <Button key={`ajuste-${um.word}`} label={`${on ? '●' : '○'} ${um.nome}${estado}`} plain dimColor={!on} onPress={() => acionar(um.word)} />
        </Box>
        <Box flexShrink={1}>
          <Text color={palette.muted} wrap="wrap">
            {um.faz}
          </Text>
        </Box>
      </Box>
    )
  }

  return (
    <Box flexDirection="column" rowGap={1}>
      <Box flexDirection="row" flexWrap="wrap" columnGap={2}>
        <Text color={palette.muted}>Skin</Text>
        {model.names.map(name => (
          <Button key={`skin-${name}`} label={name === prefs.skin ? `${name} ●` : name} plain dimColor={name !== prefs.skin} onPress={() => actions.pick(name)} />
        ))}
      </Box>

      {previa(look, model.width)}

      <Button key="recomendado" label="Usar as configurações recomendadas" onPress={() => actions.recommend?.()} />

      {GRUPOS.filter(grupo => noTerminal || grupo.ajustes.some(um => um.soTerminal !== true)).map(grupo => (
        <Box flexDirection="column">
          <Text color={palette.user} bold>
            {grupo.titulo}
          </Text>
          {grupo.ajustes.map(linha)}
        </Box>
      ))}

      {noTerminal ? '' : <Text color={palette.muted}>As opções que só funcionam no terminal não aparecem aqui, porque não mudam nada no app.</Text>}

      <Box flexDirection="column">
        <Text color={palette.user} bold>
          Cores
        </Text>
        <Box flexDirection="row" flexWrap="wrap" columnGap={2}>
          {SLOTS.map(slot => (
            <Text>
              <Text color={colourOf(palette, slot)}>●</Text>
              <Text color={slot === model.editing ? palette.fg : palette.muted} bold={slot === model.editing}>
                {` ${NOMES_CORES[slot]}`}
              </Text>
            </Text>
          ))}
        </Box>
        <Box flexDirection="row" columnGap={2} marginTop={1}>
          <Select
            key="slot"
            label="Mudar a cor de"
            value={model.editing}
            options={SLOTS.map(slot => ({ value: slot, label: NOMES_CORES[slot] }))}
            onSelect={(value: string) => actions.edit(value as SkinSlot)}
          />
          <Input
            key="hex"
            label={colourOf(palette, model.editing)}
            placeholder="#rrggbb"
            value=""
            submitLabel="pintar"
            onSubmit={(value: string) => actions.paint(value.trim())}
          />
        </Box>
      </Box>
    </Box>
  )
}
