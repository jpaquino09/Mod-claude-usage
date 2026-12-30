import re,json,sys
D=sys.argv[1]
def troca(s,a,b,n=1):
    assert s.count(a)>=1 and (n is None or s.count(a)==n),(a[:70],s.count(a)); return s.replace(a,b)
f=D+'/hooks/register.tsx'; s=open(f,encoding='utf-8',newline='').read(); assert '\r\n' not in s
s=troca(s,"/(opus|sonnet)-5-5/.test(modelId)","/(opus|sonnet)-5-[5-9](?!\\d)/.test(modelId)")
s=troca(s,"// Changing effort between two requests keeps the prompt cache on these models only.","// Fork local: liberado do 5.5 em diante, como diz a documentação do Claude Code (o original só aceitava o 5.5).\n// Changing effort between two requests keeps the prompt cache on these models only.")
s=troca(s,"from './theme'\n","from './theme'\nimport { aviso } from './pt'\n")
s=s.replace("$.ui.toast(","avisa($, ")
s=troca(s,"export const EFFORTS: Effort[]","const avisa = ($: EngineInterface, texto: string) => $.ui.toast(aviso(texto))\nexport const EFFORTS: Effort[]")
# sem busca de atualizacao: uma versao nova apagaria a adaptacao
s=troca(s,"  const fromGit = await latestFromGit($).catch(() => undefined)\n","  if (SEM_ATUALIZACAO) return { how: 'cópia local' }\n  const fromGit = await latestFromGit($).catch(() => undefined)\n")
s=troca(s,"async function latestAvailable(","/** Fork local: não procura versão nova, porque ela apagaria a adaptação. */\nconst SEM_ATUALIZACAO: boolean = true\nasync function latestAvailable(")
# o guia de configuracao nao abre: as escolhas ja vem feitas no plugin.json
s=troca(s,"setupDone !== true ? update(","GUIA_INICIAL && setupDone !== true ? update(")
s=troca(s,"async function markSetupDone(","/** Fork local: as escolhas já vêm prontas no plugin.json, então o guia não abre sozinho. */\nconst GUIA_INICIAL: boolean = false\nasync function markSetupDone(")
# "esforço baixo", "esforço: alto" pedidos por escrito
s=troca(s,"export function namedEffort(text: string): Effort | undefined {\n","""const NIVEL_PT: Record<string, Effort> = { baixo: 'low', médio: 'medium', medio: 'medium', alto: 'high', extra: 'xhigh', máximo: 'max', maximo: 'max' }
export function namedEffort(text: string): Effort | undefined {
  for (const m of text.matchAll(/esfor[çc]o\\s*(?:[:=]|no|em)?\\s*(baixo|m[ée]dio|alto|extra|m[áa]ximo)(?![\\p{L}])/giu)) {
    if (/(?<!\\p{L})(não|nao|nem|sem|nunca|bastava:?.*)(?!\\p{L})/iu.test(text.slice(Math.max(0, m.index - 25), m.index))) continue
    return NIVEL_PT[m[1].toLowerCase()]
  }
""")
open(f,'w',encoding='utf-8',newline='').write(s)
f=D+'/hooks/theme.ts'; t=open(f,encoding='utf-8',newline='').read()
t=troca(t,"  return out as T\n}","  for (const part of ['Text', 'Button', 'Select', 'Input']) if (part in out) out[part] = emPt(out[part])\n  return out as T\n}")
i=t.index('import ') if t.startswith('import') or '\nimport ' in t else 0
t="import { emPt } from './pt'\n"+t
open(f,'w',encoding='utf-8',newline='').write(t)
f=D+'/.claude-plugin/plugin.json'; p=json.load(open(f,encoding='utf-8'))
p['version']='1.72.0-local.1'; p['description']='Cópia local em português do effortless (HeyCubit, 1.72.0): escolhe sozinho o esforço de cada mensagem, também no Opus 5.6.'
u=p['userConfig']
for k,v in dict(judge='haiku',effortCeiling='high',hide='reason,timer,hot',compactWith='session',layout='minimal',swampAt='30').items(): u[k]['default']=v
json.dump(p,open(f,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
