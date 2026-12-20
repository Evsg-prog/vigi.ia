// Números do painel, calculados a partir dos registros que o perfil pode ver.
import { podeAcessar } from '../data/permissions.js'
import { calcularRelacoes } from '../utils/relations.js'
import { listarAnalisesDemo, papelAtivo, listarIndicadoresDemo, listarOcorrenciasDemo, listarRelatoriosDemo } from './demoStore.js'

const ehAltoOuCritico = (risco) => risco === 'alto' || risco === 'critico'

export async function carregarPainel() {
  const analises = listarAnalisesDemo()
  const ocorrencias = listarOcorrenciasDemo().sort((a, b) => b.created_at.localeCompare(a.created_at))
  const { arestas } = calcularRelacoes(ocorrencias, listarIndicadoresDemo())
  const altoRiscoAnalises = analises.filter((a) => ehAltoOuCritico(a.risk)).length
  const altoRiscoOcorrencias = ocorrencias.filter((o) => ehAltoOuCritico(o.risk)).length

  return {
    analises: analises.length,
    ocorrencias: ocorrencias.length,
    relatorios: listarRelatoriosDemo({}).length,
    altoRisco: altoRiscoAnalises + altoRiscoOcorrencias,
    altoRiscoAnalises,
    altoRiscoOcorrencias,
    // O cidadão não tem acesso às relações entre registros: o número não é exibido.
    relacoes: podeAcessar(papelAtivo(), 'relacoes') ? arestas.length : null,
    ultimaAnalise: analises[0] ?? null,
    ultimaOcorrencia: ocorrencias[0] ?? null,
  }
}

/** Dados do relatório "Resumo de atividades": totais por categoria e por risco. */
export async function carregarResumoAtividades() {
  const painel = await carregarPainel()
  const contarPor = (lista, campo) => lista.reduce((acc, item) => ({ ...acc, [item[campo]]: (acc[item[campo]] ?? 0) + 1 }), {})
  return { ...painel, porCategoria: contarPor(listarOcorrenciasDemo(), 'category'), porRisco: contarPor(listarAnalisesDemo(), 'risk') }
}
