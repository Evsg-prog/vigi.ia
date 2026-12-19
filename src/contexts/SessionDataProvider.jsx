// Dados TEMPORÁRIOS desta sessão, guardados só na memória da aba:
// o último resultado de análise e os registros de demonstração feitos aqui.
// Nada disso vai para o banco. Recarregou a página ou saiu: tudo some.
import { useCallback, useMemo, useRef, useState } from 'react'
import { SessionDataContext } from './session-data-context.js'

export function SessionDataProvider({ children }) {
  const [ultimoResultado, setUltimoResultado] = useState(null)
  const [registrosLocais, setRegistrosLocais] = useState([])

  const contador = useRef(0)

  /** Guarda um registro de demonstração na memória e devolve o código gerado. */
  const adicionarRegistroLocal = useCallback((registro) => {
    contador.current += 1
    const codigo = `LOCAL-${String(contador.current).padStart(2, '0')}`
    const novo = { ...registro, code: codigo, local: true, created_at: new Date().toISOString() }
    setRegistrosLocais((atuais) => [novo, ...atuais])
    return codigo
  }, [])

  const limparTudo = useCallback(() => {
    contador.current = 0
    setUltimoResultado(null)
    setRegistrosLocais([])
  }, [])

  const valor = useMemo(
    () => ({ ultimoResultado, setUltimoResultado, registrosLocais, adicionarRegistroLocal, limparTudo }),
    [ultimoResultado, registrosLocais, adicionarRegistroLocal, limparTudo],
  )
  return <SessionDataContext.Provider value={valor}>{children}</SessionDataContext.Provider>
}
