// Análise LOCAL da ESTRUTURA de um endereço. Nunca abre, baixa, segue ou envia o link:
// só lê o texto digitado e aplica regras. O tamanho do link NÃO conta como sinal.
//
// O que esta análise NÃO consegue saber sozinha (e por isso não afirma):
// - para onde um encurtador leva, a idade do domínio e se ele está em listas de bloqueio;
// - o conteúdo da página (formulários, scripts). Isso só é avaliado se a pessoa colar
//   o código da página (ver pageContentAnalyzer.js).

import { avaliarRisco } from '../data/signals.js'

// Marcas muito imitadas e seus domínios oficiais.
// "termos" são as formas como a marca aparece escrita numa página (para o login falso).
// "inteira": a marca só conta como imitação quando aparece como palavra separada no domínio
// (evita falso alerta, como "caixa" em "caixadesom.com.br").
export const MARCAS = [
  { nome: 'itau', dominios: ['itau.com.br'], termos: ['itau'] },
  { nome: 'bradesco', dominios: ['bradesco.com.br'], termos: ['bradesco'] },
  { nome: 'caixa', dominios: ['caixa.gov.br'], termos: ['caixa economica', 'caixa tem'], inteira: true },
  { nome: 'nubank', dominios: ['nubank.com.br'], termos: ['nubank'] },
  { nome: 'santander', dominios: ['santander.com.br'], termos: ['santander'] },
  { nome: 'bancodobrasil', dominios: ['bb.com.br'], termos: ['banco do brasil'] },
  { nome: 'bancointer', dominios: ['bancointer.com.br', 'inter.co'], termos: ['banco inter'] },
  { nome: 'mercadopago', dominios: ['mercadopago.com.br', 'mercadopago.com'], termos: ['mercado pago'] },
  { nome: 'mercadolivre', dominios: ['mercadolivre.com.br'], termos: ['mercado livre'] },
  { nome: 'picpay', dominios: ['picpay.com'], termos: ['picpay'] },
  { nome: 'c6bank', dominios: ['c6bank.com.br'], termos: ['c6 bank'] },
  { nome: 'correios', dominios: ['correios.com.br'], termos: ['correios'] },
  { nome: 'receitafederal', dominios: ['gov.br'], termos: ['receita federal'] },
  { nome: 'detran', dominios: ['gov.br'], termos: ['detran'] },
  { nome: 'govbr', dominios: ['gov.br'], termos: ['gov.br'] },
  { nome: 'serasa', dominios: ['serasa.com.br'], termos: ['serasa'] },
  { nome: 'whatsapp', dominios: ['whatsapp.com', 'whatsapp.net', 'wa.me'], termos: ['whatsapp'] },
  { nome: 'instagram', dominios: ['instagram.com'], termos: ['instagram'] },
  { nome: 'facebook', dominios: ['facebook.com'], termos: ['facebook'] },
  { nome: 'netflix', dominios: ['netflix.com'], termos: ['netflix'] },
  { nome: 'ifood', dominios: ['ifood.com.br'], termos: ['ifood'] },
  { nome: 'shopee', dominios: ['shopee.com.br'], termos: ['shopee'] },
  { nome: 'magalu', dominios: ['magazineluiza.com.br', 'magalu.com'], termos: ['magazine luiza', 'magalu'] },
  { nome: 'americanas', dominios: ['americanas.com.br'], termos: ['americanas'] },
  { nome: 'google', dominios: ['google.com', 'google.com.br'], termos: ['google'] },
  { nome: 'microsoft', dominios: ['microsoft.com', 'live.com', 'office.com'], termos: ['microsoft', 'outlook'] },
  { nome: 'apple', dominios: ['apple.com', 'icloud.com'], termos: ['apple id', 'icloud'], inteira: true },
]

const ENCURTADORES = new Set([
  'bit.ly', 'tinyurl.com', 'cutt.ly', 'encurtador.com.br', 'is.gd', 't.co', 'rb.gy', 'ow.ly',
  'shorturl.at', 'tiny.cc', 's.id', 'abre.ai', 'goo.gl', 'buff.ly', 'rebrand.ly', 't.ly', 'v.gd',
  'bitly.com', 'short.io', 'tiny.one', 'l1nq.com', 'encr.pw', 'u.to', 'qrco.de',
])

const TLDS_SUSPEITOS = new Set([
  'xyz', 'top', 'click', 'online', 'site', 'shop', 'live', 'buzz', 'icu', 'monster', 'rest',
  'zip', 'mov', 'cfd', 'sbs', 'cyou', 'quest', 'lol', 'support', 'help', 'win', 'bid', 'loan',
  'tk', 'ml', 'ga', 'cf', 'gq',
])

const PALAVRAS_ISCA = [
  'login', 'signin', 'verificar', 'verifica', 'validar', 'valida', 'atualizar', 'atualiza',
  'confirmar', 'desbloque', 'bloqueio', 'seguranca', 'premio', 'resgate', 'brinde', 'token',
  'senha', 'recadastr', 'regulariz', 'pendencia', 'taxa', 'cupom', 'suspens',
]

