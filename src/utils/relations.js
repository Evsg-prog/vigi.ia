// Calcula "possíveis relações": duas ocorrências se ligam quando têm
// um indicador igual (mesmo domínio, mesmo padrão de mensagem ou abordagem).
// Uma relação sugerida NÃO prova que a mesma pessoa praticou os golpes.

export const TIPOS_INDICADOR = {
  dominio: { titulo: 'Mesmo endereço de site', descricao: 'Um domínio aparece em mais de um registro.' },
  padrao_mensagem: { titulo: 'Mensagens parecidas', descricao: 'Os textos usam palavras e pedidos semelhantes.' },
  abordagem: { titulo: 'Mesma forma de abordagem', descricao: 'O golpista se apresenta do mesmo jeito.' },
}

export function calcularRelacoes(ocorrencias, indicadores) {
  const porId = new Map(ocorrencias.map((o) => [o.id, o]))
  // Agrupa ocorrências visíveis por indicador.
  const grupos = new Map()
  for (const ind of indicadores) {
    if (!porId.has(ind.incident_id)) continue
    const chave = `${ind.kind}:${ind.value}`
    if (!grupos.has(chave)) grupos.set(chave, { ...ind, ocorrencias: new Set() })
    grupos.get(chave).ocorrencias.add(ind.incident_id)
  }

  const compartilhados = [...grupos.values()].filter((g) => g.ocorrencias.size > 1)

  // Uma aresta por par de ocorrências, juntando os motivos.
  const arestasPorPar = new Map()
  for (const grupo of compartilhados) {
    const ids = [...grupo.ocorrencias].sort((a, b) => a - b)
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const chave = `${ids[i]}-${ids[j]}`
        if (!arestasPorPar.has(chave)) arestasPorPar.set(chave, { origem: ids[i], destino: ids[j], motivos: [] })
        arestasPorPar.get(chave).motivos.push({ kind: grupo.kind, label: grupo.label })
      }
    }
  }

  const arestas = [...arestasPorPar.values()]
  const idsLigados = new Set(arestas.flatMap((a) => [a.origem, a.destino]))
  const nos = ocorrencias.filter((o) => idsLigados.has(o.id))

  // Resumo por tipo de semelhança (seção "O que foi parecido?").
  const resumo = Object.keys(TIPOS_INDICADOR)
    .map((kind) => ({
      kind,
      ...TIPOS_INDICADOR[kind],
      grupos: compartilhados
        .filter((g) => g.kind === kind)
        .map((g) => ({ label: g.label, codigos: [...g.ocorrencias].map((id) => porId.get(id).code).sort() })),
    }))
    .filter((r) => r.grupos.length > 0)

  return { nos, arestas, compartilhados, resumo }
}
