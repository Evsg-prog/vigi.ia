// Escolhe as recomendações a partir do tipo, do nível de risco e dos sinais.
// Em mensagens de risco alto ou crítico, a última etapa é procurar as autoridades policiais.
import { RECOMENDACOES } from '../data/signals.js'

const GRAVE = ['alto', 'critico']

function montar(chaves) {
  return [...new Set(chaves)].map((chave) => ({ chave, ...RECOMENDACOES[chave] }))
}

function paraMensagem(s, risco) {
  const tem = (...codigos) => codigos.some((c) => s.has(c))

  if (GRAVE.includes(risco)) {
    const chaves = ['nao_responder', 'nao_clicar_baixar', 'nao_fornecer', 'preservar_evidencias']
    if (tem('pedido_pix', 'transferencia', 'pedido_senha', 'pedido_codigo', 'dados_pessoais')) chaves.push('contatar_banco_urgente')
    if (s.has('falsa_identidade')) chaves.push('confirmar_parente')
    if (s.has('extorsao')) chaves.push('nao_pagar')
    chaves.push('procurar_policia') // sempre a última etapa nos casos graves
    return montar(chaves)
  }

  const chaves = []
  if (tem('link_na_mensagem', 'link_suspeito')) chaves.push('nao_clicar')
  if (tem('pedido_senha', 'pedido_codigo', 'dados_pessoais')) chaves.push('proteger_dados')
  if (s.has('falsa_identidade')) chaves.push('ligar_pessoa')
  if (tem('pedido_pix', 'transferencia')) chaves.push('contatar_banco')
  if (tem('falsa_identidade', 'ameaca_bloqueio', 'premio', 'urgencia')) chaves.push('outro_canal')
  if (risco === 'medio') chaves.push('guardar_provas')
  if (chaves.length === 0) chaves.push('seguir_atento', 'outro_canal')
  return montar(chaves)
}

function paraLink(s, risco, conteudoAnalisado) {
  const tem = (...codigos) => codigos.some((c) => s.has(c))
  const chaves = []

  if (GRAVE.includes(risco)) {
    chaves.push('nao_acessar')
    if (tem('imitacao_marca', 'grafia_semelhante', 'login_falso', 'formulario_senha', 'coleta_dados_sensiveis', 'palavras_isca')) chaves.push('trocar_senha')
    if (s.has('download_automatico')) chaves.push('nao_abrir_arquivo')
    chaves.push('outro_canal', 'denunciar_link')
  } else if (risco === 'medio') {
    chaves.push('confirmar_origem', 'proteger_dados', 'outro_canal')
  } else {
    chaves.push('seguir_atento')
    if (!s.has('dominio_conhecido')) chaves.push('confirmar_origem')
  }
  if (!conteudoAnalisado && risco !== 'critico') chaves.push('verificar_conteudo')
  return montar(chaves)
}

function paraArquivo(s, risco) {
  const chaves = []
  if (s.has('executavel') || s.has('tipo_divergente')) chaves.push('nao_abrir_arquivo')
  if (GRAVE.includes(risco)) chaves.push('guardar_provas', 'outro_canal')
  if (chaves.length === 0) chaves.push('seguir_atento')
  return montar(chaves)
}

/**
 * @param {string[]} sinais
 * @param {'link'|'mensagem'|'arquivo'} tipo
 * @param {{ risco?: string, conteudoAnalisado?: boolean }} opcoes
 */
export function recomendacoesPara(sinais, tipo, { risco = 'baixo', conteudoAnalisado = false } = {}) {
  const s = new Set(sinais)
  if (tipo === 'mensagem') return paraMensagem(s, risco)
  if (tipo === 'link') return paraLink(s, risco, conteudoAnalisado)
  return paraArquivo(s, risco)
}

/** Sugere a categoria do registro a partir dos sinais. */
export function categoriaSugerida(tipo, sinais) {
  const s = new Set(sinais)
  if (s.has('extorsao')) return 'extorsao'
  if (s.has('pedido_pix')) return 'pix'
  if (s.has('pedido_codigo')) return 'conta_invadida'
  if (s.has('falsa_identidade')) return 'falsa_identidade'
  if (s.has('transferencia')) return 'fraude_financeira'
  if (tipo === 'link') return s.has('imitacao_marca') || s.has('grafia_semelhante') || s.has('login_falso') ? 'phishing' : 'link_falso'
  if (tipo === 'mensagem') return 'phishing'
  return 'outros'
}
