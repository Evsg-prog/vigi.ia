// Relatórios: índice na memória da demonstração; o PDF é montado no navegador.
import { codigoDaOcorrencia, listarRelatoriosDemo } from './demoStore.js'

export async function listarRelatorios({ dias, tipo }) {
  return listarRelatoriosDemo({ dias, tipo })
}

export async function buscarCodigoOcorrencia(incidentId) {
  const codigo = codigoDaOcorrencia(incidentId)
  if (!codigo) throw new Error('Registro não encontrado para o seu perfil.')
  return codigo
}
