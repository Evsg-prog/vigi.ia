// Tela 06 — Resultado da verificação.
// Mostra o resultado desta sessão (memória) ou, com ?analise=ANL-xxxx, uma análise do histórico.
import { Check } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { CartaoRisco } from '../components/risk.jsx'
import { Aviso, BotaoPrimario, Cartao, Carregando, ErroCarregamento, LinkSeta, ListaVerificacao, Nota, TituloPagina, TituloSecao, Vazio } from '../components/ui.jsx'
import { SINAIS } from '../data/signals.js'
import { useAsync } from '../hooks/useAsync.js'
import { useSessionData } from '../hooks/useSessionData.js'
import { supabase, verificar } from '../lib/supabase.js'
import { formatarDataHora } from '../utils/format.js'
import { ROTULOS_MASCARA } from '../utils/mask.js'
import { categoriaSugerida, recomendacoesPara } from '../utils/recommendations.js'

const TIPOS = { link: 'Link', mensagem: 'Mensagem', arquivo: 'Arquivo' }

async function buscarAnalisePorCodigo(codigo) {
  if (!codigo) return null
  const resultado = await supabase.from('analyses').select('code, kind, risk, signals, created_at').eq('code', codigo).maybeSingle()
  const dados = verificar(resultado, 'Não foi possível carregar a análise.')
  return dados && { tipo: dados.kind, risco: dados.risk, sinais: dados.signals, codigo: dados.code, criadoEm: dados.created_at, detalhes: {}, doHistorico: true }
}

export default function ResultPage() {
  const [parametros] = useSearchParams()
  const codigoHistorico = parametros.get('analise')
  const { ultimoResultado } = useSessionData()
  const historico = useAsync(() => buscarAnalisePorCodigo(codigoHistorico), [codigoHistorico])
  const navegar = useNavigate()

  if (codigoHistorico && historico.carregando) return <Carregando />
  if (codigoHistorico && historico.erro) return <ErroCarregamento erro={historico.erro} aoTentarNovamente={historico.recarregar} />

  const resultado = codigoHistorico ? historico.dados : ultimoResultado

  if (!resultado) {
    return (
      <>
        <TituloPagina titulo="Resultado da verificação" subtitulo="Veja os sinais encontrados e saiba como agir." />
        <Vazio
          titulo={codigoHistorico ? 'Análise não encontrada para o seu perfil.' : 'Nenhuma verificação nesta sessão.'}
          acao={<LinkSeta to="/analisar">Começar verificação</LinkSeta>}
        >
          Os resultados ficam só na memória desta aba e somem ao sair.
        </Vazio>
      </>
    )
  }

  const alertas = resultado.sinais.filter((c) => !SINAIS[c]?.positivo).map((c) => SINAIS[c])
  const positivos = resultado.sinais.filter((c) => SINAIS[c]?.positivo).map((c) => SINAIS[c])
  const recomendacoes = recomendacoesPara(resultado.sinais, resultado.tipo)
  const { detalhes } = resultado

  function registrar() {
    const busca = new URLSearchParams({
      categoria: categoriaSugerida(resultado.tipo, resultado.sinais),
      risco: resultado.risco,
      ...(resultado.codigo ? { origem: resultado.codigo } : {}),
    })
    navegar(`/casos/novo?${busca}`)
  }

  return (
    <>
      <TituloPagina titulo="Resultado da verificação" subtitulo="Veja os sinais encontrados e saiba como agir." />
      <CartaoRisco risco={resultado.risco} />

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 rounded-2xl bg-white/70 px-5 py-3 text-sm text-texto-2 sm:grid-cols-4">
        <div>
          <dt className="text-xs uppercase">Análise</dt>
          <dd className="font-bold text-texto">{resultado.codigo ?? 'não registrada'}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase">Tipo</dt>
          <dd className="font-bold text-texto">{TIPOS[resultado.tipo]}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-xs uppercase">Data e hora</dt>
          <dd className="font-bold text-texto">{formatarDataHora(resultado.criadoEm)}</dd>
        </div>
        {detalhes?.dominio && (
          <div className="col-span-2 sm:col-span-4">
            <dt className="text-xs uppercase">Domínio lido (não foi aberto)</dt>
            <dd className="font-mono break-all text-texto">{detalhes.dominio}</dd>
          </div>
        )}
      </dl>

      {detalhes?.totalOcultados > 0 && (
        <Aviso tipo="info">
          Ocultamos antes da análise:{' '}
          {Object.entries(detalhes.ocultados)
            .map(([tipo, n]) => `${n} ${ROTULOS_MASCARA[tipo]}`)
            .join(', ')}
          . O texto original já foi apagado.
        </Aviso>
      )}
      {resultado.avisoRegistro && <Aviso tipo="erro">{resultado.avisoRegistro}</Aviso>}

      <TituloSecao>Por que recebeu esse alerta?</TituloSecao>
      {alertas.length > 0 ? (
        <ListaVerificacao itens={alertas} icone={Check} cor="vermelho" />
      ) : (
        <Cartao className="p-5 text-texto-2">
          Nenhum sinal de alerta foi encontrado pelas regras do VIGIA. Isso não garante que o conteúdo seja seguro.
        </Cartao>
      )}
      {positivos.length > 0 && (
        <div className="mt-3">
          <ListaVerificacao itens={positivos} icone={Check} cor="menta" />
        </div>
      )}

      <TituloSecao>O que recomendamos</TituloSecao>
      <ListaVerificacao itens={recomendacoes} icone="!" cor="laranja" />

      <BotaoPrimario className="mt-6" onClick={registrar}>
        Registrar possível golpe
      </BotaoPrimario>

      <Nota>
        Esta avaliação é indicativa e foi feita por regras automáticas no seu aparelho. Ela não comprova fraude ou crime.
        {resultado.doHistorico && ' Este resultado vem do histórico: só o tipo, o risco e os sinais foram guardados, nunca o conteúdo.'}
      </Nota>
    </>
  )
}
