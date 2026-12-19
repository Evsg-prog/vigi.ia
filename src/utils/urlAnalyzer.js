// Análise LOCAL de endereços. Nunca abre, baixa ou envia o endereço:
// só lê o texto digitado e aplica regras.

import { classificarRisco } from '../data/signals.js'

// Marcas muito imitadas e seus domínios oficiais.
export const MARCAS = [
  { nome: 'itau', dominios: ['itau.com.br'] },
  { nome: 'bradesco', dominios: ['bradesco.com.br'] },
  { nome: 'caixa', dominios: ['caixa.gov.br'] },
  { nome: 'nubank', dominios: ['nubank.com.br'] },
  { nome: 'santander', dominios: ['santander.com.br'] },
  { nome: 'bancodobrasil', dominios: ['bb.com.br'] },
  { nome: 'bancointer', dominios: ['bancointer.com.br', 'inter.co'] },
  { nome: 'mercadopago', dominios: ['mercadopago.com.br', 'mercadopago.com'] },
  { nome: 'mercadolivre', dominios: ['mercadolivre.com.br'] },
  { nome: 'picpay', dominios: ['picpay.com'] },
  { nome: 'c6bank', dominios: ['c6bank.com.br'] },
  { nome: 'correios', dominios: ['correios.com.br'] },
  { nome: 'receita', dominios: ['gov.br'] },
  { nome: 'detran', dominios: ['gov.br'] },
  { nome: 'serasa', dominios: ['serasa.com.br'] },
  { nome: 'whatsapp', dominios: ['whatsapp.com', 'whatsapp.net', 'wa.me'] },
  { nome: 'instagram', dominios: ['instagram.com'] },
  { nome: 'facebook', dominios: ['facebook.com'] },
  { nome: 'netflix', dominios: ['netflix.com'] },
  { nome: 'ifood', dominios: ['ifood.com.br'] },
  { nome: 'shopee', dominios: ['shopee.com.br'] },
  { nome: 'magalu', dominios: ['magazineluiza.com.br', 'magalu.com'] },
  { nome: 'americanas', dominios: ['americanas.com.br'] },
  { nome: 'google', dominios: ['google.com', 'google.com.br'] },
]

const ENCURTADORES = new Set([
  'bit.ly', 'tinyurl.com', 'cutt.ly', 'encurtador.com.br', 'is.gd', 't.co', 'rb.gy', 'ow.ly',
  'shorturl.at', 'tiny.cc', 's.id', 'abre.ai', 'goo.gl', 'buff.ly', 'rebrand.ly', 't.ly', 'v.gd',
])

const TLDS_SUSPEITOS = new Set([
  'xyz', 'top', 'click', 'online', 'site', 'shop', 'live', 'buzz', 'icu', 'monster', 'rest',
  'zip', 'mov', 'cfd', 'sbs', 'cyou', 'quest', 'lol', 'support', 'help', 'win', 'bid', 'loan',
])

const PALAVRAS_ISCA = [
  'login', 'signin', 'verificar', 'verifica', 'validar', 'valida', 'atualizar', 'atualiza',
  'confirmar', 'desbloque', 'bloqueio', 'seguranca', 'premio', 'resgate', 'brinde', 'token',
  'senha', 'recadastr', 'regulariz', 'pendencia', 'taxa', 'cupom',
]

// Sufixos de dois níveis comuns (para achar o "domínio registrado").
const SUFIXOS_DUPLOS = ['com.br', 'gov.br', 'org.br', 'net.br', 'edu.br', 'leg.br', 'jus.br', 'co.uk', 'com.ar']

function normalizarLeet(texto) {
  return texto
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w')
}

/** Distância de edição (Levenshtein), limitada a textos curtos. */
export function distancia(a, b) {
  const linha = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let anterior = linha[0]
    linha[0] = i
    for (let j = 1; j <= b.length; j++) {
      const temp = linha[j]
      linha[j] = Math.min(linha[j] + 1, linha[j - 1] + 1, anterior + (a[i - 1] === b[j - 1] ? 0 : 1))
      anterior = temp
    }
  }
  return linha[b.length]
}

function pertenceAoDominio(host, dominio) {
  return host === dominio || host.endsWith(`.${dominio}`)
}

export function dominioRegistrado(host) {
  const partes = host.split('.')
  const sufixo = SUFIXOS_DUPLOS.find((s) => host.endsWith(`.${s}`))
  const tamanho = sufixo ? sufixo.split('.').length + 1 : 2
  return partes.slice(-tamanho).join('.')
}

function ehIp(host) {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true
  if (host.startsWith('[') && host.endsWith(']')) return true // IPv6
  if (/^(0x[0-9a-f]+|\d{8,10})$/i.test(host)) return true // IP em formato numérico/hex
  return false
}

