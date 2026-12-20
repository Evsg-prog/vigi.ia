// Análises: só o RESULTADO (tipo, risco, pontuação e códigos de sinais) é guardado,
// na memória da aba. O conteúdo analisado nunca é guardado.
import { buscarAnaliseDemo, listarAnalisesDemo, registrarAnaliseDemo } from './demoStore.js'

export async function registrarAnalise({ tipo, risco, sinais, pontuacao }) {
  return registrarAnaliseDemo({ tipo, risco, sinais, pontuacao })
}

export async function listarAnalisesRecentes(limite = 5) {
  return listarAnalisesDemo().slice(0, limite)
}

export async function buscarAnalise(id) {
  const analise = buscarAnaliseDemo({ id })
  if (!analise) throw new Error('Análise não encontrada para o seu perfil.')
  return analise
}

export async function buscarAnalisePorCodigo(codigo) {
  return codigo ? buscarAnaliseDemo({ codigo }) : null
}
