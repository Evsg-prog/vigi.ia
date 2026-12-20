// Dados de DEMONSTRAÇÃO, todos FICTÍCIOS, guardados só nesta aba (memória + sessionStorage).
// Substitui o antigo banco: não há servidor, conexão externa nem credencial.
// O sessionStorage mantém a demonstração ao recarregar ou digitar uma URL; fechar a aba apaga tudo.
// Só ficam guardados dados fictícios e resultados (códigos de sinais, nome mascarado, tamanho e hash),
// nunca textos, links ou arquivos analisados.
//
// As regras de acesso que antes ficavam no banco (RLS e funções) estão aqui:
// cada consulta confere o perfil ativo antes de devolver ou alterar dados.
// Os domínios usam o sufixo reservado .example (RFC 2606), que não existe na internet.
import { SINAIS } from '../data/signals.js'

export const PERFIS = {
  cidadao: { id: 'demo-cidadao', role: 'cidadao', display_name: 'Cidadão de demonstração', email: 'cidadao@vigia.demo' },
  investigador: { id: 'demo-investigador', role: 'investigador', display_name: 'Investigador de demonstração', email: 'investigador@vigia.demo' },
  admin: { id: 'demo-admin', role: 'admin', display_name: 'Administração de demonstração', email: 'admin@vigia.demo' },
}

// ---------------------------------------------------------------------------
// Perfil ativo (definido pelo AuthProvider)
// ---------------------------------------------------------------------------
let papelAtual = null

export function definirPapel(papel) {
  papelAtual = papel && PERFIS[papel] ? papel : null
}

export function papelAtivo() {
  return papelAtual
}

function exigirSessao() {
  if (!papelAtual) throw new Error('Sessão encerrada. Escolha um perfil de demonstração.')
  return papelAtual
}

export const ehEquipe = (papel = papelAtual) => papel === 'investigador' || papel === 'admin'

// ---------------------------------------------------------------------------
// Dados iniciais (eram o database/02_seed.sql)
// ---------------------------------------------------------------------------
const OCORRENCIAS = [
  ['OC-0024', 'Possível fraude financeira', 'fraude_financeira', 'em_analise', 'alto', '2026-12-17',
    'EXEMPLO FICTÍCIO. Mensagem dizendo ser do banco pedia confirmação de dados e um Pix para "liberar" a conta. O link apontava para central-valida-pix.example.',
    'cidadao', '2026-12-17T10:20:00-03:00'],
  ['OC-0023', 'Mensagem suspeita / phishing', 'phishing', 'registrada', 'medio', '2026-12-16',
    'EXEMPLO FICTÍCIO. E-mail com aviso de bloqueio de conta e link para atualizar cadastro em central-valida-pix.example.',
    'cidadao', '2026-12-16T15:05:00-03:00'],
  ['OC-0022', 'Uso indevido de identidade', 'falsa_identidade', 'relatorio_gerado', 'baixo', '2026-12-12',
    'EXEMPLO FICTÍCIO. Perfil em rede social usando foto de outra pessoa para pedir dinheiro emprestado a conhecidos.',
    'cidadao', '2026-12-12T09:40:00-03:00'],
  ['OC-0021', 'Ameaça recebida pela internet', 'extorsao', 'encerrada', 'medio', '2026-12-05',
    'EXEMPLO FICTÍCIO. Mensagem anônima exigindo pagamento para não divulgar supostas informações. A pessoa foi orientada a procurar a delegacia.',
    'cidadao', '2026-12-05T21:10:00-03:00'],
  ['OC-0025', 'Falso parente pedindo Pix', 'pix', 'registrada', 'alto', '2026-12-18',
    'EXEMPLO FICTÍCIO. Contato dizendo ter trocado de número pedia um Pix urgente para pagar uma conta.',
    'cidadao', '2026-12-18T08:15:00-03:00'],
  ['OC-0018', 'Página falsa de entrega', 'link_falso', 'em_analise', 'medio', '2026-12-02',
    'EXEMPLO FICTÍCIO. SMS de taxa de entrega pendente com link para premio-entrega.example.',
    null, '2026-12-02T11:00:00-03:00'],
  ['OC-0019', 'Conta de mensagens invadida', 'conta_invadida', 'registrada', 'alto', '2026-12-03',
    'EXEMPLO FICTÍCIO. Após informar um código recebido por SMS, a pessoa perdeu acesso ao aplicativo de mensagens.',
    null, '2026-12-03T18:30:00-03:00'],
  ['OC-0020', 'Falso suporte técnico', 'outros', 'encerrada', 'baixo', '2026-12-04',
    'EXEMPLO FICTÍCIO. Ligação oferecendo suporte e pedindo instalação de aplicativo de acesso remoto.',
    null, '2026-12-04T14:20:00-03:00'],
  ['OC-0017', 'Boleto adulterado', 'fraude_financeira', 'relatorio_gerado', 'alto', '2026-11-28',
    'EXEMPLO FICTÍCIO. Boleto recebido por e-mail com beneficiário diferente do esperado.',
    null, '2026-11-28T10:00:00-03:00'],
  ['OC-0016', 'Prêmio falso por mensagem', 'phishing', 'encerrada', 'medio', '2026-11-25',
    'EXEMPLO FICTÍCIO. Mensagem de "você ganhou" com link para premio-entrega.example pedindo taxa de resgate.',
    null, '2026-11-25T16:45:00-03:00'],
]

