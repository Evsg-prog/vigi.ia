// Tela 09 — Arquivos do seu registro (provas).
// O arquivo é lido SÓ no navegador: calculamos o SHA-256 (Web Crypto) e conferimos
// o tipo. Ele nunca é enviado; ao banco vão só nome mascarado, tipo, tamanho e hash.
import { Check, Copy, FileSearch, FileText, Image, ScrollText, Upload } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { EtiquetaRisco } from '../components/risk.jsx'
import { Aviso, BotaoContorno, BotaoPrimario, BlocoIcone, Cartao, Carregando, ErroCarregamento, Etiqueta, Nota, Rotulo, TituloPagina, TituloSecao, classeCampo } from '../components/ui.jsx'
import { SINAIS } from '../data/signals.js'
import { useAnalysis } from '../hooks/useAnalysis.js'
import { useAsync } from '../hooks/useAsync.js'
import { salvarMetadados, listarArquivos } from '../services/evidence.js'
import { listarOcorrencias } from '../services/incidents.js'
import { inspecionarArquivo, sha256Hex } from '../utils/fileInspector.js'
import { formatarDataHora, formatarTamanho } from '../utils/format.js'

const ICONES = {
  imagem: { icone: Image, cor: 'azul', rotulo: 'Imagem' },
  documento: { icone: FileText, cor: 'vermelho', rotulo: 'Documento' },
  texto: { icone: ScrollText, cor: 'laranja', rotulo: 'Texto' },
  outro: { icone: FileText, cor: 'menta', rotulo: 'Arquivo' },
}

export default function EvidencePage() {
  const [parametros, setParametros] = useSearchParams()
  const registros = useAsync(listarOcorrencias, [])
  const seletor = useRef(null)
  const { concluir, processando: abrindoAnalise } = useAnalysis()

  const [processando, setProcessando] = useState(false)
  const [inspecao, setInspecao] = useState(null)
  const [mensagem, setMensagem] = useState(null)
  const [salvando, setSalvando] = useState(false)

  const codigoSelecionado = useMemo(() => {
    const lista = registros.dados ?? []
    const pedido = parametros.get('registro')
    if (pedido && lista.some((r) => r.code === pedido)) return pedido
    return lista.find((r) => r.code === 'OC-0024')?.code ?? lista[0]?.code ?? null
  }, [registros.dados, parametros])

  const registroAtual = registros.dados?.find((r) => r.code === codigoSelecionado)
  const arquivos = useAsync(() => (registroAtual ? listarArquivos(registroAtual.id) : Promise.resolve([])), [registroAtual?.id])

  async function aoEscolher(evento) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!arquivo) return
    setMensagem(null)
    setProcessando(true)
    try {
      setInspecao(await inspecionarArquivo(arquivo))
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível ler o arquivo neste navegador.' })
    } finally {
      setProcessando(false)
    }
  }

  async function aoGuardar() {
    if (!inspecao?.hash || !codigoSelecionado) return
    setSalvando(true)
    try {
      const id = await salvarMetadados(codigoSelecionado, inspecao)
      if (id === null) {
        setMensagem({ tipo: 'erro', texto: 'Ação recusada: seu perfil não pode anexar a este registro. A tentativa foi auditada.' })
      } else {
        setMensagem({ tipo: 'sucesso', texto: `Metadados guardados no ${codigoSelecionado}. O arquivo continua só no seu aparelho.` })
        setInspecao(null)
        arquivos.recarregar()
      }
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message })
    } finally {
      setSalvando(false)
    }
  }

  function aoVerAnalise() {
    concluir({ tipo: 'arquivo', risco: inspecao.risco, sinais: inspecao.sinais, detalhes: { tipoReal: inspecao.tipoReal } })
  }

  return (
    <>
      <TituloPagina titulo="Arquivos do seu registro" subtitulo="Guarde imagens, documentos e informações relacionadas." />

      {parametros.get('verificar') && !inspecao && (
        <Aviso tipo="info">Escolha o arquivo que deseja verificar. Ele é lido só no seu aparelho.</Aviso>
      )}

      <section className="relative mt-2 flex items-center gap-5 rounded-3xl border-2 border-dashed border-verde bg-menta p-6">
        <div className="flex-1">
          <h2 className="text-2xl font-bold">Adicionar um arquivo</h2>
          <p className="mt-1 text-texto-2">Escolha uma captura de tela ou documento. Calculamos o código SHA-256 sem enviar o arquivo.</p>
          <input ref={seletor} id="arquivo" type="file" className="sr-only" onChange={aoEscolher} />
          <button
            type="button"
            onClick={() => seletor.current?.click()}
            disabled={processando}
            className="gradiente-verde mt-4 rounded-2xl px-8 py-3.5 font-bold text-white shadow-botao hover:brightness-110 disabled:opacity-60"
          >
            {processando ? 'Calculando…' : 'Selecionar arquivo'}
          </button>
        </div>
        <span className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white text-verde sm:inline-flex">
          <Upload className="h-9 w-9" aria-hidden="true" />
        </span>
      </section>

      {mensagem && <Aviso tipo={mensagem.tipo}>{mensagem.texto}</Aviso>}

      {inspecao && (
        <Cartao className="aparecer mt-5 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-lg font-bold">{inspecao.nome}</p>
              <p className="text-sm text-texto-2">
                {formatarTamanho(inspecao.tamanho)} • conteúdo detectado: {inspecao.tipoReal ?? 'não identificado'}
              </p>
            </div>
            <EtiquetaRisco risco={inspecao.risco} />
          </div>
          <p className="mt-3 text-xs font-bold tracking-wide text-texto-3 uppercase">SHA-256</p>
          <p className="font-mono text-sm break-all">{inspecao.hash ?? 'Arquivo grande demais para calcular no navegador.'}</p>
          {inspecao.sinais.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              {inspecao.sinais.map((s) => (
                <li key={s}>
                  <strong>{SINAIS[s].titulo}:</strong> <span className="text-texto-2">{SINAIS[s].explicacao}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <BotaoPrimario seta={false} onClick={aoGuardar} carregando={salvando} disabled={!inspecao.hash || !codigoSelecionado} className="!min-h-12 !text-base">
              Guardar no {codigoSelecionado ?? 'registro'}
            </BotaoPrimario>
            <BotaoContorno onClick={aoVerAnalise} disabled={abrindoAnalise} className="!min-h-12 !text-base">
              <FileSearch className="h-5 w-5" aria-hidden="true" /> Ver análise completa
            </BotaoContorno>
          </div>
        </Cartao>
      )}

      <TituloSecao>Arquivos neste registro</TituloSecao>
      {registros.carregando && <Carregando />}
      {registros.erro && <ErroCarregamento erro={registros.erro} aoTentarNovamente={registros.recarregar} />}
      {registros.dados && registros.dados.length === 0 && (
        <Cartao className="p-5 text-sm text-texto-2">Nenhum registro de demonstração disponível para o seu perfil.</Cartao>
      )}
      {registros.dados && registros.dados.length > 0 && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Rotulo htmlFor="registro">Registro</Rotulo>
            <select
              id="registro"
              value={codigoSelecionado ?? ''}
              onChange={(e) => setParametros({ registro: e.target.value })}
              className={`${classeCampo} !w-auto !rounded-full !py-1.5 !text-sm font-bold`}
            >
              {registros.dados.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.code}
                </option>
              ))}
            </select>
            <Link to={`/casos/${codigoSelecionado}`} className="text-sm font-bold text-verde-texto hover:underline">
              Abrir registro
            </Link>
          </div>

          {arquivos.carregando && <Carregando />}
          {arquivos.erro && <ErroCarregamento erro={arquivos.erro} aoTentarNovamente={arquivos.recarregar} />}
          {arquivos.dados?.length === 0 && <Cartao className="p-5 text-sm text-texto-2">Nenhum arquivo neste registro ainda.</Cartao>}
          <ul className="grid gap-4 lg:grid-cols-2">
            {arquivos.dados?.map((a) => (
              <ItemArquivo key={a.id} arquivo={a} />
            ))}
          </ul>
        </>
      )}

      <Nota>O arquivo original deve ser preservado. O código SHA-256 ajuda a conferir se ele foi alterado, mas não comprova autenticidade, autoria ou origem.</Nota>
    </>
  )
}

