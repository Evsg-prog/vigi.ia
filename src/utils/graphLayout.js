// Posiciona os nós do grafo com uma simulação de forças simples e determinística
// (sem aleatoriedade: o desenho é sempre o mesmo para os mesmos dados).

export function posicionarGrafo(
  nos,
  arestas,
  { largura = 420, altura = 300, margem = 42, iteracoes = 300, distanciaMinima = 78 } = {},
) {
  const cx = largura / 2
  const cy = altura / 2
  const pos = new Map(
    nos.map((no, i) => {
      const angulo = (2 * Math.PI * i) / Math.max(nos.length, 1) - Math.PI / 2
      return [no.id, { x: cx + Math.cos(angulo) * (largura / 3), y: cy + Math.sin(angulo) * (altura / 3) }]
    }),
  )

  const ideal = Math.min(largura, altura) / 2.6
  for (let passo = 0; passo < iteracoes; passo++) {
    const forca = new Map(nos.map((n) => [n.id, { x: 0, y: 0 }]))

    // Repulsão entre todos os pares.
    for (let i = 0; i < nos.length; i++) {
      for (let j = i + 1; j < nos.length; j++) {
        const a = pos.get(nos[i].id)
        const b = pos.get(nos[j].id)
        const dx = a.x - b.x
        const dy = a.y - b.y
        const d2 = Math.max(dx * dx + dy * dy, 1)
        const f = (ideal * ideal) / d2
        forca.get(nos[i].id).x += dx * f * 0.05
        forca.get(nos[i].id).y += dy * f * 0.05
        forca.get(nos[j].id).x -= dx * f * 0.05
        forca.get(nos[j].id).y -= dy * f * 0.05
      }
    }

    // Atração pelas arestas.
    for (const { origem, destino } of arestas) {
      const a = pos.get(origem)
      const b = pos.get(destino)
      const dx = b.x - a.x
      const dy = b.y - a.y
      const d = Math.max(Math.hypot(dx, dy), 1)
      const f = (d - ideal) * 0.02
      forca.get(origem).x += (dx / d) * f * d * 0.05
      forca.get(origem).y += (dy / d) * f * d * 0.05
      forca.get(destino).x -= (dx / d) * f * d * 0.05
      forca.get(destino).y -= (dy / d) * f * d * 0.05
    }

    const resfriamento = 1 - passo / iteracoes
    for (const no of nos) {
      const p = pos.get(no.id)
      const f = forca.get(no.id)
      // Leve puxão ao centro para o grafo não fugir da área.
      p.x += Math.max(-8, Math.min(8, f.x + (cx - p.x) * 0.01)) * resfriamento
      p.y += Math.max(-8, Math.min(8, f.y + (cy - p.y) * 0.01)) * resfriamento
      p.x = Math.min(largura - margem, Math.max(margem, p.x))
      p.y = Math.min(altura - margem, Math.max(margem, p.y))
    }
  }
  // Etapa final: afasta nós que ficaram próximos demais (círculos sobrepostos).
  for (let passo = 0; passo < 80; passo++) {
    let mexeu = false
    for (let i = 0; i < nos.length; i++) {
      for (let j = i + 1; j < nos.length; j++) {
        const a = pos.get(nos[i].id)
        const b = pos.get(nos[j].id)
        let dx = b.x - a.x
        let dy = b.y - a.y
        let d = Math.hypot(dx, dy)
        if (d >= distanciaMinima) continue
        if (d < 0.01) {
          dx = 1
          dy = 0
          d = 1
        }
        const empurrao = (distanciaMinima - d) / 2
        a.x -= (dx / d) * empurrao
        a.y -= (dy / d) * empurrao
        b.x += (dx / d) * empurrao
        b.y += (dy / d) * empurrao
        for (const p of [a, b]) {
          p.x = Math.min(largura - margem, Math.max(margem, p.x))
          p.y = Math.min(altura - margem, Math.max(margem, p.y))
        }
        mexeu = true
      }
    }
    if (!mexeu) break
  }
  return pos
}