const INDICADORES = [
  ['OC-0024', 'dominio', 'central-valida-pix.example', 'Endereço central-valida-pix.example'],
  ['OC-0023', 'dominio', 'central-valida-pix.example', 'Endereço central-valida-pix.example'],
  ['OC-0024', 'padrao_mensagem', 'bloqueio_conta_pix', 'Aviso de bloqueio + pedido de Pix'],
  ['OC-0023', 'padrao_mensagem', 'bloqueio_conta_pix', 'Aviso de bloqueio + pedido de Pix'],
  ['OC-0021', 'padrao_mensagem', 'ameaca_pagamento', 'Ameaça com exigência de pagamento'],
  ['OC-0023', 'abordagem', 'falso_banco', 'Diz ser do banco'],
  ['OC-0024', 'abordagem', 'falso_banco', 'Diz ser do banco'],
  ['OC-0025', 'abordagem', 'falso_parente', 'Diz ser parente com número novo'],
  ['OC-0022', 'abordagem', 'falso_parente', 'Diz ser parente com número novo'],
  ['OC-0018', 'dominio', 'premio-entrega.example', 'Endereço premio-entrega.example'],
  ['OC-0016', 'dominio', 'premio-entrega.example', 'Endereço premio-entrega.example'],
  ['OC-0018', 'padrao_mensagem', 'taxa_pendente', 'Cobrança de taxa para liberar algo'],
  ['OC-0016', 'padrao_mensagem', 'taxa_pendente', 'Cobrança de taxa para liberar algo'],
  ['OC-0024', 'padrao_mensagem', 'taxa_pendente', 'Cobrança de taxa para liberar algo'],
  ['OC-0019', 'abordagem', 'pede_codigo_sms', 'Pede código recebido por SMS'],
  ['OC-0021', 'abordagem', 'pede_codigo_sms', 'Pede código recebido por SMS'],
  ['OC-0017', 'abordagem', 'falso_banco', 'Diz ser do banco'],
]

const EVIDENCIAS = [
  ['OC-0024', 'captura_tela.png', 'imagem', 1887437, true, null, '2026-12-17T10:30:00-03:00'],
  ['OC-0024', 'comprovante.pdf', 'documento', 245760, true, null, '2026-12-17T10:32:00-03:00'],
  ['OC-0024', 'mensagem.txt', 'texto', 512, false, 'registrado manualmente', '2026-12-17T10:35:00-03:00'],
  ['OC-0023', 'email_recebido.png', 'imagem', 932000, true, null, '2026-12-16T15:10:00-03:00'],
  ['OC-0018', 'sms_entrega.png', 'imagem', 640000, true, null, '2026-12-02T11:05:00-03:00'],
]

const HORA = 60 * 60 * 1000

