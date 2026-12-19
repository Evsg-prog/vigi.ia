// Números do painel, calculados a partir dos registros que o perfil pode ver.
import { supabase, verificar } from '../lib/supabase.js'
import { calcularRelacoes } from '../utils/relations.js'

async function contar(tabela, filtro) {
  let consulta = supabase.from(tabela).select('id', { count: 'exact', head: true })
  if (filtro) consulta = filtro(consulta)
  const { count, error } = await consulta
  if (error) throw new Error('Não foi possível carregar o resumo.')
  return count ?? 0
}

export async function carregarPainel() {
  const [analises, ocorrencias, altoRiscoAnalises, altoRiscoOcorrencias, ocorrenciasLista, indicadores, ultimaAnalise] =
    await Promise.all([
      contar('analyses'),
      contar('incidents'),
      contar('analyses', (q) => q.eq('risk', 'alto')),
      contar('incidents', (q) => q.eq('risk', 'alto')),
      supabase.from('incidents').select('id, code, title, category, risk, status, created_at').order('created_at', { ascending: false }).then((r) => verificar(r)),
      supabase.from('incident_indicators').select('incident_id, kind, value, label').then((r) => verificar(r)),
      supabase.from('analyses').select('code, kind, risk, created_at').order('created_at', { ascending: false }).limit(1).then((r) => verificar(r)),
    ])

  const { arestas } = calcularRelacoes(ocorrenciasLista, indicadores)

  return {
    analises,
    ocorrencias,
    altoRisco: altoRiscoAnalises + altoRiscoOcorrencias,
    altoRiscoAnalises,
    altoRiscoOcorrencias,
    relacoes: arestas.length,
    ultimaAnalise: ultimaAnalise[0] ?? null,
    ultimaOcorrencia: ocorrenciasLista[0] ?? null,
  }
}

/** Dados do relatório "Resumo de atividades": totais por categoria e por risco. */
export async function carregarResumoAtividades() {
  const [painel, ocorrencias, analises] = await Promise.all([
    carregarPainel(),
    supabase.from('incidents').select('category').then((r) => verificar(r)),
    supabase.from('analyses').select('risk').then((r) => verificar(r)),
  ])
  const contarPor = (lista, campo) => lista.reduce((acc, item) => ({ ...acc, [item[campo]]: (acc[item[campo]] ?? 0) + 1 }), {})
  return { ...painel, porCategoria: contarPor(ocorrencias, 'category'), porRisco: contarPor(analises, 'risk') }
}
