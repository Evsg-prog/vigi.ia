// Sessão do usuário: entra com um dos perfis de demonstração e lê o papel no banco.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase, verificar } from '../lib/supabase.js'
import { registrarEvento } from '../services/audit.js'
import { AuthContext } from './auth-context.js'

async function carregarPerfil(userId) {
  const resultado = await supabase.from('profiles').select('id, email, display_name, role').eq('id', userId).single()
  return verificar(resultado, 'Não foi possível carregar seu perfil.')
}

export function AuthProvider({ children }) {
  const [perfil, setPerfil] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true

    supabase.auth.getSession().then(async ({ data }) => {
      try {
        if (data.session && ativo) setPerfil(await carregarPerfil(data.session.user.id))
      } catch {
        await supabase.auth.signOut()
      } finally {
        if (ativo) setCarregando(false)
      }
    })

    const { data: assinatura } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_OUT') setPerfil(null)
    })

    return () => {
      ativo = false
      assinatura.subscription.unsubscribe()
    }
  }, [])

  const entrar = useCallback(async (email, senha) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: senha })
    if (error) {
      throw new Error('E-mail ou senha inválidos. Use um dos perfis de demonstração.')
    }
    const novoPerfil = await carregarPerfil(data.user.id)
    setPerfil(novoPerfil)
    registrarEvento('entrar')
    return novoPerfil
  }, [])

  const sair = useCallback(async () => {
    await registrarEvento('sair')
    await supabase.auth.signOut()
    setPerfil(null)
  }, [])

  const valor = useMemo(() => ({ perfil, carregando, entrar, sair }), [perfil, carregando, entrar, sair])
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
