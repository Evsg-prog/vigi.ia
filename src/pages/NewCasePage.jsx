// Tela 08 — Registrar um possível golpe.
// Demonstração segura: o registro fica SÓ na memória desta aba (some ao sair ou recarregar).
// Nada do que é digitado vai ao servidor, ao banco ou a uma IA. Arquivos têm o SHA-256
// calculado no navegador e não são enviados.
import { Plus, Sparkles, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Aviso, BotaoPrimario, Nota, Rotulo, TituloPagina, classeCampo } from '../components/ui.jsx'
import { CATEGORIAS } from '../data/catalog.js'
import { useSessionData } from '../hooks/useSessionData.js'
import { inspecionarArquivo } from '../utils/fileInspector.js'
import { formatarTamanho } from '../utils/format.js'
import { mascararDadosPessoais, mascararNomeArquivo } from '../utils/mask.js'

const EXEMPLO_FICTICIO = {
  category: 'pix',
  title: 'Mensagem falsa sobre meu banco (exemplo)',
  summary:
    'EXEMPLO FICTÍCIO. Recebi um SMS dizendo que minha conta seria bloqueada e pedindo um Pix para liberar o acesso. Não cliquei no link.',
}

// Data local no formato AAAA-MM-DD (o locale sueco usa esse formato).
const hoje = new Date().toLocaleDateString('sv-SE')

