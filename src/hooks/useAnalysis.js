// Finaliza uma análise local: guarda o resultado na memória da sessão,
// registra no histórico SÓ o tipo, o risco, a pontuação e os códigos de sinais, e abre o resultado.
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { calcularPontuacao } from '../data/signals.js'
import { registrarAnalise } from '../services/analyses.js'
import { useSessionData } from './useSessionData.js'

export function useAnalysis() {
  const { setUltimoResultado } = useSessionData()
  const navegar = useNavigate()
  const [processando, setProcessando] = useState(false)

  async function concluir({ tipo, risco, sinais, pontuacao, detalhes = {} }) {
    setProcessando(true)
    const pontos = Number.isFinite(pontuacao) ? pontuacao : calcularPontuacao(sinais)
    let codigo = null
    let avisoRegistro = null
    try {
      codigo = await registrarAnalise({ tipo, risco, sinais, pontuacao: pontos })
    } catch {
      avisoRegistro = 'O resultado não pôde ser guardado no histórico, mas a análise local foi concluída.'
    }
    setUltimoResultado({ tipo, risco, sinais, pontuacao: pontos, detalhes, codigo, avisoRegistro, criadoEm: new Date().toISOString() })
    setProcessando(false)
    navegar('/analisar/resultado')
  }

  return { concluir, processando }
}
