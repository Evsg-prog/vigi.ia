// Sessão de DEMONSTRAÇÃO: a pessoa escolhe um dos 3 perfis e entra direto,
// sem e-mail, senha, cadastro ou servidor. O perfil escolhido define as permissões.
// Só o papel escolhido fica guardado (sessionStorage), para a aba sobreviver a um recarregamento.
import { useCallback, useMemo, useState } from 'react'
import { PERFIS, definirPapel } from '../services/demoStore.js'
import { registrarEvento } from '../services/audit.js'
import { AuthContext } from './auth-context.js'

const CHAVE = 'vigia.perfil-demo'

function lerPapelSalvo() {
  try {
    const papel = window.sessionStorage.getItem(CHAVE)
    return PERFIS[papel] ? papel : null
  } catch {
    return null
  }
}

function salvarPapel(papel) {
  try {
    if (papel) window.sessionStorage.setItem(CHAVE, papel)
    else window.sessionStorage.removeItem(CHAVE)
  } catch {
    // Navegador sem sessionStorage: o perfil vale só até recarregar.
  }
}

export function AuthProvider({ children }) {
  const [papel, setPapel] = useState(() => {
    const salvo = lerPapelSalvo()
    definirPapel(salvo)
    return salvo
  })

  const entrar = useCallback((novoPapel) => {
    if (!PERFIS[novoPapel]) throw new Error('Perfil de demonstração desconhecido.')
    definirPapel(novoPapel)
    salvarPapel(novoPapel)
    setPapel(novoPapel)
    registrarEvento('entrar')
    return PERFIS[novoPapel]
  }, [])

  const sair = useCallback(() => {
    registrarEvento('sair')
    definirPapel(null)
    salvarPapel(null)
    setPapel(null)
  }, [])

  const valor = useMemo(
    () => ({ perfil: papel ? PERFIS[papel] : null, carregando: false, entrar, sair }),
    [papel, entrar, sair],
  )
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
