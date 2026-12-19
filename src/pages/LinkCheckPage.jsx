// Tela 04 — Verificar um link. Análise 100% local: o endereço não é aberto nem enviado.
import { Link2 } from 'lucide-react'
import { useState } from 'react'
import { Aviso, BotaoPrimario, ListaVerificacao, Nota, Rotulo, TituloPagina, TituloSecao, classeCampo } from '../components/ui.jsx'
import { useAnalysis } from '../hooks/useAnalysis.js'
import { analisarUrl } from '../utils/urlAnalyzer.js'

const OBSERVACOES = [
  { titulo: 'Endereço e domínio', explicacao: 'Se o nome do site parece imitar outro conhecido.' },
  { titulo: 'Sinais de phishing', explicacao: 'Características comuns de páginas falsas.' },
  { titulo: 'Formato do link', explicacao: 'Endereços estranhos, encurtados ou inconsistentes.' },
]

export default function LinkCheckPage() {
  const [endereco, setEndereco] = useState('')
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
    setEndereco('')
    await concluir({
      tipo: 'link',
      risco: resultado.risco,
      sinais: resultado.sinais,
      detalhes: { dominio: resultado.host, marca: resultado.marca },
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
          endereço não é guardado.
        </span>
      </Nota>
    </>
  )
}
