// Tela 05 — Analisar uma mensagem. O texto é mascarado e analisado só no navegador.
// Ele não é enviado ao servidor, ao banco ou a nenhuma IA, e é apagado ao terminar.
import { useState } from 'react'
import { Aviso, BotaoPrimario, ListaVerificacao, Nota, Rotulo, TituloPagina, TituloSecao } from '../components/ui.jsx'
import { useAnalysis } from '../hooks/useAnalysis.js'
import { analisarMensagem } from '../utils/messageAnalyzer.js'

const EXEMPLO =
  'ATENÇÃO: sua conta será bloqueada em 30 minutos. Confirme seus dados e faça uma transferência para liberar o acesso.'

const PROCURA = [
  { titulo: 'Pressa para agir', explicacao: 'Mensagens que tentam fazer você decidir sem pensar.' },
  { titulo: 'Pedidos de dinheiro', explicacao: 'Solicitações de Pix ou transferências inesperadas.' },
  { titulo: 'Dados pessoais', explicacao: 'Pedidos de senhas, códigos ou informações privadas.' },
]

export default function MessageCheckPage() {
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')
  const { concluir, processando } = useAnalysis()

  // O texto vive só neste estado: ao sair da tela ele é descartado junto com o componente.

  async function aoAnalisar(evento) {
    evento.preventDefault()
    if (texto.trim().length < 10) {
      setErro('Cole uma mensagem com pelo menos algumas palavras.')
      return
    }
    setErro('')
    const resultado = analisarMensagem(texto)
    setTexto('') // apaga o original assim que a análise termina
    await concluir({
      tipo: 'mensagem',
      risco: resultado.risco,
      pontuacao: resultado.pontuacao,
      sinais: resultado.sinais,
      detalhes: { ocultados: resultado.ocultados, totalOcultados: resultado.totalOcultados, links: resultado.linksEncontrados },
    })
  }

  return (
    <>
      <TituloPagina titulo="Analisar uma mensagem" subtitulo="Cole aqui o texto que parece estranho ou suspeito." />

      <form onSubmit={aoAnalisar} noValidate>
        <Rotulo htmlFor="mensagem">Mensagem recebida</Rotulo>
        <div className="rounded-3xl border border-borda bg-white p-5 shadow-card focus-within:border-verde focus-within:ring-2 focus-within:ring-verde/30">
          <textarea
            id="mensagem"
            rows={5}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={EXEMPLO}
            autoComplete="off"
            spellCheck={false}
            className="w-full resize-y bg-transparent text-lg text-texto placeholder:text-texto/70 focus:outline-none"
            aria-describedby="aviso-privacidade"
          />
          {!texto && (
            <button
              type="button"
              onClick={() => setTexto(EXEMPLO)}
              className="mt-2 rounded-full bg-nota px-3 py-1 text-[0.68rem] font-bold tracking-[0.1em] text-texto-2 uppercase hover:bg-menta"
              title="Preencher com o exemplo ilustrativo"
            >
              Exemplo ilustrativo
            </button>
          )}
        </div>
        {erro && <Aviso tipo="erro">{erro}</Aviso>}
        <BotaoPrimario type="submit" carregando={processando} className="mt-6">
          Analisar mensagem
        </BotaoPrimario>
      </form>

      <TituloSecao>O que o VIGIA procura?</TituloSecao>
      <ListaVerificacao itens={PROCURA} />

      <Nota>
        <span id="aviso-privacidade">
          Apague nomes, telefones, senhas e outros dados pessoais antes de colar a mensagem. A análise acontece só no seu
          aparelho: o VIGIA oculta CPF, telefone, e-mail e chave Pix automaticamente, não envia o texto a nenhum servidor ou
          IA e apaga o conteúdo ao terminar.
        </span>
      </Nota>
    </>
  )
}
