// Detalhe de um registro (aberto a partir da tela 07).
// A troca de situação aparece para todos os perfis: quem decide é a camada de dados,
// que recusa e registra na auditoria a tentativa de um perfil sem permissão.
import { ArrowLeft, Download, FileUp, History } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { EtiquetaRisco, Situacao } from '../components/risk.jsx'
import { Aviso, BotaoContorno, BotaoPrimario, Cartao, Carregando, ErroCarregamento, Etiqueta, Nota, Rotulo, TituloSecao, Vazio, classeCampo } from '../components/ui.jsx'
import { CATEGORIAS, SITUACOES } from '../data/catalog.js'
import { podeAcessar } from '../data/permissions.js'
import { useAuth } from '../hooks/useAuth.js'
import { useAsync } from '../hooks/useAsync.js'
import { useSessionData } from '../hooks/useSessionData.js'
import { registrarEvento } from '../services/audit.js'
import { alterarSituacao, buscarOcorrencia } from '../services/incidents.js'
import { formatarData, formatarDataHora, formatarTamanho } from '../utils/format.js'

export default function CaseDetailPage() {
  const { codigo } = useParams()
  const { registrosLocais } = useSessionData()
  const local = registrosLocais.find((r) => r.code === codigo)
  const remoto = useAsync(() => (local ? Promise.resolve(null) : buscarOcorrencia(codigo)), [codigo, local])

  if (!local && remoto.carregando) return <Carregando />
  if (!local && remoto.erro) return <ErroCarregamento erro={remoto.erro} aoTentarNovamente={remoto.recarregar} />

  const registro = local ? adaptarLocal(local) : remoto.dados
  if (!registro) {
    return (
      <Vazio titulo={`Registro ${codigo} não encontrado.`} acao={<Link className="font-bold text-verde-texto underline" to="/casos">Voltar aos registros</Link>}>
        Ele não existe ou não está autorizado para o seu perfil.
      </Vazio>
    )
  }

  return <Detalhe registro={registro} ehLocal={Boolean(local)} aoAtualizar={remoto.recarregar} />
}

function adaptarLocal(r) {
  return {
    ...r,
    incident_indicators: [],
    incident_events: [{ id: 1, status: 'registrada', note: 'Registro criado nesta sessão (demonstração).', created_at: r.created_at }],
    evidence_metadata: r.arquivos.map((a, i) => ({
      id: i,
      file_name: a.nome,
      file_type: a.categoria,
      size_bytes: a.tamanho,
      sha256: a.hash,
      processed_at: r.created_at,
    })),
  }
}