function criarEstadoInicial() {
  let proximoId = 1
  const id = () => proximoId++

  const incidents = OCORRENCIAS.map(([code, title, category, status, risk, occurred_on, summary, owner, created_at]) => ({
    id: id(), code, title, category, status, risk, occurred_on, summary, owner, created_at, updated_at: created_at, is_demo: true,
  }))
  const porCodigo = new Map(incidents.map((i) => [i.code, i]))

  const events = []
  for (const oc of incidents) {
    events.push({ id: id(), incident_id: oc.id, status: 'registrada', note: 'Registro criado (demonstração).', actor_role: 'cidadao', created_at: oc.created_at })
    if (oc.status !== 'registrada') {
      events.push({
        id: id(), incident_id: oc.id, status: oc.status, note: 'Situação atualizada pela equipe (demonstração).', actor_role: 'investigador',
        created_at: new Date(Date.parse(oc.created_at) + 24 * HORA).toISOString(),
      })
    }
  }

  const indicators = INDICADORES.map(([code, kind, value, label]) => ({ id: id(), incident_id: porCodigo.get(code).id, kind, value, label }))

  const evidence = EVIDENCIAS.map(([code, file_name, file_type, size_bytes, comHash, note, processed_at]) => ({
    id: id(), incident_id: porCodigo.get(code).id, file_name, file_type, size_bytes,
    sha256: null, hashDe: comHash ? `VIGIA demo ${file_name}` : null, note, processed_at, is_demo: true,
  }))

  // 128 análises de demonstração (só tipo, risco e sinais). A cada 4, uma é do perfil Cidadão.
  const base = Date.parse('2026-12-18T12:00:00-03:00')
  const sinaisPor = [['imitacao_marca', 'palavras_isca'], ['urgencia', 'pedido_pix'], ['ameaca_bloqueio', 'link_na_mensagem'], ['tipo_divergente']]
  const analyses = Array.from({ length: 128 }, (_, i) => {
    const n = i + 1
    return {
      id: id(),
      code: `ANL-${String(n).padStart(4, '0')}`,
      kind: ['link', 'mensagem', 'mensagem', 'arquivo'][n % 4],
      risk: ['baixo', 'medio', 'alto', 'medio', 'baixo', 'alto', 'baixo'][n % 7],
      signals: sinaisPor[n % 4],
      score: null,
      owner: n % 4 === 0 ? 'cidadao' : null,
      is_demo: true,
      created_at: new Date(base - (128 - n) * 7 * HORA).toISOString(),
    }
  })
  Object.assign(analyses[127], { kind: 'link', risk: 'alto', signals: ['imitacao_marca', 'palavras_isca', 'dominio_suspeito'] })

  const reports = [
    ['REL-0042', 'Resumo do registro OC-0024', 'registro', 'OC-0024', null, 'cidadao', '2026-12-18T09:00:00-03:00'],
    ['REL-0041', 'Resultado da análise ANL-0128', 'analise', null, 'ANL-0128', 'cidadao', '2026-12-18T08:30:00-03:00'],
    ['REL-0040', 'Resumo de atividades', 'atividades', null, null, 'cidadao', '2026-12-15T18:00:00-03:00'],
    ['REL-0039', 'Resumo do registro OC-0022', 'registro', 'OC-0022', null, 'cidadao', '2026-11-30T10:00:00-03:00'],
    ['REL-0038', 'Resumo do registro OC-0017', 'registro', 'OC-0017', null, null, '2026-11-29T10:00:00-03:00'],
  ].map(([code, title, kind, oc, anl, owner, created_at]) => ({
    id: id(), code, title, kind,
    incident_id: oc ? porCodigo.get(oc).id : null,
    analysis_id: anl ? analyses.find((a) => a.code === anl).id : null,
    owner, created_at,
  }))

  return { incidents, events, indicators, evidence, analyses, reports, audit: [], proximoId, contadorAnalise: 128, hashesProntos: false }
}

const CHAVE_DADOS = 'vigia.demo-dados'
const VERSAO_DADOS = 1

function armazenamento() {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null
  } catch {
    return null
  }
}

function carregarSalvo() {
  try {
    const salvo = JSON.parse(armazenamento()?.getItem(CHAVE_DADOS) ?? 'null')
    return salvo?.versao === VERSAO_DADOS ? salvo.dados : null
  } catch {
    return null
  }
}

/** Guarda o estado da demonstração na sessão da aba (só dados fictícios e resultados). */
function salvar() {
  try {
    armazenamento()?.setItem(CHAVE_DADOS, JSON.stringify({ versao: VERSAO_DADOS, dados: db }))
  } catch {
    // Sem espaço ou sem sessionStorage: a demonstração continua só na memória.
  }
}

let db = carregarSalvo() ?? criarEstadoInicial()

function novoId() {
  return db.proximoId++
}

/** Volta os dados de demonstração ao estado inicial. */
export function reiniciarDemonstracao() {
  db = criarEstadoInicial()
  papelAtual = null
  try {
    armazenamento()?.removeItem(CHAVE_DADOS)
  } catch {
    // nada a limpar
  }
}

