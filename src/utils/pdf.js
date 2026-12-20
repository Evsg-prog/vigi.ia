// Geração de PDF no navegador (jsPDF). Relatórios são informativos:
// não são laudo pericial nem documento oficial.
import { jsPDF } from 'jspdf'
import { CATEGORIAS, SITUACOES } from '../data/catalog.js'
import { NIVEIS_RISCO, SINAIS, calcularPontuacao } from '../data/signals.js'
import { formatarData, formatarDataHora, formatarTamanho } from './format.js'
import { recomendacoesPara } from './recommendations.js'

const MARGEM = 18
const LARGURA = 210 - MARGEM * 2

function novoDocumento(titulo, codigo) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  doc.setFillColor(18, 147, 107)
  doc.rect(0, 0, 210, 26, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('VIGIA', MARGEM, 16)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Vigilância, Inteligência e Proteção', MARGEM + 24, 16)
  doc.text(codigo, 210 - MARGEM, 16, { align: 'right' })

  doc.setFillColor(253, 232, 235)
  doc.rect(MARGEM, 32, LARGURA, 14, 'F')
  doc.setTextColor(142, 20, 40)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text('DOCUMENTO INFORMATIVO DE DEMONSTRAÇÃO. NÃO É LAUDO PERICIAL NEM DOCUMENTO OFICIAL.', MARGEM + 3, 38)
  doc.setFont('helvetica', 'normal')
  doc.text('Dados fictícios. Avaliações de risco são indicativas e não comprovam crime ou autoria.', MARGEM + 3, 43)

  doc.setTextColor(15, 39, 66)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text(titulo, MARGEM, 58)
  return { doc, y: 66 }
}

function escritor(estado) {
  const { doc } = estado
  const garantirEspaco = (altura) => {
    if (estado.y + altura > 280) {
      doc.addPage()
      estado.y = 20
    }
  }
  return {
    secao(titulo) {
      garantirEspaco(14)
      estado.y += 4
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(12)
      doc.setTextColor(11, 107, 79)
      doc.text(titulo, MARGEM, estado.y)
      estado.y += 7
    },
    campo(rotulo, valor) {
      garantirEspaco(7)
      doc.setFontSize(10)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(91, 107, 122)
      doc.text(`${rotulo}:`, MARGEM, estado.y)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(15, 39, 66)
      const linhas = doc.splitTextToSize(String(valor ?? '—'), LARGURA - 42)
      doc.text(linhas, MARGEM + 42, estado.y)
      estado.y += Math.max(6, linhas.length * 5)
    },
    paragrafo(texto, { mono = false } = {}) {
      doc.setFont(mono ? 'courier' : 'helvetica', 'normal')
      doc.setFontSize(mono ? 8.5 : 10)
      doc.setTextColor(15, 39, 66)
      const linhas = doc.splitTextToSize(String(texto), LARGURA)
      garantirEspaco(linhas.length * 5)
      doc.text(linhas, MARGEM, estado.y)
      estado.y += linhas.length * 5 + 1
    },
  }
}

function rodape(doc) {
  const total = doc.getNumberOfPages()
  for (let i = 1; i <= total; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(135, 150, 163)
    doc.text(`Gerado em ${formatarDataHora(new Date())} • Projeto conceitual do Hackathon Natal Papo de Dev • Página ${i} de ${total}`, MARGEM, 290)
  }
}

