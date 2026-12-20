// Quem pode abrir cada área restrita. Usado no menu E na proteção das rotas:
// esconder o botão não basta, a página também recusa o acesso direto pela URL.
export const AREAS_RESTRITAS = {
  relacoes: { rota: '/relacoes', titulo: 'Relações entre registros', papeis: ['investigador', 'admin'] },
}

export function podeAcessar(papel, area) {
  const regra = AREAS_RESTRITAS[area]
  return !regra || regra.papeis.includes(papel)
}

/** Confere uma rota (ex.: "/relacoes") contra as áreas restritas. */
export function podeAcessarRota(papel, caminho) {
  return Object.entries(AREAS_RESTRITAS).every(([area, regra]) => caminho !== regra.rota || podeAcessar(papel, area))
}
