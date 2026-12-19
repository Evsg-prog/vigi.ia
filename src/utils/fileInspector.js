// Leitura LOCAL de arquivos: calcula o SHA-256 com a Web Crypto API e confere
// se o conteúdo bate com a extensão. O arquivo nunca é enviado a lugar nenhum.

import { classificarRisco } from '../data/signals.js'

export const LIMITE_HASH_BYTES = 100 * 1024 * 1024 // 100 MB: acima disso o navegador pode travar
const LIMITE_GRANDE = 25 * 1024 * 1024

// Assinaturas ("números mágicos") dos formatos mais comuns.
const ASSINATURAS = [
  { tipo: 'png', bytes: [0x89, 0x50, 0x4e, 0x47] },
  { tipo: 'jpg', bytes: [0xff, 0xd8, 0xff] },
  { tipo: 'gif', bytes: [0x47, 0x49, 0x46, 0x38] },
  { tipo: 'pdf', bytes: [0x25, 0x50, 0x44, 0x46] },
  { tipo: 'zip', bytes: [0x50, 0x4b, 0x03, 0x04] }, // também docx, xlsx, apk
  { tipo: 'exe', bytes: [0x4d, 0x5a] },
  { tipo: 'elf', bytes: [0x7f, 0x45, 0x4c, 0x46] },
  { tipo: 'webp', bytes: [0x52, 0x49, 0x46, 0x46] },
]

const EXTENSOES = {
  png: ['png'],
  jpg: ['jpg', 'jpeg'],
  gif: ['gif'],
  pdf: ['pdf'],
  zip: ['zip', 'docx', 'xlsx', 'pptx', 'odt', 'apk'],
  exe: ['exe', 'dll', 'scr'],
  elf: [],
  webp: ['webp'],
}

const EXECUTAVEIS = ['exe', 'msi', 'bat', 'cmd', 'scr', 'apk', 'js', 'vbs', 'ps1', 'jar', 'com', 'dll']

export function extensaoDe(nome) {
  const partes = String(nome ?? '').toLowerCase().split('.')
  return partes.length > 1 ? partes.pop() : ''
}

export function categoriaArquivo(nome, mime = '') {
  const ext = extensaoDe(nome)
  if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'heic'].includes(ext)) return 'imagem'
  if (['txt', 'md', 'csv'].includes(ext) || mime.startsWith('text/')) return 'texto'
  if (['pdf', 'doc', 'docx', 'odt', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext)) return 'documento'
  return 'outro'
}

function detectarTipo(cabecalho) {
  return ASSINATURAS.find(({ bytes }) => bytes.every((b, i) => cabecalho[i] === b))?.tipo ?? null
}

export async function sha256Hex(buffer) {
  const digest = await crypto.subtle.digest('SHA-256', buffer)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Processa um arquivo escolhido pela pessoa.
 * @param {File} arquivo
 */
export async function inspecionarArquivo(arquivo) {
  const sinais = []
  const ext = extensaoDe(arquivo.name)

  if (arquivo.size === 0) sinais.push('arquivo_vazio')
  if (arquivo.size > LIMITE_GRANDE) sinais.push('arquivo_grande')
  if (EXECUTAVEIS.includes(ext)) sinais.push('executavel')

  let hash = null
  let tipoReal = null

  if (arquivo.size > 0 && arquivo.size <= LIMITE_HASH_BYTES) {
    // O conteúdo existe só nesta variável local e é descartado ao final da função.
    let conteudo = await arquivo.arrayBuffer()
    tipoReal = detectarTipo(new Uint8Array(conteudo.slice(0, 16)))
    hash = await sha256Hex(conteudo)
    conteudo = null
  }

  if (tipoReal === 'exe' || tipoReal === 'elf') {
    if (!sinais.includes('executavel')) sinais.push('executavel')
  } else if (tipoReal && ext && !EXTENSOES[tipoReal]?.includes(ext)) {
    sinais.push('tipo_divergente')
  }

  return {
    nome: arquivo.name,
    tamanho: arquivo.size,
    categoria: categoriaArquivo(arquivo.name, arquivo.type),
    tipoReal,
    hash,
    hashPulado: arquivo.size > LIMITE_HASH_BYTES,
    sinais,
    // Executável (mesmo disfarçado) é sempre risco alto.
    risco: classificarRisco(sinais, { forcarAlto: sinais.includes('executavel') }),
  }
}
