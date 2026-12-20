// Tela 10 — Relações entre registros. Só investigador e administração (rota protegida em App.jsx).
// Calculadas a partir dos indicadores fictícios. Uma relação sugerida não prova autoria.
import { Link2, MessageSquare, Users } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import { BlocoIcone, Cartao, Carregando, ErroCarregamento, Etiqueta, Nota, TituloPagina, TituloSecao, Vazio } from '../components/ui.jsx'
import { useAsync } from '../hooks/useAsync.js'
import { listarIndicadores, listarOcorrencias } from '../services/incidents.js'
import { codigoCurto } from '../utils/format.js'
import { posicionarGrafo } from '../utils/graphLayout.js'
import { calcularRelacoes } from '../utils/relations.js'

const ICONE_TIPO = { dominio: Link2, padrao_mensagem: MessageSquare, abordagem: Users }
const LARGURA = 440
const ALTURA = 360

async function carregar() {
  const [ocorrencias, indicadores] = await Promise.all([listarOcorrencias(), listarIndicadores()])
  return calcularRelacoes(ocorrencias, indicadores)
}

export default function RelationsPage() {
  const { dados, carregando, erro, recarregar } = useAsync(carregar, [])

  return (
    <>
      <TituloPagina titulo="Relações entre registros" subtitulo="O VIGIA procura padrões parecidos em diferentes situações." />
      {carregando && <Carregando />}
      {erro && <ErroCarregamento erro={erro} aoTentarNovamente={recarregar} />}
      {dados && dados.nos.length === 0 && (
        <Vazio titulo="Nenhuma relação encontrada.">Os registros visíveis para o seu perfil não têm indicadores em comum.</Vazio>
      )}
      {dados && dados.nos.length > 0 && (
        <>
          <Grafo relacoes={dados} />
          <TituloSecao>O que foi parecido?</TituloSecao>
          <div className="grid gap-4 lg:grid-cols-2">
            {dados.resumo.map((tipo) => (
              <Cartao key={tipo.kind} className="flex gap-4 p-5">
                <BlocoIcone icone={ICONE_TIPO[tipo.kind]} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-lg font-bold">{tipo.titulo}</p>
                    <span className="flex gap-1">
                      <Etiqueta>Possível</Etiqueta>
                      <Etiqueta cor="cinza">Fictício</Etiqueta>
                    </span>
                  </div>
                  <p className="text-sm text-texto-2">{tipo.descricao}</p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {tipo.grupos.map((g) => (
                      <li key={g.label}>
                        <span className="font-medium">{g.label}</span>{' '}
                        <span className="text-texto-2">
                          em{' '}
                          {g.codigos.map((c, i) => (
                            <span key={c}>
                              {i > 0 && ', '}
                              <Link to={`/casos/${c}`} className="font-bold text-verde-texto hover:underline">
                                {c}
                              </Link>
                            </span>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Cartao>
            ))}
          </div>
        </>
      )}
      <Nota>Uma relação sugerida não prova que a mesma pessoa praticou os golpes. Os dados são fictícios.</Nota>
    </>
  )
}

function Grafo({ relacoes }) {
  const navegar = useNavigate()

  const { nos, arestas } = useMemo(() => {
    // Domínios em comum viram um nó "LINK"; os demais motivos ligam registros direto.
    const nosRegistro = relacoes.nos.map((o) => ({ id: `oc-${o.id}`, tipo: 'registro', rotulo: codigoCurto(o.code), codigo: o.code }))
    const nosLink = relacoes.compartilhados
      .filter((g) => g.kind === 'dominio')
      .map((g, i) => ({ id: `link-${i}`, tipo: 'link', rotulo: 'LINK', titulo: g.label, ligados: [...g.ocorrencias] }))
    const ligacoes = [
      ...relacoes.arestas
        .filter((a) => a.motivos.some((m) => m.kind !== 'dominio'))
        .map((a) => ({
          origem: `oc-${a.origem}`,
          destino: `oc-${a.destino}`,
          titulo: a.motivos.filter((m) => m.kind !== 'dominio').map((m) => m.label).join('; '),
        })),
      ...nosLink.flatMap((l) => l.ligados.map((id) => ({ origem: l.id, destino: `oc-${id}`, titulo: l.titulo }))),
    ]
    const todos = [...nosRegistro, ...nosLink]
    const pos = posicionarGrafo(todos, ligacoes, { largura: LARGURA, altura: ALTURA })
    const grau = new Map()
    ligacoes.forEach((l) => {
      grau.set(l.origem, (grau.get(l.origem) ?? 0) + 1)
      grau.set(l.destino, (grau.get(l.destino) ?? 0) + 1)
    })
    const maiorGrau = Math.max(...nosRegistro.map((n) => grau.get(n.id) ?? 0))
    return {
      nos: todos.map((n) => ({ ...n, ...pos.get(n.id), central: n.tipo === 'registro' && grau.get(n.id) === maiorGrau })),
      arestas: ligacoes.map((l) => ({ ...l, a: pos.get(l.origem), b: pos.get(l.destino) })),
    }
  }, [relacoes])

  return (
    <Cartao className="p-5">
      <h2 className="text-lg font-bold">Possíveis relações (exemplo fictício)</h2>
      <div className="pontilhado mt-2 rounded-2xl">
        <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} className="h-auto w-full" role="img" aria-label="Grafo de possíveis relações entre registros">
          {arestas.map((l) => (
            <line key={`${l.origem}-${l.destino}`} x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y} stroke="#6cc3a5" strokeWidth="2.5">
              <title>{l.titulo}</title>
            </line>
          ))}
          {nos.map((n) => {
            const raio = n.central ? 34 : 29
            const ehLink = n.tipo === 'link'
            const cores = ehLink
              ? { fundo: '#fdecd6', borda: '#d98a1e', texto: '#c96f06' }
              : n.central
                ? { fundo: '#0e8a63', borda: '#0b5e45', texto: '#ffffff' }
                : { fundo: '#e6f5ef', borda: '#12936b', texto: '#0f2742' }
            return (
              <g
                key={n.id}
                transform={`translate(${n.x} ${n.y})`}
                className={ehLink ? '' : 'cursor-pointer'}
                onClick={ehLink ? undefined : () => navegar(`/casos/${n.codigo}`)}
                onKeyDown={ehLink ? undefined : (e) => e.key === 'Enter' && navegar(`/casos/${n.codigo}`)}
                tabIndex={ehLink ? undefined : 0}
                role={ehLink ? undefined : 'link'}
                aria-label={ehLink ? n.titulo : `Abrir ${n.codigo}`}
              >
                <circle r={raio + 5} fill="#0f2742" opacity="0.04" />
                <circle r={raio} fill={cores.fundo} stroke={cores.borda} strokeWidth="2.5" />
                <text textAnchor="middle" dy="0.35em" fontSize="13" fontWeight="700" fill={cores.texto}>
                  {n.rotulo}
                </text>
                <title>{ehLink ? n.titulo : n.codigo}</title>
              </g>
            )
          })}
        </svg>
      </div>
      <p className="mt-2 flex gap-6 text-sm text-texto-2">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-verde" aria-hidden="true" /> Registro
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-laranja" aria-hidden="true" /> Endereço em comum
        </span>
      </p>
      <p className="mt-1 text-xs text-texto-3">Toque em um registro para abrir. Passe o mouse sobre uma ligação para ver o motivo.</p>
    </Cartao>
  )
}
