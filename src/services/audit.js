// Auditoria da demonstração: leitura só para a administração (conferida no serviço)
// e eventos simples de uso. Guarda perfil, ação e código, nunca conteúdo.
import { lerAuditoriaDemo, registrarAcessoNegado, registrarEventoDemo } from './demoStore.js'

/** Registra um evento permitido. Nunca trava a tela. */
export async function registrarEvento(acao, alvo = null) {
  registrarEventoDemo(acao, alvo)
}

/** Registra a tentativa de abrir uma área bloqueada para o perfil. */
export function registrarBloqueio(area) {
  registrarAcessoNegado(area)
}

/** Devolve { allowed, message?, logs? }. Quem não é admin recebe allowed=false. */
export async function lerAuditoria(limite = 50) {
  return lerAuditoriaDemo(limite)
}
