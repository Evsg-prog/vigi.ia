// Cliente único do Supabase. A chave "anon" é pública por natureza:
// quem protege os dados são as regras RLS do banco (database/01_schema.sql).
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigurado = Boolean(url && anonKey)

export const supabase = supabaseConfigurado
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // Sessão só nesta aba: fechou o navegador, saiu.
        storage: window.sessionStorage,
      },
    })
  : null

/** Lança um erro com mensagem amigável quando a consulta falha. */
export function verificar({ data, error }, mensagem = 'Não foi possível carregar os dados.') {
  if (error) {
    const erro = new Error(error.message?.startsWith('Sessão') ? error.message : mensagem)
    erro.causa = error
    throw erro
  }
  return data
}
