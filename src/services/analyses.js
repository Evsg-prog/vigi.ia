// Análises: só o RESULTADO (tipo, risco, códigos de sinais) vai para o banco.
import { supabase, verificar } from '../lib/supabase.js'

export async function registrarAnalise({ tipo, risco, sinais }) {
  const resultado = await supabase.rpc('record_analysis', { p_kind: tipo, p_risk: risco, p_signals: sinais })
  return verificar(resultado, 'Não foi possível guardar o resultado da análise.')
}

export async function listarAnalisesRecentes(limite = 5) {
  const resultado = await supabase
    .from('analyses')
    .select('id, code, kind, risk, signals, created_at')
    .order('created_at', { ascending: false })
    .limit(limite)
  return verificar(resultado)
}

export async function buscarAnalise(id) {
  const resultado = await supabase.from('analyses').select('id, code, kind, risk, signals, created_at').eq('id', id).single()
  return verificar(resultado)
}