// Parâmetros que costumam carregar o endereço de destino de um redirecionamento.
const PARAMETROS_DESTINO = /^(url|u|q|r|to|dest|destination|redirect|redirect_uri|redirect_url|redir|next|goto|go|target|link|out|continue|return|returnurl|return_url|forward)$/i

// Sufixos de dois níveis comuns (para achar o "domínio registrado").
const SUFIXOS_DUPLOS = ['com.br', 'gov.br', 'org.br', 'net.br', 'edu.br', 'leg.br', 'jus.br', 'mp.br', 'co.uk', 'com.ar', 'com.pt']

const INVISIVEIS = /[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/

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

/** Distância de edição (Levenshtein), para textos curtos. */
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

export function pertenceAoDominio(host, dominio) {
  return host === dominio || host.endsWith(`.${dominio}`)
}

export function dominioRegistrado(host) {
  const partes = host.split('.')
  const sufixo = SUFIXOS_DUPLOS.find((s) => host.endsWith(`.${s}`))
  const tamanho = sufixo ? sufixo.split('.').length + 1 : 2
  return partes.slice(-tamanho).join('.')
}

export function ehIp(host) {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true
  if (host.startsWith('[') && host.endsWith(']')) return true // IPv6
  return false
}

export function ehDominioOficial(host) {
  return MARCAS.some((m) => m.dominios.some((d) => pertenceAoDominio(host, d)))
}

/**
 * Procura imitação de marca no host.
 * @returns {{ marca: object, tipo: 'imitacao_marca'|'grafia_semelhante' } | null}
 */
function marcaImitada(host) {
  if (ehDominioOficial(host)) return null
  const pedacos = host.split(/[.-]/).filter(Boolean)
  const corrido = pedacos.join('')
  const corridoLeet = normalizarLeet(corrido)
  const pedacosLeet = pedacos.map(normalizarLeet)

  for (const marca of MARCAS) {
    // Nome exato da marca no domínio de outra pessoa (ex.: itau-seguranca.com).
    const exato = marca.inteira ? pedacos.includes(marca.nome) : corrido.includes(marca.nome)
    if (exato) return { marca, tipo: 'imitacao_marca' }
  }
  for (const marca of MARCAS) {
    // Troca de letras por números (itau → 1tau) ou uma letra errada (nubank → nubamk).
    const trocaLeet = marca.inteira ? pedacosLeet.includes(marca.nome) : corridoLeet.includes(marca.nome)
    const umaLetra = marca.nome.length >= 5 && pedacosLeet.some((p) => p.length >= 4 && p !== marca.nome && distancia(p, marca.nome) <= 1)
    if (trocaLeet || umaLetra) return { marca, tipo: 'grafia_semelhante' }
  }
  return null
}

/** Lê um endereço (com ou sem protocolo) sem abri-lo. Devolve URL ou null. */
export function lerEndereco(texto) {
  const bruto = String(texto ?? '').trim()
  if (!bruto || /\s/.test(bruto)) return null
  const comProtocolo = /^[a-z][a-z0-9+.-]*:\/\//i.test(bruto) ? bruto : `http://${bruto}`
  try {
    const url = new URL(comProtocolo)
    if (!['http:', 'https:'].includes(url.protocol)) return null
    return url
  } catch {
    return null
  }
}

function decodificar(valor) {
  try {
    return decodeURIComponent(valor)
  } catch {
    return valor
  }
}

/** Endereços escondidos dentro de outro (parâmetros de destino ou caminho com "http://"). */
function destinosEmbutidos(url) {
  const encontrados = []
  for (const [nome, valorBruto] of url.searchParams) {
    const valor = decodificar(valorBruto).trim()
    const pareceLink = /^(https?:)?\/\//i.test(valor) || (PARAMETROS_DESTINO.test(nome) && /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(valor))
    if (pareceLink) {
      const interna = lerEndereco(valor.startsWith('//') ? `https:${valor}` : valor)
      if (interna) encontrados.push(interna)
    }
  }
  const caminho = decodificar(url.pathname)
  const noCaminho = caminho.match(/https?:\/\/?[^\s]+/i)
  if (noCaminho) {
    const interna = lerEndereco(noCaminho[0].replace(/^(https?:)\/(?!\/)/i, '$1//'))
    if (interna) encontrados.push(interna)
  }
  return encontrados
}

/** Segue (só no texto) os endereços embutidos, até 5 níveis, sem acessar nenhum deles. */
function cadeiaDeRedirecionamento(url) {
  const cadeia = []
  let atual = url
  for (let i = 0; i < 5; i++) {
    const proximo = destinosEmbutidos(atual)[0]
    if (!proximo) break
    cadeia.push(proximo.hostname.toLowerCase())
    atual = proximo
  }
  return cadeia
}

/**
 * Analisa a estrutura de um endereço digitado.
 * @param {string} entrada
 */
export function analisarUrl(entrada) {
  const bruto = String(entrada ?? '').trim()
  const invalido = { valido: false, host: null, dominio: null, sinais: ['formato_invalido'], risco: 'baixo', pontuacao: 0, marca: null, redirecionaPara: [] }

  // Caracteres invisíveis são removidos para ler o endereço, mas viram sinal.
  const temInvisivel = INVISIVEIS.test(bruto)
  const url = lerEndereco(bruto.replace(new RegExp(INVISIVEIS.source, 'g'), ''))
  if (!url) return invalido

  const host = url.hostname.toLowerCase().replace(/\.$/, '')
  if (!host.includes('.') && !ehIp(host)) return { ...invalido, host }

  const sinais = new Set()
  const dominio = ehIp(host) ? host : dominioRegistrado(host)
  const parteHostBruta = bruto.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split(/[/?#]/)[0]

  // Protocolo: indicador de contexto, só quando a pessoa escreveu "http://" explicitamente.
  if (/^http:\/\//i.test(bruto)) sinais.add('sem_https')

  // URL() converte IP numérico ou hexadecimal (ex.: 3232235777) para o formato com pontos.
  if (ehIp(host)) sinais.add('ip_no_endereco')

  if (ENCURTADORES.has(dominio) || ENCURTADORES.has(host)) sinais.add('encurtador')

  // Letras de outros alfabetos viram "xn--" (punycode) ao ler o endereço.
  if (host.split('.').some((p) => p.startsWith('xn--')) || /[^\x20-\x7e]/.test(parteHostBruta)) sinais.add('caracteres_incomuns')

  const codificadosNoHost = /%[0-9a-f]{2}/i.test(parteHostBruta)
  const codificadosNoResto = (bruto.match(/%[0-9a-f]{2}/gi) ?? []).length
  const separadoresCodificados = /%(2f|3a|40|5c)/i.test(bruto)
  if (temInvisivel || codificadosNoHost || codificadosNoResto >= 6 || separadoresCodificados) sinais.add('caracteres_codificados')

  if (url.username || url.password) sinais.add('credenciais_no_endereco')

  if (!ehIp(host)) {
    const partesAntes = host.split('.').length - dominio.split('.').length
    const semWww = host.startsWith('www.') ? partesAntes - 1 : partesAntes
    if (semWww >= 3) sinais.add('subdominios_excessivos')
    if ((dominio.split('.')[0].match(/-/g) ?? []).length >= 3) sinais.add('hifens_excessivos')

    const tld = host.split('.').pop()
    if (TLDS_SUSPEITOS.has(tld)) sinais.add('dominio_suspeito')
  }

  let imitacao = ehIp(host) ? null : marcaImitada(host)
  // "https://www.bb.com.br@golpe.xyz": a parte antes do "@" finge ser o domínio oficial.
  if (!imitacao && (url.username || url.password)) {
    const disfarce = decodificar(`${url.username}.${url.password}`).toLowerCase()
    const marca = MARCAS.find((m) => m.dominios.some((d) => disfarce.includes(d)) || disfarce.includes(m.nome))
    if (marca && !marca.dominios.some((d) => pertenceAoDominio(host, d))) imitacao = { marca, tipo: 'imitacao_marca' }
  }
  if (imitacao) sinais.add(imitacao.tipo)

  const textoCaminho = normalizarLeet(`${host}${decodificar(url.pathname)}${decodificar(url.search)}`.toLowerCase())
  if (PALAVRAS_ISCA.some((p) => textoCaminho.includes(p))) sinais.add('palavras_isca')

  if (url.port && !['80', '443'].includes(url.port)) sinais.add('porta_incomum')

  // Redirecionamentos lidos no próprio texto do endereço (nenhum é acessado).
  const cadeia = cadeiaDeRedirecionamento(url)
  const externos = cadeia.filter((h) => dominioRegistrado(h) !== dominio)
  if (externos.length > 0) sinais.add('redirecionamento_externo')
  if (cadeia.length >= 2) sinais.add('redirecionamento_cadeia')

  // Domínio oficial sem nenhum sinal grave: marca positiva.
  const oficial = ehDominioOficial(host)
  const temGrave = [...sinais].some((c) => ['ip_no_endereco', 'caracteres_incomuns', 'credenciais_no_endereco', 'redirecionamento_externo'].includes(c))
  if (oficial && !temGrave) sinais.add('dominio_conhecido')

  const lista = [...sinais]
  const { risco, pontuacao } = avaliarRisco(lista)
  return {
    valido: true,
    host,
    dominio,
    sinais: lista,
    risco,
    pontuacao,
    marca: imitacao?.marca.nome ?? null,
    redirecionaPara: [...new Set(externos)],
  }
}

/** Encontra endereços dentro de um texto (para a análise de mensagens). */
export function extrairUrls(texto) {
  const regex = /\b((?:https?:\/\/|www\.)[^\s<>"']+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|br|xyz|top|click|online|site|shop|live|info|me|ly|co|io|app|link)(?:\.br)?(?:\/[^\s<>"']*)?)/gi
  return [...new Set((String(texto ?? '').match(regex) ?? []).map((u) => u.replace(/[.,;:!?)]+$/, '')))]
}
