// Metadados de arquivos. O arquivo em si NUNCA é enviado nem guardado:
// só nome mascarado, tipo, tamanho e o código SHA-256 calculado no navegador.
import { mascararNomeArquivo } from '../utils/mask.js'
import { adicionarEvidenciaDemo, listarArquivosDemo } from './demoStore.js'

export async function listarArquivos(incidentId) {
  return listarArquivosDemo(incidentId)
}

/** Devolve o id criado, ou null se o perfil não puder anexar ao registro. */
export async function salvarMetadados(codigoRegistro, { nome, categoria, tamanho, hash }) {
  return adicionarEvidenciaDemo(codigoRegistro, { nome: mascararNomeArquivo(nome), tipo: categoria, tamanho, sha256: hash })
}
