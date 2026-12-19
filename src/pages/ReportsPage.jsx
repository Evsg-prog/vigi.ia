// Tela 11 — Relatórios. Filtros funcionais e PDF montado no navegador.
import { Download, FileText } from 'lucide-react'
import { useState } from 'react'
import { Aviso, BlocoIcone, Cartao, Carregando, ErroCarregamento, Nota, Rotulo, TituloPagina, TituloSecao, Vazio, classeCampo } from '../components/ui.jsx'
import { useAsync } from '../hooks/useAsync.js'
import { buscarAnalise } from '../services/analyses.js'
import { registrarEvento } from '../services/audit.js'
import { carregarResumoAtividades } from '../services/dashboard.js'
import { buscarOcorrencia } from '../services/incidents.js'
import { buscarCodigoOcorrencia, listarRelatorios } from '../services/reports.js'
import { formatarData } from '../utils/format.js'

const PERIODOS = [
  { valor: '7', rotulo: 'Últimos 7 dias' },
  { valor: '30', rotulo: 'Últimos 30 dias' },
  { valor: '90', rotulo: 'Últimos 90 dias' },
  { valor: '', rotulo: 'Todo o período' },
]
const TIPOS = [
  { valor: '', rotulo: 'Todos' },
  { valor: 'registro', rotulo: 'Resumo de registro' },
  { valor: 'analise', rotulo: 'Resultado de análise' },
  { valor: 'atividades', rotulo: 'Resumo de atividades' },
]

export default function ReportsPage() {
  const [periodo, setPeriodo] = useState('30')
  const [tipo, setTipo] = useState('')
  const { dados, carregando, erro, recarregar } = useAsync(
    () => listarRelatorios({ dias: periodo ? Number(periodo) : null, tipo: tipo || null }),
    [periodo, tipo],
  )
  const [gerando, setGerando] = useState(null)
  const [falha, setFalha] = useState('')

  async function aoGerar(relatorio) {
    setGerando(relatorio.code)
    setFalha('')
    try {
      // O gerador de PDF só é baixado quando a pessoa pede um relatório.
      const { pdfAnalise, pdfAtividades, pdfRegistro } = await import('../utils/pdf.js')
      if (relatorio.kind === 'registro') {
        const ocorrencia = await buscarOcorrencia(await buscarCodigoOcorrencia(relatorio.incident_id))
        pdfRegistro(ocorrencia, relatorio.code)
      } else if (relatorio.kind === 'analise') {
        pdfAnalise(await buscarAnalise(relatorio.analysis_id), relatorio.code)
      } else {
        pdfAtividades(await carregarResumoAtividades(), relatorio.code)
      }
      registrarEvento('gerar_pdf', relatorio.code)
    } catch {
      setFalha(`Não foi possível gerar o ${relatorio.code}. Tente novamente.`)
    } finally {
      setGerando(null)
    }
  }

  return (
    <>
      <TituloPagina titulo="Relatórios" subtitulo="Consulte e organize os resultados que você registrou." />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Rotulo htmlFor="periodo">Período</Rotulo>
          <select id="periodo" value={periodo} onChange={(e) => setPeriodo(e.target.value)} className={classeCampo}>
            {PERIODOS.map((p) => (
              <option key={p.valor} value={p.valor}>
                {p.rotulo}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Rotulo htmlFor="tipo">Tipo de registro</Rotulo>
          <select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className={classeCampo}>
            {TIPOS.map((t) => (
              <option key={t.valor} value={t.valor}>
                {t.rotulo}
              </option>
            ))}
          </select>
        </div>
      </div>

      <TituloSecao>Disponíveis para consultar</TituloSecao>
      {falha && <Aviso tipo="erro">{falha}</Aviso>}
      {carregando && <Carregando />}
      {erro && <ErroCarregamento erro={erro} aoTentarNovamente={recarregar} />}
      {dados?.length === 0 && (
        <Vazio
          titulo="Nenhum relatório neste período."
          acao={
            <button type="button" className="font-bold text-verde-texto underline" onClick={() => { setPeriodo(''); setTipo('') }}>
              Limpar filtros
            </button>
          }
        />
      )}
      <ul className="grid gap-4 lg:grid-cols-2">
        {dados?.map((r) => (
          <li key={r.code}>
            <Cartao className="flex items-center gap-4 p-5">
              <BlocoIcone icone={FileText} cor="vermelho" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-verde-texto">{r.code}</p>
                <p className="text-lg leading-snug font-bold">{r.title}</p>
                <p className="text-sm text-texto-2">{formatarData(r.created_at)}</p>
              </div>
              <button
                type="button"
                onClick={() => aoGerar(r)}
                disabled={gerando === r.code}
                className="inline-flex items-center gap-1.5 self-end rounded-full bg-menta px-4 py-1.5 font-bold text-verde-texto hover:brightness-95 disabled:opacity-60"
                aria-label={`Baixar ${r.code} em PDF`}
              >
                <Download className="h-4 w-4" aria-hidden="true" /> {gerando === r.code ? '…' : 'PDF'}
              </button>
            </Cartao>
          </li>
        ))}
      </ul>

      <Nota>Relatórios são informativos. Não substituem perícia nem documento oficial. Os dados são fictícios.</Nota>
    </>
  )
}
