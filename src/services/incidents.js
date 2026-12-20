// Ocorrências fictícias. O serviço de demonstração decide o que cada perfil enxerga.
import { alterarSituacaoDemo, buscarOcorrenciaDemo, listarIndicadoresDemo, listarOcorrenciasDemo } from './demoStore.js'

export async function listarOcorrencias() {
  return listarOcorrenciasDemo()
}

export async function buscarOcorrencia(codigo) {
  return buscarOcorrenciaDemo(codigo)
}

/** Devolve { allowed, message }. Recusa (e audita) se o perfil não puder. */
export async function alterarSituacao(codigo, situacao) {
  return alterarSituacaoDemo(codigo, situacao)
}

export async function listarIndicadores() {
  return listarIndicadoresDemo()
}
