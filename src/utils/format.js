// Formatação de datas, tamanhos e textos para a tela.

const FUSO = 'America/Sao_Paulo'

export function formatarData(valor) {
  if (!valor) return '—'
  const data = typeof valor === 'string' && valor.length === 10 ? new Date(`${valor}T12:00:00-03:00`) : new Date(valor)
  return data.toLocaleDateString('pt-BR', { timeZone: FUSO })
}

export function formatarDataHora(valor) {
  if (!valor) return '—'
  return new Date(valor).toLocaleString('pt-BR', { timeZone: FUSO, dateStyle: 'short', timeStyle: 'short' })
}

export function tempoRelativo(valor) {
  const minutos = Math.round((Date.now() - new Date(valor).getTime()) / 60000)
  if (minutos < 2) return 'Há poucos minutos'
  if (minutos < 60) return `Há ${minutos} minutos`
  const horas = Math.round(minutos / 60)
  if (horas < 24) return `Há ${horas} ${horas === 1 ? 'hora' : 'horas'}`
  const dias = Math.round(horas / 24)
  if (dias < 31) return `Há ${dias} ${dias === 1 ? 'dia' : 'dias'}`
  return formatarData(valor)
}

export function formatarTamanho(bytes) {
  if (bytes == null) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
}

/** "OC-0024" -> "OC-24" (rótulo curto usado no grafo). */
export function codigoCurto(codigo) {
  return codigo.replace(/-0+(\d)/, '-$1')
}

export function doisDigitos(n) {
  return String(n).padStart(2, '0')
}
