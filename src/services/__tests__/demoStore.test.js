import { beforeEach, describe, expect, it } from 'vitest'
import { podeAcessar, podeAcessarRota } from '../../data/permissions.js'
import {
  adicionarEvidenciaDemo,
  alterarSituacaoDemo,
  buscarOcorrenciaDemo,
  definirPapel,
  lerAuditoriaDemo,
  listarArquivosDemo,
  listarOcorrenciasDemo,
  listarRelatoriosDemo,
  registrarAcessoNegado,
  registrarAnaliseDemo,
  reiniciarDemonstracao,
} from '../demoStore.js'

beforeEach(() => reiniciarDemonstracao())

describe('permissões de rota', () => {
  it('cidadão não acessa relações entre registros', () => {
    expect(podeAcessar('cidadao', 'relacoes')).toBe(false)
    expect(podeAcessarRota('cidadao', '/relacoes')).toBe(false)
    expect(podeAcessarRota('cidadao', '/casos')).toBe(true)
  })
  it('investigador e administrador acessam', () => {
    expect(podeAcessarRota('investigador', '/relacoes')).toBe(true)
    expect(podeAcessarRota('admin', '/relacoes')).toBe(true)
  })
})

describe('dados de demonstração (sem banco)', () => {
  it('cidadão vê só os próprios 5 registros; equipe vê os 10', () => {
    definirPapel('cidadao')
    expect(listarOcorrenciasDemo().map((o) => o.code)).toEqual(['OC-0025', 'OC-0024', 'OC-0023', 'OC-0022', 'OC-0021'])
    expect(listarRelatoriosDemo({}).length).toBe(4)
    definirPapel('investigador')
    expect(listarOcorrenciasDemo().length).toBe(10)
    expect(listarRelatoriosDemo({}).length).toBe(5)
  })
  it('todo registro e arquivo de exemplo é fictício', async () => {
    definirPapel('admin')
    const lista = listarOcorrenciasDemo()
    expect(lista.every((o) => o.is_demo && o.summary.startsWith('EXEMPLO FICTÍCIO'))).toBe(true)
    const oc = await buscarOcorrenciaDemo('OC-0024')
    expect(oc.evidence_metadata.every((e) => e.is_demo)).toBe(true)
  })
  it('hash dos arquivos fictícios é SHA-256 calculado localmente', async () => {
    definirPapel('cidadao')
    const oc = await buscarOcorrenciaDemo('OC-0024')
    expect(oc.evidence_metadata[0].sha256).toMatch(/^[0-9a-f]{64}$/)
  })
  it('cidadão não abre registro de outra pessoa', async () => {
    definirPapel('cidadao')
    expect(await buscarOcorrenciaDemo('OC-0018')).toBeNull()
    expect(await listarArquivosDemo(6)).toEqual([])
  })
  it('cidadão não altera situação; a tentativa é auditada e o admin vê', () => {
    definirPapel('cidadao')
    expect(alterarSituacaoDemo('OC-0024', 'encerrada').allowed).toBe(false)
    expect(lerAuditoriaDemo().allowed).toBe(false)
    registrarAcessoNegado('relacoes')
    definirPapel('admin')
    const { allowed, logs } = lerAuditoriaDemo()
    expect(allowed).toBe(true)
    expect(logs.filter((l) => l.outcome === 'bloqueado').map((l) => l.action)).toEqual(
      expect.arrayContaining(['alterar_situacao', 'consultar_auditoria', 'acessar_relacoes']),
    )
  })
  it('investigador altera situação e o histórico registra', async () => {
    definirPapel('investigador')
    expect(alterarSituacaoDemo('OC-0023', 'em_analise').allowed).toBe(true)
    const oc = await buscarOcorrenciaDemo('OC-0023')
    expect(oc.status).toBe('em_analise')
    expect(oc.incident_events.at(-1).actor_role).toBe('investigador')
  })
  it('evidência guarda só metadados, com nome mascarado', async () => {
    definirPapel('cidadao')
    const id = adicionarEvidenciaDemo('OC-0024', { nome: 'rg 123.456.789-00.png', tipo: 'imagem', tamanho: 10, sha256: 'a'.repeat(64) })
    expect(id).toBeTypeOf('number')
    const oc = await buscarOcorrenciaDemo('OC-0024')
    expect(oc.evidence_metadata.at(-1).file_name).toBe('rg •••.png')
    expect(adicionarEvidenciaDemo('OC-0018', { nome: 'x.png', tipo: 'imagem', tamanho: 1, sha256: 'b'.repeat(64) })).toBeNull()
  })
  it('análise guarda só códigos conhecidos, nunca texto livre', () => {
    definirPapel('cidadao')
    expect(registrarAnaliseDemo({ tipo: 'link', risco: 'alto', sinais: ['imitacao_marca'], pontuacao: 48 })).toBe('ANL-0129')
    expect(() => registrarAnaliseDemo({ tipo: 'mensagem', risco: 'alto', sinais: ['meu cpf é 123'] })).toThrow()
  })
  it('sem perfil escolhido, nada é lido', () => {
    definirPapel(null)
    expect(() => listarOcorrenciasDemo()).toThrow(/perfil/)
  })
})
