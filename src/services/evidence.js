// Metadados de arquivos. O arquivo em si NUNCA é enviado: só nome mascarado,
// tipo, tamanho e o código SHA-256 calculado no navegador.
import { supabase, verificar } from '../lib/supabase.js'
import { mascararNomeArquivo } from '../utils/mask.js'

export async function listarArquivos(incidentId) {
  const resultado = await supabase
    .from('evidence_metadata')
    .select('id, file_name, file_type, size_bytes, sha256, note, processed_at')
    .eq('incident_id', incidentId)
    .order('processed_at')
  return verificar(resultado, 'Não foi possível carregar os arquivos.')
}

/** Devolve o id criado, ou null se o banco recusar por falta de permissão. */
export async function salvarMetadados(codigoRegistro, { nome, categoria, tamanho, hash }) {
  const resultado = await supabase.rpc('add_evidence', {
    p_incident_code: codigoRegistro,
    p_file_name: mascararNomeArquivo(nome),
    p_file_type: categoria,
    p_size: tamanho,
    p_sha256: hash,
  })
  return verificar(resultado, 'Não foi possível guardar os metadados do arquivo.')
}
