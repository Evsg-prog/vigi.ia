// Análise do CONTEÚDO de uma página, feita só sobre o código que a própria pessoa colou
// (por exemplo, o código-fonte salvo ou o HTML de um e-mail).
//
// Segurança:
// - O VIGIA NÃO acessa o site: não há requisição para o endereço analisado.
// - O código colado é lido como TEXTO. Nada é inserido na página, nenhum script é executado,
//   nenhuma imagem ou arquivo é carregado.
// - Dados pessoais são mascarados antes da leitura, e o texto não é guardado.

import { MARCAS, analisarUrl, dominioRegistrado, ehIp, lerEndereco, pertenceAoDominio } from './urlAnalyzer.js'
import { mascararDadosPessoais } from './mask.js'
import { normalizar } from './text.js'

const LIMITE_CARACTERES = 500_000

const CAMPO_SENHA = /<input\b[^>]*\btype\s*=\s*["']?password\b/i

// Campos sensíveis pelo nome, id, placeholder, autocomplete ou rótulo.
const CAMPO_SENSIVEL =
  /<(input|select|textarea)\b[^>]*\b(name|id|placeholder|autocomplete|aria-label)\s*=\s*["'][^"']*\b(cpf|cvv|cvc|cc-number|cc-csc|cc-exp|card[-_ ]?number|numero[-_ ]?(do[-_ ]?)?cartao|cartao|validade|agencia|conta[-_ ]?corrente|numero[-_ ]?(da[-_ ]?)?conta|senha[-_ ]?(do[-_ ]?)?cartao|data[-_ ]?(de[-_ ]?)?nascimento|nome[-_ ]?(da[-_ ]?)?mae|rg)\b/i
const ROTULO_SENSIVEL = /<label\b[^>]*>[^<]*(cpf|numero do cartao|codigo de seguranca|cvv|agencia|senha do cartao|data de nascimento)[^<]*<\/label>/i

const SCRIPTS_SUSPEITOS = [
  { padrao: /document\.cookie/i, motivo: 'lê os cookies do navegador' },
  { padrao: /addEventListener\(\s*["']key(down|up|press)["']/i, motivo: 'captura as teclas digitadas' },
  { padrao: /\bonkey(down|up|press)\s*=/i, motivo: 'captura as teclas digitadas' },
  { padrao: /\beval\s*\(\s*(atob|unescape|decodeURIComponent|String\.fromCharCode)/i, motivo: 'executa código escondido (ofuscado)' },
  { padrao: /new\s+Function\s*\(\s*(atob|unescape)/i, motivo: 'executa código escondido (ofuscado)' },
  { padrao: /atob\(\s*["'][A-Za-z0-9+/=]{200,}["']\s*\)/, motivo: 'carrega um bloco grande de código codificado' },
  { padrao: /(\\x[0-9a-f]{2}){30,}/i, motivo: 'tem código ofuscado' },
  { padrao: /navigator\.sendBeacon\s*\(/i, motivo: 'envia dados em segundo plano' },
  { padrao: /(fetch|XMLHttpRequest|sendBeacon|\.send)\b[^;]{0,300}(senha|password|passwd|cpf|cartao|card|cvv|token)/i, motivo: 'envia senha ou dados de cartão por script' },
  { padrao: /localStorage\.getItem\(\s*["'](token|senha|password|session)/i, motivo: 'lê tokens salvos no navegador' },
  { padrao: /coinhive|cryptonight|coin-?hive|crypto-?loot/i, motivo: 'tem minerador de criptomoeda' },
]

const ANUNCIOS = /doubleclick\.net|googlesyndication|adsbygoogle|popads|propellerads|adsterra|popunder|exoclick|onclickads|adcash|\bwindow\.open\s*\(/gi

const EXTENSOES_PERIGOSAS = /\.(apk|exe|msi|scr|bat|cmd|com|jar|vbs|ps1|dmg|pkg|hta)(\?|#|$)/i

function hostDe(endereco, hostBase) {
  const texto = String(endereco ?? '').trim()
  if (!texto || /^(#|javascript:|mailto:|tel:|data:)/i.test(texto)) return null
  if (/^(https?:)?\/\//i.test(texto)) {
    return lerEndereco(texto.startsWith('//') ? `https:${texto}` : texto)?.hostname.toLowerCase() ?? null
  }
  return hostBase // endereço relativo: mesmo site
}

function mesmoSite(hostA, hostB) {
  if (!hostA || !hostB) return true
  if (ehIp(hostA) || ehIp(hostB)) return hostA === hostB
  return dominioRegistrado(hostA) === dominioRegistrado(hostB)
}

function todos(regex, texto) {
  return [...texto.matchAll(regex)]
}

/** Marcas citadas no texto visível ou no título da página. */
function marcasCitadas(textoNormalizado) {
  return MARCAS.filter((m) => m.termos.some((t) => new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(textoNormalizado)))
}

/**
 * Analisa o código de uma página.
 * @param {string} codigo HTML ou texto colado pela pessoa
 * @param {{ host?: string|null }} opcoes host do link analisado, para comparar domínios
 */
export function analisarConteudoPagina(codigo, { host = null } = {}) {
  const original = String(codigo ?? '')
  const cortado = original.length > LIMITE_CARACTERES
  const { texto: mascarado, total: dadosOcultados } = mascararDadosPessoais(original.slice(0, LIMITE_CARACTERES))
  const html = mascarado
  const sinais = new Set()
  const detalhes = { scripts: [], formulariosExternos: [], redirecionamentos: [], linksSuspeitos: 0, linksAnalisados: 0, marcas: [] }

  // Campos de senha e dados sensíveis.
  const pedeSenha = CAMPO_SENHA.test(html)
  if (pedeSenha) sinais.add('formulario_senha')
  if (CAMPO_SENSIVEL.test(normalizar(html)) || ROTULO_SENSIVEL.test(normalizar(html))) sinais.add('coleta_dados_sensiveis')

  // Formulários que enviam para outro domínio.
  for (const [, acao] of todos(/<form\b[^>]*\baction\s*=\s*["']?([^"'\s>]+)/gi, html)) {
    const destino = hostDe(acao, host)
    if (destino && !mesmoSite(destino, host)) detalhes.formulariosExternos.push(destino)
  }
  if (detalhes.formulariosExternos.length > 0) sinais.add('formulario_externo')

  // Login falso: pede senha e cita uma marca cujo domínio oficial não é o do link.
  const textoVisivel = normalizar(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '))
  const citadas = marcasCitadas(textoVisivel)
  detalhes.marcas = citadas.map((m) => m.nome)
  if ((pedeSenha || sinais.has('coleta_dados_sensiveis')) && host) {
    const imitadas = citadas.filter((m) => !m.dominios.some((d) => pertenceAoDominio(host, d)))
    if (imitadas.length > 0) sinais.add('login_falso')
  }

  // Scripts associados a roubo de informação (lidos como texto, nunca executados).
  for (const { padrao, motivo } of SCRIPTS_SUSPEITOS) {
    if (padrao.test(html) && !detalhes.scripts.includes(motivo)) detalhes.scripts.push(motivo)
  }
  if (detalhes.scripts.length > 0) sinais.add('script_suspeito')

  // Redirecionamentos automáticos para outro domínio.
  const alvos = [
    ...todos(/<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*content\s*=\s*["'][^"']*url\s*=\s*([^"'\s>]+)/gi, html).map((m) => m[1]),
    ...todos(/\b(?:window\.|document\.|top\.)?location(?:\.href)?\s*=\s*["']([^"']+)["']/gi, html).map((m) => m[1]),
    ...todos(/\blocation\.(?:replace|assign)\(\s*["']([^"']+)["']/gi, html).map((m) => m[1]),
  ]
  for (const alvo of alvos) {
    const destino = hostDe(alvo, host)
    if (destino && !mesmoSite(destino, host)) detalhes.redirecionamentos.push(destino)
  }
  if (detalhes.redirecionamentos.length > 0) sinais.add('redirecionamento_pagina')
  if (new Set(detalhes.redirecionamentos).size >= 2) sinais.add('redirecionamento_cadeia')

  // Iframe escondido.
  if (/<iframe\b[^>]*(\b(width|height)\s*=\s*["']?0\b|display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0\b)/i.test(html)) {
    sinais.add('iframe_oculto')
  }

  // Programas para baixar.
  const recursos = todos(/\b(?:href|src)\s*=\s*["']?([^"'\s>]+)/gi, html).map((m) => m[1])
  if (recursos.some((r) => EXTENSOES_PERIGOSAS.test(r)) || alvos.some((a) => EXTENSOES_PERIGOSAS.test(a))) sinais.add('download_automatico')

  // Anúncios e janelas em excesso.
  if (todos(ANUNCIOS, html).length >= 5) sinais.add('anuncios_excessivos')

  // Links da página que também têm sinais de alerta (só a estrutura, sem abrir).
  const links = [...new Set(todos(/<a\b[^>]*\bhref\s*=\s*["']?(https?:\/\/[^"'\s>]+)/gi, html).map((m) => m[1]))].slice(0, 200)
  detalhes.linksAnalisados = links.length
  const avaliados = links.map((l) => analisarUrl(l)).filter((r) => r.valido)
  detalhes.linksSuspeitos = avaliados.filter((r) => r.risco === 'alto' || r.risco === 'critico').length
  const medios = avaliados.filter((r) => r.risco === 'medio').length
  if (detalhes.linksSuspeitos > 0 || medios >= 3) sinais.add('links_suspeitos_pagina')

  return { sinais: [...sinais], detalhes, dadosOcultados, cortado }
}
