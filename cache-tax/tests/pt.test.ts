import { expect, test, tier } from 'claude-code/testing'
import { estado, pt, setLanguage } from '../hooks/pt'

tier('user')

test('o aviso de conversa retomada sai em português', () => {
  setLanguage({})
  expect(pt('resumed with up to 326,719 tokens of context and no time of its last response, so the cache may be cold. If it is, this message re-writes them at $8/MTok = $2.61.'))
    .toBe('conversa retomada com até 326.719 tokens, sem o horário da última resposta, então o cache pode estar frio. Se estiver, esta mensagem regrava tudo a US$ 8 por milhão = US$ 2,61.')
})

test('a faixa e o estado saem em português', () => {
  setLanguage({})
  expect(estado('warm')).toBe('quente')
  expect(pt('keepwarm 5h49m left · ping in 39m · 201k tokens · 1h rewrite up to $4.01')).toBe('aquecimento por mais 5h49m · ping em 39m · 201 mil tokens · regravar custa até US$ 4,01')
})

test('os dois botões continuam diferentes entre si', () => {
  setLanguage({})
  expect(pt('Send anyway ($4.01)')).toBe('Enviar mesmo assim (US$ 4,01)')
  expect(pt("Don't send")).toBe('Não enviar')
})

test('traduzir duas vezes não estraga, e frase desconhecida passa intacta', () => {
  setLanguage({})
  const uma = pt('cold write of 200k tokens paid ($4.00). /keepwarm off to stop.')
  expect(pt(uma)).toBe(uma)
  expect(pt('Some new upstream line')).toBe('Some new upstream line')
})

test('language en mantém os textos originais', () => {
  setLanguage({ language: 'en' })
  expect(pt('keepwarm is off')).toBe('keepwarm is off')
  expect(estado('cold')).toBe('cold')
  setLanguage({})
})
