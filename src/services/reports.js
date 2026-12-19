// Relatórios: índice no banco; o PDF é montado no navegador.
import { supabase, verificar } from '../lib/supabase.js'

export async function listarRelatorios({ dias, tipo }) {
  let consulta = supabase
    .from('reports')
    .select('id, code, title, kind, created_at, incident_id, analysis_id')
    .order('created_at', { ascending: false })

  if (dias) {
    const inicio = new Date(Date.now() - dias * 24 * 60 * 60 * 1000).toISOString()
    consulta = consulta.gte('created_at', inicio)
  }
  if (tipo) consulta = consulta.eq('kind', tipo)

  return verificar(await consulta, 'Não foi possível carregar os relatórios.')
}

export async function buscarCodigoOcorrencia(incidentId) {
  const resultado = await supabase.from('incidents').select('code').eq('id', incidentId).single()
  return verificar(resultado).code
}
