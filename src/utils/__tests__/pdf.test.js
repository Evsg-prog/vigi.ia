import { describe, expect, it } from 'vitest'
import { montarPdfAnalise, montarPdfAtividades, montarPdfRegistro } from '../pdf.js'

const ocorrencia = {
  code: 'OC-0024',
  title: 'Possível fraude financeira',
  category: 'fraude_financeira',
  status: 'em_analise',
  risk: 'alto',
  occurred_on: '2026-12-17',
  created_at: '2026-12-17T13:20:00Z',
  summary: 'EXEMPLO FICTÍCIO.',
  incident_indicators: [{ id: 1, label: 'Endereço central-valida-pix.example' }],
  evidence_metadata: [
    { id: 1, file_name: 'captura.png', file_type: 'imagem', size_bytes: 1000, sha256: 'a'.repeat(64), processed_at: '2026-12-17T13:30:00Z' },
  ],
  incident_events: [{ id: 1, status: 'registrada', note: 'Criado.', created_at: '2026-12-17T13:20:00Z' }],
}

describe('PDF', () => {
  it('relatório de registro traz aviso, hash e nome do arquivo', () => {
    const texto = montarPdfRegistro(ocorrencia, 'REL-0042').output()
    expect(texto).toContain('LAUDO PERICIAL')
    expect(texto).toContain('a'.repeat(64))
    expect(texto).toContain('captura.png')
  })
  it('relatório de análise lista os sinais', () => {
    const doc = montarPdfAnalise({ code: 'ANL-0128', kind: 'link', risk: 'alto', signals: ['imitacao_marca'], created_at: '2026-12-18T11:00:00Z' }, 'REL-0041')
    expect(doc.output()).toContain('Domínio usa o nome de uma marca conhecida')
  })
  it('relatório de atividades traz os totais', () => {
    const doc = montarPdfAtividades(
      { analises: 128, ocorrencias: 10, altoRisco: 9, relacoes: 17, porCategoria: { pix: 1 }, porRisco: { alto: 3 } },
      'REL-0040',
    )
    expect(doc.output()).toContain('128')
    expect(doc.getNumberOfPages()).toBe(1)
  })
})