export function montarPdfRegistro(ocorrencia, codigoRelatorio = ocorrencia.code) {
  const estado = novoDocumento(`Resumo do registro ${ocorrencia.code}`, codigoRelatorio)
  const w = escritor(estado)

  w.secao('Identificação')
  w.campo('Registro', ocorrencia.code)
  w.campo('Título', ocorrencia.title)
  w.campo('Categoria', CATEGORIAS[ocorrencia.category])
  w.campo('Situação', SITUACOES[ocorrencia.status]?.rotulo)
  w.campo('Risco indicativo', NIVEIS_RISCO[ocorrencia.risk]?.rotulo)
  w.campo('Data do fato', formatarData(ocorrencia.occurred_on))
  w.campo('Data do registro', formatarDataHora(ocorrencia.created_at))

  w.secao('Descrição')
  w.paragrafo(ocorrencia.summary || 'Sem descrição.')

  if (ocorrencia.incident_indicators?.length) {
    w.secao('Indicadores encontrados')
    ocorrencia.incident_indicators.forEach((i) => w.paragrafo(`• ${i.label}`))
  }

  w.secao('Arquivos relacionados')
  const arquivos = ocorrencia.evidence_metadata ?? []
  if (arquivos.length === 0) w.paragrafo('Nenhum arquivo.')
  arquivos.forEach((a) => {
    w.paragrafo(`• ${a.file_name} (${a.file_type}, ${formatarTamanho(a.size_bytes)}) — processado em ${formatarDataHora(a.processed_at)}`)
    w.paragrafo(`  SHA-256: ${a.sha256 ?? 'não se aplica (registrado manualmente)'}`, { mono: true })
  })

  if (ocorrencia.incident_events?.length) {
    w.secao('Histórico')
    ocorrencia.incident_events.forEach((e) =>
      w.paragrafo(`• ${formatarDataHora(e.created_at)} — ${SITUACOES[e.status]?.rotulo}: ${e.note}`),
    )
  }

  w.secao('Observações')
  w.paragrafo(
    'O código SHA-256 permite conferir se um arquivo foi alterado depois de registrado. Ele não comprova autenticidade, autoria, origem ou veracidade do conteúdo.',
  )
  rodape(estado.doc)
  return estado.doc
}

export function montarPdfAnalise(analise, codigoRelatorio = analise.code) {
  const estado = novoDocumento(`Resultado da análise ${analise.code}`, codigoRelatorio)
  const w = escritor(estado)
  w.secao('Identificação')
  w.campo('Análise', analise.code)
  w.campo('Tipo', { link: 'Link', mensagem: 'Mensagem', arquivo: 'Arquivo' }[analise.kind])
  w.campo('Risco indicativo', NIVEIS_RISCO[analise.risk]?.rotulo)
  w.campo('Pontuação de suspeita', `${analise.score ?? calcularPontuacao(analise.signals)}/100`)
  w.campo('Data e hora', formatarDataHora(analise.created_at))

  w.secao('Sinais encontrados')
  if (analise.signals.length === 0) w.paragrafo('Nenhum sinal de alerta encontrado pelas regras.')
  analise.signals.forEach((c) => w.paragrafo(`• ${SINAIS[c]?.titulo}: ${SINAIS[c]?.explicacao}`))

  w.secao('Recomendações')
  recomendacoesPara(analise.signals, analise.kind, { risco: analise.risk, conteudoAnalisado: analise.signals.some((c) => SINAIS[c]?.grupo === 'conteudo') }).forEach((r, i) =>
    w.paragrafo(`${i + 1}. ${r.titulo}: ${r.explicacao}`),
  )

  w.secao('Observações')
  w.paragrafo('O conteúdo analisado (link ou mensagem) não foi guardado. Este resumo contém apenas o resultado.')
  rodape(estado.doc)
  return estado.doc
}

export function montarPdfAtividades(resumo, codigoRelatorio) {
  const estado = novoDocumento('Resumo de atividades', codigoRelatorio)
  const w = escritor(estado)
  w.secao('Totais visíveis para o perfil')
  w.campo('Análises', resumo.analises)
  w.campo('Ocorrências', resumo.ocorrencias)
  w.campo('Alto risco', resumo.altoRisco)
  if (resumo.relacoes != null) w.campo('Possíveis relações', resumo.relacoes)

  w.secao('Ocorrências por categoria')
  Object.entries(resumo.porCategoria).forEach(([cat, n]) => w.campo(CATEGORIAS[cat], n))

  w.secao('Análises por nível de risco')
  Object.entries(resumo.porRisco).forEach(([risco, n]) => w.campo(NIVEIS_RISCO[risco].rotulo, n))

  w.secao('Observações')
  w.paragrafo('Números calculados a partir de registros fictícios de demonstração. Não representam estatísticas reais.')
  rodape(estado.doc)
  return estado.doc
}

// Montam e baixam o arquivo (o navegador salva; nada é enviado a servidor).
export const pdfRegistro = (ocorrencia, codigo = ocorrencia.code) => montarPdfRegistro(ocorrencia, codigo).save(`${codigo}.pdf`)
export const pdfAnalise = (analise, codigo = analise.code) => montarPdfAnalise(analise, codigo).save(`${codigo}.pdf`)
export const pdfAtividades = (resumo, codigo) => montarPdfAtividades(resumo, codigo).save(`${codigo}.pdf`)