export default function NewCasePage() {
  const [parametros] = useSearchParams()
  const { adicionarRegistroLocal } = useSessionData()
  const navegar = useNavigate()
  const seletorArquivo = useRef(null)

  const [form, setForm] = useState({
    category: CATEGORIAS[parametros.get('categoria')] ? parametros.get('categoria') : '',
    occurred_on: '',
    title: '',
    summary: '',
  })
  const [arquivos, setArquivos] = useState([])
  const [processandoArquivo, setProcessandoArquivo] = useState(false)
  const [erros, setErros] = useState({})
  const origem = parametros.get('origem')
  const riscoSugerido = ['baixo', 'medio', 'alto', 'critico'].includes(parametros.get('risco')) ? parametros.get('risco') : 'medio'

  function alterar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
    setErros((e) => ({ ...e, [campo]: undefined }))
  }

  async function aoEscolherArquivos(evento) {
    const lista = [...evento.target.files]
    evento.target.value = ''
    setProcessandoArquivo(true)
    const processados = []
    for (const arquivo of lista.slice(0, 5)) {
      const r = await inspecionarArquivo(arquivo)
      processados.push({ nome: mascararNomeArquivo(r.nome), tamanho: r.tamanho, categoria: r.categoria, hash: r.hash })
    }
    setArquivos((atuais) => [...atuais, ...processados].slice(0, 5))
    setProcessandoArquivo(false)
  }

  function validar() {
    const novos = {}
    if (!form.category) novos.category = 'Escolha o tipo de situação.'
    if (!form.occurred_on) novos.occurred_on = 'Informe quando aconteceu.'
    else if (form.occurred_on > hoje) novos.occurred_on = 'A data não pode estar no futuro.'
    if (form.title.trim().length < 5) novos.title = 'Escreva um título com pelo menos 5 caracteres.'
    setErros(novos)
    return Object.keys(novos).length === 0
  }

  function aoSalvar(evento) {
    evento.preventDefault()
    if (!validar()) return
    // Mesmo na memória, dados pessoais digitados são ocultados.
    const codigo = adicionarRegistroLocal({
      category: form.category,
      occurred_on: form.occurred_on,
      title: mascararDadosPessoais(form.title.trim()).texto.slice(0, 120),
      summary: mascararDadosPessoais(form.summary.trim()).texto.slice(0, 600),
      risk: riscoSugerido,
      status: 'registrada',
      origem,
      arquivos,
    })
    navegar(`/casos/${codigo}`, { replace: true })
  }

  return (
    <>
      <TituloPagina titulo="Registrar um possível golpe" subtitulo="Conte o que aconteceu. Você pode completar os dados depois." />

      {origem && <Aviso tipo="info">Registro a partir da análise {origem}. A categoria foi sugerida pelos sinais encontrados.</Aviso>}

      <button
        type="button"
        onClick={() => setForm((f) => ({ ...f, ...EXEMPLO_FICTICIO, occurred_on: hoje }))}
        className="mb-5 inline-flex items-center gap-2 rounded-full bg-menta px-4 py-2 text-sm font-bold text-verde-texto hover:brightness-95"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" /> Preencher com exemplo fictício
      </button>

      <form onSubmit={aoSalvar} noValidate className="space-y-5">
        <Campo id="category" rotulo="Tipo de situação" erro={erros.category}>
          <select id="category" value={form.category} onChange={(e) => alterar('category', e.target.value)} className={classeCampo}>
            <option value="">Escolha: Pix, link falso, conta invadida...</option>
            {Object.entries(CATEGORIAS).map(([valor, rotulo]) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </select>
        </Campo>

        <Campo id="occurred_on" rotulo="Quando aconteceu?" erro={erros.occurred_on}>
          <input
            id="occurred_on"
            type="date"
            max={hoje}
            value={form.occurred_on}
            onChange={(e) => alterar('occurred_on', e.target.value)}
            className={classeCampo}
          />
        </Campo>

        <Campo id="title" rotulo="Título" erro={erros.title}>
          <input
            id="title"
            type="text"
            maxLength={120}
            autoComplete="off"
            placeholder="Ex.: Mensagem falsa sobre meu banco"
            value={form.title}
            onChange={(e) => alterar('title', e.target.value)}
            className={classeCampo}
          />
        </Campo>

        <Campo id="summary" rotulo="O que aconteceu?">
          <textarea
            id="summary"
            rows={6}
            maxLength={600}
            autoComplete="off"
            spellCheck={false}
            placeholder="Descreva como recebeu o contato, o que foi pedido e o que aconteceu depois."
            value={form.summary}
            onChange={(e) => alterar('summary', e.target.value)}
            className={`${classeCampo} resize-y`}
          />
        </Campo>

        <div>
          <Rotulo htmlFor="anexos">Anexar imagens ou documentos (opcional)</Rotulo>
          <input id="anexos" ref={seletorArquivo} type="file" multiple className="sr-only" onChange={aoEscolherArquivos} />
          <button
            type="button"
            onClick={() => seletorArquivo.current?.click()}
            disabled={processandoArquivo || arquivos.length >= 5}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-verde bg-menta py-5 text-lg font-bold text-verde-escuro hover:brightness-95 disabled:opacity-60"
          >
            <Plus className="h-5 w-5" aria-hidden="true" /> {processandoArquivo ? 'Calculando SHA-256…' : 'Adicionar arquivo'}
          </button>
          {arquivos.length > 0 && (
            <ul className="mt-3 space-y-2">
              {arquivos.map((a, i) => (
                <li key={`${a.nome}-${i}`} className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-2 text-sm shadow-card">
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{a.nome}</span>
                    <span className="block truncate font-mono text-xs text-texto-2">
                      {formatarTamanho(a.tamanho)} • SHA-256 {a.hash ? `${a.hash.slice(0, 16)}…` : 'não calculado'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setArquivos((lista) => lista.filter((_, j) => j !== i))}
                    className="rounded-full p-1 text-texto-2 hover:bg-fundo"
                    aria-label={`Remover ${a.nome}`}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <BotaoPrimario type="submit" seta={false}>
          Salvar registro
        </BotaoPrimario>
      </form>

      <p className="mt-4 text-center text-sm text-texto-3">Não informe senhas ou números completos de cartão.</p>
      <Nota titulo="Registro de demonstração">
        Este registro fica só nesta aba e é apagado ao sair ou recarregar a página. Nada é enviado ao servidor, ao banco de
        dados ou a uma IA. Os arquivos não saem do seu aparelho: guardamos apenas nome, tamanho e código SHA-256.
      </Nota>
    </>
  )
}

function Campo({ id, rotulo, erro, children }) {
  return (
    <div>
      <Rotulo htmlFor={id}>{rotulo}</Rotulo>
      {children}
      {erro && (
        <p className="mt-1.5 text-sm font-medium text-vermelho" role="alert">
          {erro}
        </p>
      )}
    </div>
  )
}