/** Um arquivo da lista, com conferência de integridade (compara o hash). */
function ItemArquivo({ arquivo }) {
  const estilo = ICONES[arquivo.file_type] ?? ICONES.outro
  const [aberto, setAberto] = useState(false)
  const [conferencia, setConferencia] = useState(null)
  const [copiado, setCopiado] = useState(false)
  const seletor = useRef(null)

  async function aoConferir(evento) {
    const escolhido = evento.target.files?.[0]
    evento.target.value = ''
    if (!escolhido) return
    setConferencia('calculando')
    const hash = await sha256Hex(await escolhido.arrayBuffer())
    setConferencia(hash === arquivo.sha256 ? 'igual' : 'diferente')
  }

  async function aoCopiar() {
    await navigator.clipboard.writeText(arquivo.sha256)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 1500)
  }

  return (
    <li>
      <Cartao className="p-5">
        <button type="button" onClick={() => setAberto((v) => !v)} className="flex w-full items-center gap-4 text-left" aria-expanded={aberto}>
          <BlocoIcone icone={estilo.icone} cor={estilo.cor} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-lg font-bold">{arquivo.file_name}</span>
            <span className="block text-sm text-texto-2">
              {estilo.rotulo} • {arquivo.note ?? formatarTamanho(arquivo.size_bytes)}
            </span>
          </span>
          <span className="flex flex-col items-end gap-1 self-start">
            {arquivo.sha256 ? <Etiqueta>SHA-256</Etiqueta> : <Etiqueta cor="cinza">Texto</Etiqueta>}
            {arquivo.is_demo && <Etiqueta cor="cinza">Fictício</Etiqueta>}
          </span>
        </button>

        {aberto && (
          <div className="aparecer mt-4 border-t border-borda pt-3 text-sm">
            <p className="text-texto-2">Processado em {formatarDataHora(arquivo.processed_at)}</p>
            {arquivo.sha256 ? (
              <>
                <p className="mt-2 font-mono text-xs break-all">{arquivo.sha256}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button type="button" onClick={aoCopiar} className="inline-flex items-center gap-1.5 font-bold text-verde-texto hover:underline">
                    {copiado ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    {copiado ? 'Copiado' : 'Copiar código'}
                  </button>
                  <input ref={seletor} type="file" className="sr-only" onChange={aoConferir} aria-label={`Conferir ${arquivo.file_name}`} />
                  <button type="button" onClick={() => seletor.current?.click()} className="font-bold text-verde-texto hover:underline">
                    Conferir se um arquivo é o mesmo
                  </button>
                </div>
                {conferencia === 'calculando' && <p className="mt-2 text-texto-2">Calculando…</p>}
                {conferencia === 'igual' && <Aviso>O código é igual: o arquivo não foi alterado desde o registro.</Aviso>}
                {conferencia === 'diferente' && <Aviso tipo="erro">O código é diferente: não é o mesmo arquivo ou ele foi alterado.</Aviso>}
              </>
            ) : (
              <p className="mt-2 text-texto-2">Registrado manualmente, sem código de integridade.</p>
            )}
          </div>
        )}
      </Cartao>
    </li>
  )
}
