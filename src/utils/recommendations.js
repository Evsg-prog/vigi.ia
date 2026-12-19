// Escolhe as recomendações a partir dos sinais encontrados.
import { RECOMENDACOES } from '../data/signals.js'

export function recomendacoesPara(sinais, tipo) {
  const s = new Set(sinais)
  const chaves = []
  const tem = (...codigos) => codigos.some((c) => s.has(c))

  if (s.has('extorsao')) chaves.push('procurar_policia', 'guardar_provas')
  if (s.has('executavel')) chaves.push('nao_abrir_arquivo')
  if (tipo === 'link' && tem('imitacao_marca', 'encurtador', 'ip_no_endereco', 'dominio_suspeito', 'caracteres_incomuns', 'palavras_isca')) chaves.push('nao_clicar')
  if (tem('link_na_mensagem', 'link_suspeito')) chaves.push('nao_clicar')
  if (tem('pedido_senha', 'pedido_codigo', 'dados_pessoais', 'imitacao_marca', 'palavras_isca')) chaves.push('proteger_dados')
  if (s.has('falsa_identidade')) chaves.push('ligar_pessoa')
  if (tem('pedido_pix', 'transferencia')) chaves.push('contatar_banco')
  if (tem('falsa_identidade', 'ameaca_bloqueio', 'imitacao_marca', 'premio', 'urgencia')) chaves.push('outro_canal')

  const unicas = [...new Set(chaves)]
  if (unicas.length === 0) unicas.push('seguir_atento', 'outro_canal')
  return unicas.slice(0, 4).map((chave) => ({ chave, ...RECOMENDACOES[chave] }))
}

/** Sugere a categoria do registro a partir dos sinais. */
export function categoriaSugerida(tipo, sinais) {
  const s = new Set(sinais)
  if (s.has('extorsao')) return 'extorsao'
  if (s.has('pedido_pix')) return 'pix'
  if (s.has('pedido_codigo')) return 'conta_invadida'
  if (s.has('falsa_identidade')) return 'falsa_identidade'
  if (s.has('transferencia')) return 'fraude_financeira'
  if (tipo === 'link') return s.has('imitacao_marca') ? 'phishing' : 'link_falso'
  if (tipo === 'mensagem') return 'phishing'
  return 'outros'
}
