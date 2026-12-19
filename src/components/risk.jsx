// Indicadores de risco e situação, com as cores do protótipo.
import { TriangleAlert, ShieldCheck, CircleAlert } from 'lucide-react'
import { NIVEIS_RISCO } from '../data/signals.js'
import { SITUACOES } from '../data/catalog.js'
import { Etiqueta } from './ui.jsx'

const COR_RISCO = { baixo: 'verde', medio: 'laranja', alto: 'vermelho' }
const BARRA_RISCO = { baixo: 'bg-verde-escuro', medio: 'bg-laranja', alto: 'bg-vermelho' }
const PONTO_SITUACAO = { blue: 'bg-azul', orange: 'bg-laranja', green: 'bg-verde', gray: 'bg-cinza' }

export function EtiquetaRisco({ risco }) {
  return <Etiqueta cor={COR_RISCO[risco]}>{NIVEIS_RISCO[risco]?.curto ?? risco}</Etiqueta>
}

export function BarraLateralRisco({ risco }) {
  return <span className={`absolute top-6 bottom-6 left-0 w-1.5 rounded-r ${BARRA_RISCO[risco]}`} aria-hidden="true" />
}

export function Situacao({ status }) {
  const s = SITUACOES[status]
  return (
    <span className="inline-flex items-center gap-2 text-sm text-texto-2">
      <span className={`h-2 w-2 rounded-full ${PONTO_SITUACAO[s?.cor] ?? 'bg-cinza'}`} aria-hidden="true" />
      {s?.rotulo ?? status}
    </span>
  )
}

const ESTILO_CARTAO = {
  alto: {
    borda: 'border-vermelho',
    topo: 'gradiente-vermelho',
    fundo: 'bg-vermelho-claro',
    texto: 'text-vermelho-escuro',
    icone: TriangleAlert,
    rotuloTopo: 'Atenção • Risco alto',
  },
  medio: {
    borda: 'border-laranja',
    topo: 'bg-laranja',
    fundo: 'bg-laranja-claro',
    texto: 'text-[#7a4204]',
    icone: CircleAlert,
    rotuloTopo: 'Atenção • Risco médio',
  },
  baixo: {
    borda: 'border-verde',
    topo: 'gradiente-verde',
    fundo: 'bg-menta',
    texto: 'text-verde-escuro',
    icone: ShieldCheck,
    rotuloTopo: 'Risco baixo',
  },
}

/** Cartão grande do topo da página de resultado. */
export function CartaoRisco({ risco }) {
  const e = ESTILO_CARTAO[risco]
  const Icone = e.icone
  const niveis = ['baixo', 'medio', 'alto']
  const coresBarra = { baixo: 'bg-[#b9d9cf]', medio: 'bg-[#f0c18f]', alto: 'bg-vermelho' }

  return (
    <section className={`overflow-hidden rounded-3xl border-2 ${e.borda} ${e.fundo} shadow-card`} aria-label={NIVEIS_RISCO[risco].rotulo}>
      <div className={`${e.topo} flex items-center gap-3 px-6 py-3 text-sm font-bold tracking-[0.14em] text-white uppercase`}>
        <Icone className="h-5 w-5" aria-hidden="true" /> {e.rotuloTopo}
      </div>
      <div className="px-6 pt-4 pb-3">
        <p className={`text-[1.7rem] font-extrabold ${e.texto}`}>{NIVEIS_RISCO[risco].titulo}</p>
        <p className={`text-sm ${e.texto}`}>Esta avaliação é indicativa. Não comprova fraude ou crime.</p>
        <div className="mt-4 grid grid-cols-3 gap-2" aria-hidden="true">
          {niveis.map((n) => (
            <div key={n} className="text-center">
              <span className={`block h-2.5 rounded-full ${coresBarra[n]} ${n === risco ? '' : 'opacity-60'}`} />
              <span className={`mt-1.5 block text-[0.68rem] tracking-[0.12em] uppercase ${n === risco ? `font-bold ${e.texto}` : 'text-texto-3'}`}>
                {NIVEIS_RISCO[n].curto}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