function Detalhe({ registro, ehLocal, aoAtualizar }) {
  const { perfil } = useAuth()
  const veRelacoes = podeAcessar(perfil?.role, 'relacoes')
  const [novaSituacao, setNovaSituacao] = useState(registro.status)
  const [salvando, setSalvando] = useState(false)
  const [resposta, setResposta] = useState(null)

  async function aoAlterar() {
    setSalvando(true)
    setResposta(null)
    try {
      const r = await alterarSituacao(registro.code, novaSituacao)
      setResposta({ tipo: r.allowed ? 'sucesso' : 'erro', texto: r.allowed ? 'Situação atualizada e registrada na auditoria.' : `Ação bloqueada pelo controle de acesso: ${r.message} A tentativa foi registrada na auditoria.` })
      if (r.allowed) aoAtualizar()
    } catch (e) {
      setResposta({ tipo: 'erro', texto: e.message })
    } finally {
      setSalvando(false)
    }
  }

  async function aoGerarPdf() {
    // O gerador de PDF só é baixado quando a pessoa pede um relatório.
    const { pdfRegistro } = await import('../utils/pdf.js')
    pdfRegistro(registro)
    if (!ehLocal) registrarEvento('gerar_pdf', registro.code)
  }

  return (
    <>
      <Link to="/casos" className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-verde-texto hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Registros
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold text-verde-texto">{registro.code}</span>
        <EtiquetaRisco risco={registro.risk} />
        {ehLocal ? <Etiqueta cor="cinza">Só nesta sessão</Etiqueta> : <Etiqueta cor="cinza">Fictício</Etiqueta>}
      </div>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{registro.title}</h1>
      <div className="mt-2">
        <Situacao status={registro.status} />
      </div>

      <Cartao className="mt-5 p-5">
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <Info rotulo="Categoria" valor={CATEGORIAS[registro.category]} />
          <Info rotulo="Quando aconteceu" valor={formatarData(registro.occurred_on)} />
          <Info rotulo="Registrado em" valor={formatarDataHora(registro.created_at)} />
        </dl>
        <p className="mt-4 text-texto-2">{registro.summary || 'Sem descrição.'}</p>
      </Cartao>

      {registro.incident_indicators.length > 0 && (
        <>
          <TituloSecao acao={veRelacoes && <Link to="/relacoes" className="text-sm font-bold text-verde-texto hover:underline">Ver relações</Link>}>
            Indicadores
          </TituloSecao>
          <ul className="flex flex-wrap gap-2">
            {registro.incident_indicators.map((i) => (
              <li key={i.id} className="rounded-full bg-white px-3 py-1.5 text-sm shadow-card">
                {i.label}
              </li>
            ))}
          </ul>
        </>
      )}

      <TituloSecao
        acao={
          !ehLocal && (
            <Link to={`/provas?registro=${registro.code}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-verde-texto hover:underline">
              <FileUp className="h-4 w-4" aria-hidden="true" /> Adicionar arquivo
            </Link>
          )
        }
      >
        Arquivos
      </TituloSecao>
      {registro.evidence_metadata.length === 0 ? (
        <Cartao className="p-5 text-sm text-texto-2">Nenhum arquivo neste registro.</Cartao>
      ) : (
        <ul className="space-y-2">
          {registro.evidence_metadata.map((a) => (
            <li key={a.id} className="rounded-2xl bg-white px-5 py-3 text-sm shadow-card">
              <p className="font-bold">{a.file_name}</p>
              <p className="text-texto-2">
                {a.file_type} • {formatarTamanho(a.size_bytes)}
              </p>
              <p className="font-mono text-xs break-all text-texto-2">SHA-256: {a.sha256 ?? 'não se aplica'}</p>
            </li>
          ))}
        </ul>
      )}

      <TituloSecao>
        <span className="inline-flex items-center gap-2">
          <History className="h-5 w-5" aria-hidden="true" /> Histórico
        </span>
      </TituloSecao>
      <ol className="space-y-2 border-l-2 border-menta pl-5">
        {registro.incident_events.map((e) => (
          <li key={e.id} className="text-sm">
            <span className="font-bold">{SITUACOES[e.status]?.rotulo}</span>{' '}
            <span className="text-texto-2">— {formatarDataHora(e.created_at)}</span>
            <p className="text-texto-2">{e.note}</p>
          </li>
        ))}
      </ol>

      {!ehLocal && (
        <>
          <TituloSecao>Atualizar situação</TituloSecao>
          <Cartao className="p-5">
            <Rotulo htmlFor="situacao">Nova situação</Rotulo>
            <div className="flex flex-col gap-3 sm:flex-row">
              <select id="situacao" value={novaSituacao} onChange={(e) => setNovaSituacao(e.target.value)} className={classeCampo}>
                {Object.entries(SITUACOES).map(([valor, s]) => (
                  <option key={valor} value={valor}>
                    {s.rotulo}
                  </option>
                ))}
              </select>
              <BotaoContorno className="sm:w-56" onClick={aoAlterar} disabled={salvando}>
                {salvando ? 'Enviando…' : 'Atualizar'}
              </BotaoContorno>
            </div>
            <p className="mt-2 text-xs text-texto-3">Só investigador e administração podem alterar. O controle de acesso confere o perfil.</p>
            {resposta && <Aviso tipo={resposta.tipo}>{resposta.texto}</Aviso>}
          </Cartao>
        </>
      )}

      <BotaoPrimario className="mt-6" seta={false} icone={Download} onClick={aoGerarPdf}>
        Gerar relatório em PDF
      </BotaoPrimario>

      <Nota>
        {ehLocal
          ? 'Este registro existe só na memória desta aba e será apagado ao sair ou recarregar.'
          : 'Registro fictício de demonstração. O relatório é informativo: não é laudo pericial nem documento oficial.'}
      </Nota>
    </>
  )
}

function Info({ rotulo, valor }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-wide text-texto-3 uppercase">{rotulo}</dt>
      <dd className="font-bold">{valor}</dd>
    </div>
  )
}
