// Tela 04 — Verificar um link. Análise 100% local: o endereço não é aberto, seguido nem enviado.
// Opcionalmente, a pessoa pode colar o código da página para avaliar formulários e scripts.
// Esse código é lido como texto (nada é executado) e é apagado ao terminar.
import { ChevronDown, Link2 } from 'lucide-react'
import { useState } from 'react'
import { Aviso, BotaoPrimario, ListaVerificacao, Nota, Rotulo, TituloPagina, TituloSecao, classeCampo } from '../components/ui.jsx'
import { avaliarRisco } from '../data/signals.js'
import { useAnalysis } from '../hooks/useAnalysis.js'
import { analisarConteudoPagina } from '../utils/pageContentAnalyzer.js'
import { analisarUrl } from '../utils/urlAnalyzer.js'

const OBSERVACOES = [
  { titulo: 'Domínio e marcas', explicacao: 'Imitação de bancos e empresas, letras trocadas e alfabetos diferentes.' },
  { titulo: 'Estrutura do endereço', explicacao: 'Encurtadores, IP no lugar do nome, subdomínios, "@" e caracteres codificados.' },
  { titulo: 'Redirecionamentos', explicacao: 'Outros links escondidos dentro do endereço, inclusive em cadeia.' },
  { titulo: 'Conteúdo da página (opcional)', explicacao: 'Formulários de senha, CPF ou cartão, scripts suspeitos e login falso, se você colar o código.' },
]

export default function LinkCheckPage() {
  const [endereco, setEndereco] = useState('')
  const [codigoPagina, setCodigoPagina] = useState('')
  const [mostrarConteudo, setMostrarConteudo] = useState(false)
  const [erro, setErro] = useState('')
  const { concluir, processando } = useAnalysis()

  async function aoVerificar(evento) {
    evento.preventDefault()
    const resultado = analisarUrl(endereco)
    if (!resultado.valido) {
      setErro('Isso não parece um endereço de site. Exemplo: https://exemplo.com/pagina')
      return
    }
    setErro('')

    let sinais = resultado.sinais
    let conteudo = null
    if (codigoPagina.trim()) {
      conteudo = analisarConteudoPagina(codigoPagina, { host: resultado.host })
      sinais = [...new Set([...sinais, ...conteudo.sinais])]
      // Com problemas no conteúdo, o domínio deixa de ser apresentado como "oficial e sem sinais".
      if (conteudo.sinais.length > 0) sinais = sinais.filter((c) => c !== 'dominio_conhecido')
    }
    const { risco, pontuacao } = avaliarRisco(sinais)

    // Apaga o que foi digitado assim que a análise termina.
    setEndereco('')
    setCodigoPagina('')
    await concluir({
      tipo: 'link',
      risco,
      pontuacao,
      sinais,
      detalhes: {
        dominio: resultado.host,
        marca: resultado.marca,
        redirecionaPara: resultado.redirecionaPara,
        conteudoAnalisado: Boolean(conteudo),
        conteudo: conteudo && { ...conteudo.detalhes, dadosOcultados: conteudo.dadosOcultados, cortado: conteudo.cortado },
      },
    })
  }

  return (
    <>
      <TituloPagina titulo="Verificar um link" subtitulo="Cole o endereço recebido. Não abra o link para fazer a verificação." />

      <form onSubmit={aoVerificar} noValidate>
        <Rotulo htmlFor="endereco">Endereço do site</Rotulo>
        <div className="relative">
          <Link2 className="absolute top-1/2 left-6 h-5 w-5 -translate-y-1/2 text-verde" aria-hidden="true" />
          <input
            id="endereco"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="https://exemplo.com/validar"
            value={endereco}
            onChange={(e) => setEndereco(e.target.value)}
            className={`${classeCampo} py-7 pl-16 text-lg`}
            aria-describedby="aviso-link"
          />
        </div>

        <button
          type="button"
          onClick={() => setMostrarConteudo((v) => !v)}
          aria-expanded={mostrarConteudo}
          aria-controls="bloco-conteudo"
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-verde-texto hover:underline"
        >
          <ChevronDown className={`h-4 w-4 transition ${mostrarConteudo ? 'rotate-180' : ''}`} aria-hidden="true" />
          Tenho o código da página (opcional)
        </button>
        {mostrarConteudo && (
          <div id="bloco-conteudo" className="aparecer mt-2">
            <Rotulo htmlFor="codigo-pagina">Código da página (HTML)</Rotulo>
            <textarea
              id="codigo-pagina"
              rows={6}
              value={codigoPagina}
              onChange={(e) => setCodigoPagina(e.target.value)}
              placeholder="Cole aqui o código-fonte salvo da página ou o HTML do e-mail recebido."
              autoComplete="off"
              spellCheck={false}
              className={`${classeCampo} font-mono text-sm`}
              aria-describedby="aviso-conteudo"
            />
            <p id="aviso-conteudo" className="mt-2 text-xs text-texto-3">
              O VIGIA lê esse código como texto: não executa scripts, não carrega imagens e não acessa o site. CPF, telefone,
              e-mail e chave Pix são ocultados antes da leitura, e o código é apagado ao terminar. Não abra o link só para
              copiar o código.
            </p>
          </div>
        )}

        {erro && <Aviso tipo="erro">{erro}</Aviso>}
        <BotaoPrimario type="submit" carregando={processando} className="mt-6">
          Verificar endereço
        </BotaoPrimario>
      </form>

      <TituloSecao>O que vamos observar</TituloSecao>
      <ListaVerificacao itens={OBSERVACOES} />

      <Nota titulo="Sua segurança vem primeiro">
        <span id="aviso-link">
          O VIGIA não abre o endereço enviado. A verificação acontece no seu aparelho, lendo apenas o texto do link, e o
          endereço não é guardado. Sem o código da página, a análise fica limitada à estrutura do endereço. A idade do
          domínio e listas de reputação não são consultadas, porque esta demonstração não usa serviços externos.
        </span>
      </Nota>
    </>
  )
}