/** Acha a marca que o host parece imitar (ou null). */
function marcaImitada(host) {
  const dominio = dominioRegistrado(host)
  const semSufixo = dominio.split('.')[0]
  // Junta o host inteiro sem pontos e hifens para pegar "itau-seguranca" e "nu-bank".
  const corrido = normalizarLeet(host.replace(/[.-]/g, ''))
  const pedacos = host.split(/[.-]/).map(normalizarLeet)

  for (const marca of MARCAS) {
    if (marca.dominios.some((d) => pertenceAoDominio(host, d))) continue

    const contemMarca = corrido.includes(marca.nome)
    const pareceMarca =
      marca.nome.length >= 5 &&
      [semSufixo, ...pedacos].some((p) => p.length >= 4 && p !== marca.nome && distancia(p, marca.nome) <= 1)

    if (contemMarca || pareceMarca) return marca
  }
  return null
}

/**
 * Analisa um endereço digitado.
 * @param {string} entrada
 * @returns {{ valido: boolean, host: string|null, sinais: string[], risco: 'baixo'|'medio'|'alto', marca: string|null }}
 */
export function analisarUrl(entrada) {
  const bruto = String(entrada ?? '').trim()
  const sinais = new Set()

  if (!bruto || /\s/.test(bruto)) {
    return { valido: false, host: null, sinais: ['formato_invalido'], risco: 'baixo', marca: null }
  }

  const comProtocolo = /^[a-z][a-z0-9+.-]*:\/\//i.test(bruto) ? bruto : `http://${bruto}`
  let url
  try {
    url = new URL(comProtocolo)
  } catch {
    return { valido: false, host: null, sinais: ['formato_invalido'], risco: 'baixo', marca: null }
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    return { valido: false, host: null, sinais: ['formato_invalido'], risco: 'medio', marca: null }
  }

  const host = url.hostname.toLowerCase().replace(/\.$/, '')
  if (!host.includes('.') && !ehIp(host)) {
    return { valido: false, host, sinais: ['formato_invalido'], risco: 'baixo', marca: null }
  }

  // Protocolo: só conta como sinal se a pessoa escreveu "http://" explicitamente.
  if (/^http:\/\//i.test(bruto)) sinais.add('sem_https')

  if (ehIp(host)) sinais.add('ip_no_endereco')

  const dominio = dominioRegistrado(host)
  if (ENCURTADORES.has(dominio) || ENCURTADORES.has(host)) sinais.add('encurtador')

  // O URL() converte letras de outros alfabetos para "xn--" (punycode).
  if (host.includes('xn--') || /[^\x20-\x7e]/.test(bruto) || url.username || bruto.includes('@')) {
    sinais.add('caracteres_incomuns')
  }
  if ((host.match(/-/g) ?? []).length >= 3) sinais.add('caracteres_incomuns')

  const tld = host.split('.').pop()
  if (TLDS_SUSPEITOS.has(tld)) sinais.add('dominio_suspeito')

  const marca = marcaImitada(host)
  if (marca) sinais.add('imitacao_marca')

  const caminho = normalizarLeet(`${host}${url.pathname}${url.search}`.toLowerCase())
  if (PALAVRAS_ISCA.some((p) => caminho.includes(p))) sinais.add('palavras_isca')

  if (url.port && !['80', '443'].includes(url.port)) sinais.add('porta_incomum')

  const niveis = host.split('.').length
  const temLinkEscondido = /https?%3a|https?:\/\/.*https?:\/\//i.test(bruto)
  if (niveis > 4 || bruto.length > 120 || temLinkEscondido) sinais.add('estrutura_inconsistente')

  const oficial = MARCAS.some((m) => m.dominios.some((d) => pertenceAoDominio(host, d)))
  if (oficial && sinais.size === 0) sinais.add('dominio_conhecido')

  const lista = [...sinais]
  const forcarAlto = marca !== null && (sinais.has('palavras_isca') || sinais.has('dominio_suspeito'))
  return {
    valido: true,
    host,
    sinais: lista,
    risco: classificarRisco(lista, { forcarAlto }),
    marca: marca?.nome ?? null,
  }
}

/** Encontra endereços dentro de um texto (para a análise de mensagens). */
export function extrairUrls(texto) {
  const regex = /\b((?:https?:\/\/|www\.)[^\s<>"']+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|br|xyz|top|click|online|site|shop|live|info|me|ly|co|io|app|link)(?:\.br)?(?:\/[^\s<>"']*)?)/gi
  return [...new Set((String(texto ?? '').match(regex) ?? []).map((u) => u.replace(/[.,;:!?)]+$/, '')))]
}
