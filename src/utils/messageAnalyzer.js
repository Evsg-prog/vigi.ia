// Análise LOCAL de mensagens. O texto é mascarado antes, nunca sai do
// navegador e não é guardado. Aqui só existem regras de palavras e padrões.

import { avaliarRisco } from '../data/signals.js'
import { mascararDadosPessoais } from './mask.js'
import { normalizar } from './text.js'
import { analisarUrl, extrairUrls } from './urlAnalyzer.js'

export { normalizar }

// Cada regra: código do sinal + expressões (já sem acento, em minúsculas).
const REGRAS = [
  {
    sinal: 'urgencia',
    padroes: [
      /\burgente\b/, /\bimediatamente\b/, /\bagora mesmo\b/, /\bultim[ao]s? (horas?|chance|aviso|dia)\b/,
      /\bem (ate )?\d+ (minutos?|horas?)\b/, /\bexpira\b/, /\bprazo\b/, /\bhoje ainda\b/, /\bo quanto antes\b/,
      /\brapido\b/, /\bnao perca\b/, /\bsomente hoje\b/, /\bso hoje\b/, /\batencao\b/,
    ],
  },
  {
    sinal: 'ameaca_bloqueio',
    padroes: [/\bbloque(ad|i|o)/, /\bsuspens/, /\bcancelad/, /\bdesativad/, /\brestric/, /\bnegativad/, /\bencerrad/],
  },
  { sinal: 'pedido_pix', padroes: [/\bpix\b/, /\bchave aleatoria\b/, /\bqr ?code\b/, /\bcopia e cola\b/] },
  {
    sinal: 'transferencia',
    padroes: [/\btransfer/, /\bdeposit/, /\bpagamento\b/, /\bpague\b/, /\bpagar\b/, /\bboleto\b/, /\bted\b/, /\btaxa\b/, /\bme empresta\b/],
  },
  { sinal: 'pedido_senha', padroes: [/\bsenha\b/, /\bcvv\b/, /\bcodigo de seguranca\b/, /\bassinatura eletronica\b/] },
  {
    sinal: 'pedido_codigo',
    padroes: [/\bcodigo\b.*\b(sms|recebeu|chegou|verificacao|confirmacao|whats)/, /\b(sms|recebeu)\b.*\bcodigo\b/, /\btoken\b/, /\b6 digitos\b/],
  },
  {
    sinal: 'dados_pessoais',
    padroes: [
      /\bconfirm[ae] (seus|os) dados\b/, /\batualiz[ae] (seus|o) (dados|cadastro)\b/, /\bdados cadastrais\b/,
      /\binforme (seu|o) cpf\b/, /\bnumero do cartao\b/, /\bfoto (do|da) (documento|rg|cnh)\b/, /\bselfie\b/, /\brecadastr/,
    ],
  },
  {
    sinal: 'falsa_identidade',
    padroes: [
      /\b(troquei|mudei) de (numero|celular|telefone)\b/, /\b(esse|este|meu) (e o )?(meu )?(novo numero|numero novo)\b/,
      /\bcentral de (seguranca|atendimento)\b/, /\bgerente\b/, /\bsetor de seguranca\b/, /\breceita federal\b/,
      /\bcorreios\b/, /\bseu banco\b/, /\bbanco\b.*\b(informa|comunica|avisa)\b/, /\boi (mae|pai|vo|tia|tio|filh[oa])\b/,
      /\b(mae|pai|filh[oa]),? (sou eu|e eu)\b/, /\bsalva (esse|este|meu) numero\b/, /\bdetran\b/,
    ],
  },
  {
    sinal: 'extorsao',
    padroes: [
      /\b(fotos?|videos?) intim/, /\bvou (divulgar|expor|publicar|vazar|mandar para)\b/, /\bbitcoin\b/, /\bcripto/,
      /\bsenao (vou|todos|sua)\b/, /\bcaso contrario\b/, /\bsua familia (vai|vera)\b/, /\bsabemos onde\b/, /\bresgate\b.*\b(pag|valor)/,
    ],
  },
  {
    sinal: 'premio',
    padroes: [/\bparabens\b/, /\bvoce (ganhou|foi sorteado|foi selecionado)\b/, /\bpremio\b/, /\bsorteio\b/, /\bresgat[ae] (seu|o)\b/, /\bbrinde\b/],
  },
]

/**
 * Analisa uma mensagem.
 * @param {string} textoOriginal
 * @returns {{ sinais: string[], risco: string, pontuacao: number, ocultados: object, totalOcultados: number, linksEncontrados: number }}
 */
export function analisarMensagem(textoOriginal) {
  // 1) Mascara dados pessoais ANTES de qualquer outra coisa.
  const { texto: mascarado, ocultados, total } = mascararDadosPessoais(textoOriginal)
  const texto = normalizar(mascarado)
  const sinais = new Set()

  for (const { sinal, padroes } of REGRAS) {
    if (padroes.some((p) => p.test(texto))) sinais.add(sinal)
  }

  // 2) Links dentro da mensagem passam pela análise de endereços.
  const links = extrairUrls(mascarado)
  if (links.length > 0) sinais.add('link_na_mensagem')
  const algumLinkSuspeito = links.some((l) => analisarUrl(l).risco !== 'baixo')
  if (algumLinkSuspeito) sinais.add('link_suspeito')

  // 3) Combinações típicas de golpe garantem um nível mínimo, mesmo com poucos pontos.
  const pedeDinheiro = sinais.has('pedido_pix') || sinais.has('transferencia')
  const pedeAcesso = sinais.has('pedido_senha') || sinais.has('pedido_codigo')
  const forcarAlto =
    sinais.has('extorsao') ||
    (pedeDinheiro && (sinais.has('urgencia') || sinais.has('falsa_identidade'))) ||
    (pedeAcesso && (sinais.has('link_na_mensagem') || sinais.has('falsa_identidade')))
  // Ameaça + exigência de pagamento: indício consistente de possível extorsão (crime).
  const forcarCritico = sinais.has('extorsao') && (pedeDinheiro || sinais.has('urgencia'))

  const lista = [...sinais]
  const { risco, pontuacao } = avaliarRisco(lista, { minimo: forcarCritico ? 'critico' : forcarAlto ? 'alto' : 'baixo' })
  return {
    sinais: lista,
    risco,
    pontuacao,
    ocultados,
    totalOcultados: total,
    linksEncontrados: links.length,
  }
}
