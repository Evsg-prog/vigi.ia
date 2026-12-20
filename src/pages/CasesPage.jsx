// Tela 07 — Seus registros. A lista vem dos dados fictícios (cidadão vê só os seus)
// mais os registros de demonstração feitos nesta sessão (só na memória).
import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { BarraLateralRisco, EtiquetaRisco, Situacao } from '../components/risk.jsx'
import { BotaoPrimario, Cartao, Carregando, ErroCarregamento, Etiqueta, RodapeDemo, Rotulo, TituloPagina, TituloSecao, Vazio, classeCampo } from '../components/ui.jsx'
import { CATEGORIAS } from '../data/catalog.js'
import { useAsync } from '../hooks/useAsync.js'
import { useAuth } from '../hooks/useAuth.js'
import { useSessionData } from '../hooks/useSessionData.js'
import { listarOcorrencias } from '../services/incidents.js'
import { normalizar } from '../utils/messageAnalyzer.js'

export default function CasesPage() {
  const { perfil } = useAuth()
  const { registrosLocais } = useSessionData()
  const { dados, carregando, erro, recarregar } = useAsync(listarOcorrencias, [])
  const [busca, setBusca] = useState('')
  const [categoria, setCategoria] = useState('')
  const navegar = useNavigate()
  const ehEquipe = perfil.role !== 'cidadao'

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim())
    return [...registrosLocais, ...(dados ?? [])].filter((r) => {
      const combinaTermo = !termo || normalizar(`${r.code} ${r.title} ${CATEGORIAS[r.category]}`).includes(termo)
      return combinaTermo && (!categoria || r.category === categoria)
    })
  }, [dados, registrosLocais, busca, categoria])

  const filtroAtivo = busca || categoria

  return (
    <>
      <TituloPagina
        titulo={ehEquipe ? 'Registros' : 'Seus registros'}
        subtitulo={ehEquipe ? 'Registros de demonstração autorizados para o seu perfil.' : 'Acompanhe situações que você decidiu registrar.'}
      />

      <BotaoPrimario seta={false} icone={Plus} onClick={() => navegar('/casos/novo')}>
        Registrar um possível golpe
      </BotaoPrimario>

      <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_14rem]">
        <div>
          <Rotulo htmlFor="busca">Buscar registro</Rotulo>
          <div className="relative">
            <Search className="absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-verde" aria-hidden="true" />
            <input
              id="busca"
              type="search"
              placeholder="Digite o número ou assunto"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className={`${classeCampo} pl-14`}
            />
          </div>
        </div>
        <div>
          <Rotulo htmlFor="categoria">Categoria</Rotulo>
          <select id="categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} className={classeCampo}>
            <option value="">Todas</option>
            {Object.entries(CATEGORIAS).map(([valor, rotulo]) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </select>
        </div>
      </div>

      <TituloSecao>{filtroAtivo ? `Resultados (${filtrados.length})` : 'Registros recentes'}</TituloSecao>

      {carregando && <Carregando />}
      {erro && <ErroCarregamento erro={erro} aoTentarNovamente={recarregar} />}
      {!carregando && !erro && filtrados.length === 0 && (
        <Vazio
          titulo={filtroAtivo ? 'Nenhum registro encontrado com esses filtros.' : 'Você ainda não tem registros.'}
          acao={
            filtroAtivo && (
              <button type="button" className="font-bold text-verde-texto underline" onClick={() => { setBusca(''); setCategoria('') }}>
                Limpar filtros
              </button>
            )
          }
        />
      )}

      <ul className="grid gap-4 lg:grid-cols-2">
        {filtrados.map((r) => (
          <li key={r.code}>
            <Link to={`/casos/${r.code}`} className="group block">
              <Cartao className="relative py-5 pr-5 pl-8 transition group-hover:border-verde">
                <BarraLateralRisco risco={r.risk} />
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-verde-texto">{r.code}</span>
                  <span className="flex gap-2">
                    {r.local ? <Etiqueta cor="cinza">Só nesta sessão</Etiqueta> : <Etiqueta cor="cinza">Fictício</Etiqueta>}
                    <EtiquetaRisco risco={r.risk} />
                  </span>
                </div>
                <p className="mt-1 text-xl font-bold">{r.title}</p>
                <div className="mt-2">
                  <Situacao status={r.status} />
                </div>
              </Cartao>
            </Link>
          </li>
        ))}
      </ul>

      <RodapeDemo>Exemplos demonstrativos e fictícios • Os registros reais seriam privados.</RodapeDemo>
    </>
  )
}