async function sha256Texto(texto) {
  const bytes = new TextEncoder().encode(texto)
  const resumo = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(resumo)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Os hashes dos arquivos fictícios são calculados com Web Crypto na primeira consulta. */
async function prepararHashes() {
  if (db.hashesProntos) return
  await Promise.all(
    db.evidence.filter((e) => e.hashDe && !e.sha256).map(async (e) => {
      e.sha256 = await sha256Texto(e.hashDe)
    }),
  )
  db.hashesProntos = true
  salvar()
}

const copiar = (obj) => structuredClone(obj)
const semDono = ({ owner, hashDe, ...resto }) => resto // eslint-disable-line no-unused-vars

// ---------------------------------------------------------------------------
// Regras de visibilidade (eram as políticas RLS)
// ---------------------------------------------------------------------------
function podeVerDono(owner) {
  const papel = exigirSessao()
  return ehEquipe(papel) || owner === papel
}

function ocorrenciasVisiveis() {
  return db.incidents.filter((i) => podeVerDono(i.owner))
}

function idsVisiveis() {
  return new Set(ocorrenciasVisiveis().map((i) => i.id))
}

// ---------------------------------------------------------------------------
// Auditoria
// ---------------------------------------------------------------------------
const ACOES_LIVRES = ['entrar', 'sair', 'gerar_pdf', 'abrir_canal_oficial']

function escreverAuditoria(action, target, outcome) {
  db.audit.unshift({ id: novoId(), actor_role: papelAtual, action, target: target ?? null, outcome, created_at: new Date().toISOString() })
  db.audit.length = Math.min(db.audit.length, 200)
  salvar()
}

export function registrarEventoDemo(acao, alvo = null) {
  if (!papelAtual || !ACOES_LIVRES.includes(acao)) return
  if (alvo !== null && !/^[A-Za-z0-9_-]{1,40}$/.test(alvo)) return
  escreverAuditoria(acao, alvo, 'permitido')
}

/** Registra a tentativa de abrir uma área que o perfil não pode ver. */
export function registrarAcessoNegado(area) {
  if (!papelAtual) return
  escreverAuditoria(`acessar_${area}`, null, 'bloqueado')
}

export function lerAuditoriaDemo(limite = 50) {
  const papel = exigirSessao()
  if (papel !== 'admin') {
    escreverAuditoria('consultar_auditoria', null, 'bloqueado')
    return { allowed: false, message: 'Acesso negado: apenas a administração consulta a auditoria.' }
  }
  escreverAuditoria('consultar_auditoria', null, 'permitido')
  return { allowed: true, logs: copiar(db.audit.slice(0, Math.min(Math.max(limite, 1), 200))) }
}

// ---------------------------------------------------------------------------
// Ocorrências
// ---------------------------------------------------------------------------
export function listarOcorrenciasDemo() {
  return copiar(ocorrenciasVisiveis().map(semDono)).sort((a, b) => b.code.localeCompare(a.code))
}

export async function buscarOcorrenciaDemo(codigo) {
  await prepararHashes()
  const oc = ocorrenciasVisiveis().find((i) => i.code === codigo)
  if (!oc) return null
  const dados = copiar(semDono(oc))
  dados.incident_events = copiar(db.events.filter((e) => e.incident_id === oc.id)).sort((a, b) => a.created_at.localeCompare(b.created_at))
  dados.incident_indicators = copiar(db.indicators.filter((i) => i.incident_id === oc.id))
  dados.evidence_metadata = copiar(db.evidence.filter((e) => e.incident_id === oc.id).map(semDono)).sort((a, b) => a.processed_at.localeCompare(b.processed_at))
  return dados
}

export function codigoDaOcorrencia(id) {
  return ocorrenciasVisiveis().find((i) => i.id === id)?.code ?? null
}

/** Só investigador e administração. Para o cidadão, recusa e audita (não basta esconder o botão). */
export function alterarSituacaoDemo(codigo, situacao) {
  const papel = exigirSessao()
  if (!ehEquipe(papel)) {
    escreverAuditoria('alterar_situacao', codigo, 'bloqueado')
    return { allowed: false, message: 'Seu perfil não tem permissão para alterar a situação de um registro.' }
  }
  const alvo = db.incidents.find((i) => i.code === codigo)
  if (!alvo) throw new Error('Registro não encontrado.')
  const agora = new Date().toISOString()
  alvo.status = situacao
  alvo.updated_at = agora
  db.events.push({ id: novoId(), incident_id: alvo.id, status: situacao, note: 'Situação atualizada pela equipe (demonstração).', actor_role: papel, created_at: agora })
  salvar()
  escreverAuditoria('alterar_situacao', codigo, 'permitido')
  return { allowed: true, message: 'Situação atualizada.' }
}

export function listarIndicadoresDemo() {
  const visiveis = idsVisiveis()
  return copiar(db.indicators.filter((i) => visiveis.has(i.incident_id)))
}

// ---------------------------------------------------------------------------
// Evidências (só metadados: nome mascarado, tipo, tamanho e SHA-256)
// ---------------------------------------------------------------------------
export async function listarArquivosDemo(incidentId) {
  await prepararHashes()
  if (!idsVisiveis().has(incidentId)) return []
  return copiar(db.evidence.filter((e) => e.incident_id === incidentId).map(semDono)).sort((a, b) => a.processed_at.localeCompare(b.processed_at))
}

/** Devolve o id criado, ou null quando o perfil não pode anexar ao registro. */
export function adicionarEvidenciaDemo(codigo, { nome, tipo, tamanho, sha256 }) {
  const papel = exigirSessao()
  const alvo = db.incidents.find((i) => i.code === codigo)
  if (!alvo) throw new Error('Registro não encontrado.')
  if (alvo.owner !== papel && !ehEquipe(papel)) {
    escreverAuditoria('anexar_evidencia', codigo, 'bloqueado')
    return null
  }
  if (!/^[0-9a-f]{64}$/i.test(sha256 ?? '')) throw new Error('Código SHA-256 inválido.')
  const limpo = String(nome ?? '').slice(0, 120).replace(/[0-9][0-9 .-]{6,}[0-9]/g, '•••')
  if (!limpo) throw new Error('Nome de arquivo vazio.')
  const nova = {
    id: novoId(), incident_id: alvo.id, file_name: limpo,
    file_type: ['imagem', 'documento', 'texto', 'outro'].includes(tipo) ? tipo : 'outro',
    size_bytes: tamanho, sha256: sha256.toLowerCase(), note: null, processed_at: new Date().toISOString(), is_demo: false,
  }
  db.evidence.push(nova)
  salvar()
  escreverAuditoria('anexar_evidencia', codigo, 'permitido')
  return nova.id
}

// ---------------------------------------------------------------------------
// Análises: só o RESULTADO (tipo, risco, pontuação e códigos de sinais). Nunca o conteúdo.
// ---------------------------------------------------------------------------
const RISCOS = ['baixo', 'medio', 'alto', 'critico']

export function registrarAnaliseDemo({ tipo, risco, sinais, pontuacao = null }) {
  const papel = exigirSessao()
  if (!['link', 'mensagem', 'arquivo'].includes(tipo)) throw new Error('Tipo de análise inválido.')
  if (!RISCOS.includes(risco)) throw new Error('Nível de risco inválido.')
  // Lista fechada: impede guardar texto livre no lugar de códigos de sinais.
  if (!Array.isArray(sinais) || sinais.length > 30 || sinais.some((s) => !SINAIS[s])) {
    throw new Error('Sinais inválidos: só códigos conhecidos são aceitos.')
  }
  db.contadorAnalise += 1
  const codigo = `ANL-${String(db.contadorAnalise).padStart(4, '0')}`
  db.analyses.push({
    id: novoId(), code: codigo, kind: tipo, risk: risco, signals: [...sinais],
    score: Number.isFinite(pontuacao) ? Math.round(pontuacao) : null,
    owner: papel, is_demo: false, created_at: new Date().toISOString(),
  })
  salvar()
  return codigo
}

function analisesVisiveis() {
  return db.analyses.filter((a) => podeVerDono(a.owner))
}

export function listarAnalisesDemo() {
  return copiar(analisesVisiveis().map(semDono)).sort((a, b) => b.created_at.localeCompare(a.created_at))
}

export function buscarAnaliseDemo({ id, codigo }) {
  const a = analisesVisiveis().find((x) => (id != null ? x.id === id : x.code === codigo))
  return a ? copiar(semDono(a)) : null
}

// ---------------------------------------------------------------------------
// Relatórios (índice; o PDF é montado no navegador)
// ---------------------------------------------------------------------------
export function listarRelatoriosDemo({ dias, tipo }) {
  const inicio = dias ? Date.now() - dias * 24 * HORA : null
  return copiar(
    db.reports
      .filter((r) => podeVerDono(r.owner))
      .filter((r) => !inicio || Date.parse(r.created_at) >= inicio)
      .filter((r) => !tipo || r.kind === tipo)
      .map(semDono),
  ).sort((a, b) => b.created_at.localeCompare(a.created_at))
}
