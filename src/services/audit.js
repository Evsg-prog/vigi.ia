// Auditoria: leitura (só admin, validada no banco) e eventos simples de uso.
import { supabase, verificar } from '../lib/supabase.js'

/** Registra um evento permitido. Falhas aqui não devem travar a tela. */
export async function registrarEvento(acao, alvo = null) {
  try {
    await supabase.rpc('log_event', { p_action: acao, p_target: alvo })
  } catch {
    // Sem rede: o evento é perdido, mas a ação da pessoa continua.
  }
}

/** Devolve { allowed, message?, logs? }. Quem não é admin recebe allowed=false. */
export async function lerAuditoria(limite = 50) {
  return verificar(await supabase.rpc('read_audit_logs', { p_limit: limite }), 'Não foi possível consultar a auditoria.')
}
