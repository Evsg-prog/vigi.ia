// Tela 02 — Início. Números calculados a partir dos registros de demonstração.
import { ArrowRight, Folder, Link2, MessageSquare, Network, Search, TriangleAlert, FileText } from 'lucide-react'
import { Link } from 'react-router'
import { EtiquetaRisco } from '../components/risk.jsx'
import { BlocoIcone, Cartao, Carregando, ErroCarregamento, Etiqueta, RodapeDemo, TituloSecao } from '../components/ui.jsx'
import { CATEGORIAS } from '../data/catalog.js'
import { useAsync } from '../hooks/useAsync.js'
import { carregarPainel } from '../services/dashboard.js'
import { doisDigitos, tempoRelativo } from '../utils/format.js'

const ROTULO_ANALISE = { link: 'Link verificado', mensagem: 'Mensagem analisada', arquivo: 'Arquivo verificado' }
const ICONE_ANALISE = { link: Link2, mensagem: MessageSquare, arquivo: FileText }

export default function HomePage() {
  const { dados, carregando, erro, recarregar } = useAsync(carregarPainel, [])

  return (
    <>
      <h1 className="text-[1.9rem] leading-tight font-extrabold tracking-tight sm:text-4xl">Olá! Vamos proteger você?</h1>
      <p className="mt-1 text-texto-2">Veja suas atividades e escolha o que precisa fazer.</p>

      <section className="gradiente-verde relative mt-5 overflow-hidden rounded-3xl p-7 text-white shadow-botao">
        <svg viewBox="0 0 120 140" className="absolute top-5 -right-3 h-36 w-32 sm:right-6" aria-hidden="true">
          <path d="M60 6 10 24v38c0 34 22 58 50 70 28-12 50-36 50-70V24z" fill="none" stroke="white" strokeWidth="8" strokeLinejoin="round" />
        </svg>
        <div className="relative max-w-[16rem] sm:max-w-sm">
          <h2 className="text-2xl font-extrabold">Recebeu algo suspeito?</h2>
          <p className="mt-1 text-white/90">Confira um link ou mensagem antes de responder ou clicar.</p>
          <Link
            to="/analisar"
            className="mt-4 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 font-bold text-verde-escuro transition hover:bg-menta"
          >
            Começar verificação <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <TituloSecao>Resumo da sua atividade</TituloSecao>
      {carregando && <Carregando />}
      {erro && <ErroCarregamento erro={erro} aoTentarNovamente={recarregar} />}
      {dados && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Indicador rotulo="Análises" valor={dados.analises} icone={Search} cor="menta" para="/relatorios" />
            <Indicador rotulo="Ocorrências" valor={dados.ocorrencias} icone={Folder} cor="azul" para="/casos" />
            <Indicador
              rotulo="Alto risco"
              valor={dados.altoRisco}
              icone={TriangleAlert}
              cor="vermelho"
              destaque
              para="/casos"
              dica={`${dados.altoRiscoAnalises} análises e ${dados.altoRiscoOcorrencias} ocorrências com risco alto`}
            />
            {dados.relacoes != null ? (
              <Indicador rotulo="Possíveis relações" valor={dados.relacoes} icone={Network} cor="laranja" para="/relacoes" />
            ) : (
              <Indicador rotulo="Relatórios" valor={dados.relatorios} icone={FileText} cor="laranja" para="/relatorios" />
            )}
          </div>

          <TituloSecao>Atividade recente</TituloSecao>
          <div className="grid gap-4 lg:grid-cols-2">
            {dados.ultimaAnalise ? (
              <ItemAtividade
                para={`/analisar/resultado?analise=${dados.ultimaAnalise.code}`}
                icone={ICONE_ANALISE[dados.ultimaAnalise.kind]}
                cor="vermelho"
                titulo={ROTULO_ANALISE[dados.ultimaAnalise.kind]}
                texto={`${tempoRelativo(dados.ultimaAnalise.created_at)} • Veja o resultado`}
                etiqueta={<EtiquetaRisco risco={dados.ultimaAnalise.risk} />}
              />
            ) : (
              <ItemVazio texto="Nenhuma análise ainda." />
            )}
            {dados.ultimaOcorrencia ? (
              <ItemAtividade
                para={`/casos/${dados.ultimaOcorrencia.code}`}
                icone={Folder}
                cor="menta"
                titulo="Ocorrência registrada (fictícia)"
                texto={`Suspeita de ${CATEGORIAS[dados.ultimaOcorrencia.category].toLowerCase()}`}
                etiqueta={<Etiqueta cor="verde">{dados.ultimaOcorrencia.code}</Etiqueta>}
              />
            ) : (
              <ItemVazio texto="Nenhuma ocorrência visível para o seu perfil." />
            )}
          </div>
        </>
      )}

      <RodapeDemo>
        Os números exibidos são demonstrativos: vêm de registros fictícios guardados só nesta aba e mudam conforme o perfil.
      </RodapeDemo>
    </>
  )
}

function Indicador({ rotulo, valor, icone, cor, destaque, para, dica }) {
  return (
    <Link to={para} title={dica} className="group">
      <Cartao className="relative h-full p-5 transition group-hover:border-verde">
        <span className="absolute top-5 right-5">
          <BlocoIcone icone={icone} cor={cor} tamanho="sm" className="!h-11 !w-11 !rounded-full" />
        </span>
        <p className="pr-12 leading-snug text-texto-2">{rotulo}</p>
        <p className={`mt-2 text-[2.6rem] leading-none font-extrabold ${destaque ? 'text-vermelho' : 'text-texto'}`}>
          {doisDigitos(valor)}
        </p>
      </Cartao>
    </Link>
  )
}

function ItemAtividade({ para, icone, cor, titulo, texto, etiqueta }) {
  return (
    <Link to={para} className="group">
      <Cartao className="flex items-center gap-4 p-5 transition group-hover:border-verde">
        <BlocoIcone icone={icone} cor={cor} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold">{titulo}</p>
          <p className="truncate text-sm text-texto-2">{texto}</p>
        </div>
        <span className="self-start">{etiqueta}</span>
      </Cartao>
    </Link>
  )
}

function ItemVazio({ texto }) {
  return <Cartao className="p-5 text-sm text-texto-2">{texto}</Cartao>
}
