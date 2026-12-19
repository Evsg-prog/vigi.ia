// Mascaramento de dados pessoais. Roda ANTES de qualquer análise,
// totalmente no navegador. Devolve o texto mascarado e quantos itens foram ocultados.

// A ordem importa: padrões mais específicos primeiro.
const REGRAS = [
  { tipo: 'email', rotulo: '[E-MAIL OCULTO]', regex: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
  {
    tipo: 'chave_pix',
    rotulo: '[CHAVE PIX OCULTA]',
    regex: /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,
  },
  { tipo: 'cnpj', rotulo: '[CNPJ OCULTO]', regex: /\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g },
  { tipo: 'cpf', rotulo: '[CPF OCULTO]', regex: /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g },
  { tipo: 'cartao', rotulo: '[CARTÃO OCULTO]', regex: /\b(?:\d[ -]?){13,19}\b/g },
  {
    tipo: 'telefone',
    rotulo: '[TELEFONE OCULTO]',
    regex: /(?:\+?55[\s-]?)?\(?\b\d{2}\)?[\s-]?9?\d{4}[\s-]?\d{4}\b/g,
  },
  // Qualquer sequência longa de números que tenha sobrado (contas, protocolos...).
  { tipo: 'numero_longo', rotulo: '[NÚMERO OCULTO]', regex: /\b\d{8,}\b/g },
]

export const ROTULOS_MASCARA = {
  email: 'e-mail',
  chave_pix: 'chave Pix aleatória',
  cnpj: 'CNPJ',
  cpf: 'CPF',
  cartao: 'número de cartão',
  telefone: 'telefone',
  numero_longo: 'número longo',
}

/**
 * @param {string} texto
 * @returns {{ texto: string, ocultados: Record<string, number>, total: number }}
 */
export function mascararDadosPessoais(texto) {
  let resultado = String(texto ?? '')
  const ocultados = {}

  for (const { tipo, rotulo, regex } of REGRAS) {
    resultado = resultado.replace(regex, () => {
      ocultados[tipo] = (ocultados[tipo] ?? 0) + 1
      return rotulo
    })
  }

  const total = Object.values(ocultados).reduce((soma, n) => soma + n, 0)
  return { texto: resultado, ocultados, total }
}

/** Nome de arquivo seguro para guardar: oculta números longos e limita o tamanho. */
export function mascararNomeArquivo(nome) {
  const limpo = String(nome ?? '')
    .replace(/[\\/]/g, '_')
    .replace(/\d[\d .-]{6,}\d/g, '•••')
    .trim()
  return limpo.length > 120 ? `${limpo.slice(0, 100)}…${limpo.slice(-15)}` : limpo
}
