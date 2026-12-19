// Ocorrências fictícias. A RLS do banco decide o que cada perfil enxerga.
import { supabase, verificar } from '../lib/supabase.js'

const CAMPOS = 'id, code, title, category, status, risk, occurred_on, summary, created_at, updated_at, owner_id'

export async function listarOcorrencias() {
  const resultado = await supabase.from('incidents').select(CAMPOS).order('code', { ascending: false })
  return verificar(resultado, 'Não foi possível carregar os registros.')
}

export async function buscarOcorrencia(codigo) {
  const resultado = await supabase
    .from('incidents')
    .select(
      `${CAMPOS},
       incident_events (id, status, note, actor_role, created_at),
       incident_indicators (id, kind, value, label),
       evidence_metadata (id, file_name, file_type, size_bytes, sha256, note, processed_at)`,
    )
    .eq('code', codigo)
    .maybeSingle()
  const dados = verificar(resultado, 'Não foi possível carregar o registro.')
  if (dados) {
    dados.incident_events.sort((a, b) => a.created_at.localeCompare(b.created_at))
    dados.evidence_metadata.sort((a, b) => a.processed_at.localeCompare(b.processed_at))
  }
  return dados
}

/** Devolve { allowed, message }. O banco recusa (e audita) se o perfil não puder. */
export async function alterarSituacao(codigo, situacao) {
  const resultado = await supabase.rpc('update_incident_status', { p_incident_code: codigo, p_status: situacao })
  return verificar(resultado, 'Não foi possível atualizar a situação.')
}

export async function listarIndicadores() {
  const resultado = await supabase.from('incident_indicators').select('incident_id, kind, value, label')
  return verificar(resultado)
}
