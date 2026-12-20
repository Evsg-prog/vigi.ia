// Tela 06 — Resultado da verificação.
// Mostra o resultado desta sessão (memória) ou, com ?analise=ANL-xxxx, uma análise do histórico.
// Transparência: nível, pontuação, indicadores com gravidade, motivos, ameaças,
// o que NÃO foi verificado e as recomendações (em casos graves de mensagem, a polícia por último).
import { Check, Siren } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { LinkOficial } from '../components/OfficialLink.jsx'
import { CartaoRisco } from '../components/risk.jsx'
import { Aviso, BotaoPrimario, Cartao, Carregando, ErroCarregamento, Etiqueta, LinkSeta, ListaVerificacao, Nota, TituloPagina, TituloSecao, Vazio } from '../components/ui.jsx'
import { GRAVIDADES, SINAIS, ameacasPara, calcularPontuacao, motivosDaClassificacao } from '../data/signals.js'
import { useAsync } from '../hooks/useAsync.js'
import { useSessionData } from '../hooks/useSessionData.js'
import { buscarAnalisePorCodigo } from '../services/analyses.js'
import { formatarDataHora } from '../utils/format.js'
import { ROTULOS_MASCARA } from '../utils/mask.js'
import { categoriaSugerida, recomendacoesPara } from '../utils/recommendations.js'

const TIPOS = { link: 'Link', mensagem: 'Mensagem', arquivo: 'Arquivo' }
const GRUPOS = { endereco: 'Estrutura do endereço', conteudo: 'Conteúdo da página', mensagem: 'Mensagem', arquivo: 'Arquivo' }
const ORDEM_GRAVIDADE = { alta: 0, media: 1, baixa: 2 }

// O que a verificação de links não consegue saber sem serviços externos ou sem o código da página.
const NAO_VERIFICADO_LINK = [
  { titulo: 'Idade do domínio', explicacao: 'Não há fonte de consulta configurada nesta demonstração (ex.: RDAP/WHOIS).' },
  { titulo: 'Listas de reputação', explicacao: 'O endereço não foi enviado a serviços de reputação. Isso exigiria um servidor com chave própria.' },
  { titulo: 'Destino real de encurtadores e redirecionamentos', explicacao: 'O VIGIA não segue o link. Só redirecionamentos escritos no próprio endereço são lidos.' },
]
const NAO_VERIFICADO_CONTEUDO = {
  titulo: 'Conteúdo da página',
  explicacao: 'Formulários, scripts, login falso, anúncios e links internos não foram avaliados porque o código da página não foi informado.',
}

async function carregarDoHistorico(codigo) {
  const dados = await buscarAnalisePorCodigo(codigo)
  return (
    dados && {
      tipo: dados.kind,
      risco: dados.risk,
      sinais: dados.signals,
      pontuacao: dados.score ?? calcularPontuacao(dados.signals),
      codigo: dados.code,
      criadoEm: dados.created_at,
      detalhes: {},
      doHistorico: true,
    }
  )
}

export default function ResultPage() {
  const [parametros] = useSearchParams()
  const codigoHistorico = parametros.get('analise')
  const { ultimoResultado } = useSessionData()
  const historico = useAsync(() => (codigoHistorico ? carregarDoHistorico(codigoHistorico) : Promise.resolve(null)), [codigoHistorico])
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

  const { detalhes = {}, tipo, risco, sinais } = resultado
  const pontuacao = resultado.pontuacao ?? calcularPontuacao(sinais)
  const alertas = sinais.filter((c) => SINAIS[c] && !SINAIS[c].positivo).sort((a, b) => ORDEM_GRAVIDADE[SINAIS[a].gravidade] - ORDEM_GRAVIDADE[SINAIS[b].gravidade] || SINAIS[b].pontos - SINAIS[a].pontos)
  const positivos = sinais.filter((c) => SINAIS[c]?.positivo).map((c) => SINAIS[c])
  const conteudoAnalisado = detalhes.conteudoAnalisado ?? sinais.some((c) => SINAIS[c]?.grupo === 'conteudo')
  const recomendacoes = recomendacoesPara(sinais, tipo, { risco, conteudoAnalisado })
  const ameacas = ameacasPara(alertas)
  const motivos = motivosDaClassificacao({ risco, sinais, pontuacao })
  const titulo = tipo === 'link' && risco === 'critico' ? 'Fortes indícios de página fraudulenta' : undefined

  function registrar() {
    const busca = new URLSearchParams({
      categoria: categoriaSugerida(tipo, sinais),
      risco,
      ...(resultado.codigo ? { origem: resultado.codigo } : {}),
    })
    navegar(`/casos/novo?${busca}`)
  }

  return (
    <>
      <TituloPagina titulo="Resultado da verificação" subtitulo="Veja os sinais encontrados e saiba como agir." />
      <CartaoRisco risco={risco} pontuacao={pontuacao} titulo={titulo} />

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 rounded-2xl bg-white/70 px-5 py-3 text-sm text-texto-2 sm:grid-cols-4">
        <div>
          <dt className="text-xs uppercase">Análise</dt>
          <dd className="font-bold text-texto">{resultado.codigo ?? 'não registrada'}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase">Tipo</dt>
          <dd className="font-bold text-texto">{TIPOS[tipo]}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-xs uppercase">Data e hora</dt>
          <dd className="font-bold text-texto">{formatarDataHora(resultado.criadoEm)}</dd>
        </div>
        {detalhes.dominio && (
          <div className="col-span-2 sm:col-span-4">
            <dt className="text-xs uppercase">Domínio lido (não foi aberto)</dt>
            <dd className="font-mono break-all text-texto">{detalhes.dominio}</dd>
          </div>
        )}
        {detalhes.redirecionaPara?.length > 0 && (
          <div className="col-span-2 sm:col-span-4">
            <dt className="text-xs uppercase">Redireciona para (lido no endereço, não acessado)</dt>
            <dd className="font-mono break-all text-texto">{detalhes.redirecionaPara.join(' → ')}</dd>
          </div>
        )}
      </dl>

      {tipo === 'link' && !resultado.doHistorico && (
        <Aviso tipo="info">
          {conteudoAnalisado
            ? 'Análise do endereço e do código da página que você colou. O site não foi acessado e nenhum script foi executado.'
            : 'Análise limitada à estrutura do endereço: o conteúdo da página não foi acessado.'}
          {detalhes.conteudo?.cortado && ' O código era muito grande e só o início foi lido.'}
        </Aviso>
      )}
      {detalhes.totalOcultados > 0 && (
        <Aviso tipo="info">
          Ocultamos antes da análise:{' '}
          {Object.entries(detalhes.ocultados)
            .map(([chave, n]) => `${n} ${ROTULOS_MASCARA[chave]}`)
            .join(', ')}
          . O texto original já foi apagado.
        </Aviso>
      )}
      {resultado.avisoRegistro && <Aviso tipo="erro">{resultado.avisoRegistro}</Aviso>}

      <TituloSecao>Indicadores encontrados</TituloSecao>
      {alertas.length > 0 ? (
        <ListaIndicadores codigos={alertas} />
      ) : (
        <Cartao className="p-5 text-texto-2">
          Nenhum indicador de alerta foi encontrado pelas regras do VIGIA. Isso não garante que o conteúdo seja seguro.
        </Cartao>
      )}
      {positivos.length > 0 && (
        <div className="mt-3">
          <ListaVerificacao itens={positivos} icone={Check} cor="menta" />
        </div>
      )}
      {detalhes.conteudo && <DetalhesConteudo conteudo={detalhes.conteudo} />}

      <TituloSecao>Por que recebeu essa classificação?</TituloSecao>
      <Cartao className="p-5">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-texto">
          {motivos.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </Cartao>

      {ameacas.length > 0 && (
        <>
          <TituloSecao>Possíveis ameaças associadas</TituloSecao>
          <ul className="flex flex-wrap gap-2">
            {ameacas.map((a) => (
              <li key={a.chave} className="rounded-full bg-white px-3 py-1.5 text-sm shadow-card">
                {a.titulo}
              </li>
            ))}
          </ul>
        </>
      )}

      {tipo === 'link' && (
        <>
          <TituloSecao>O que não foi verificado</TituloSecao>
          <ListaVerificacao itens={conteudoAnalisado ? NAO_VERIFICADO_LINK : [NAO_VERIFICADO_CONTEUDO, ...NAO_VERIFICADO_LINK]} icone="?" cor="azul" />
        </>
      )}

      <TituloSecao>O que recomendamos</TituloSecao>
      <ListaRecomendacoes itens={recomendacoes} />

      <BotaoPrimario className="mt-6" onClick={registrar}>
        Registrar possível golpe
      </BotaoPrimario>

      <Nota>
        Esta avaliação é indicativa e foi feita por regras automáticas no seu aparelho. Ela aponta indícios de fraude ou de
        possível crime, mas não comprova fraude, crime nem autoria.
        {resultado.doHistorico && ' Este resultado vem do histórico: só o tipo, o risco, a pontuação e os sinais foram guardados, nunca o conteúdo.'}
      </Nota>
    </>
  )
}

/** Indicadores agrupados por origem, com gravidade e pontos de cada um. */
function ListaIndicadores({ codigos }) {
  const grupos = Object.keys(GRUPOS).filter((g) => codigos.some((c) => SINAIS[c].grupo === g))
  return (
    <div className="space-y-4">
      {grupos.map((grupo) => (
        <Cartao key={grupo} className="px-5 py-2">
          {grupos.length > 1 && <p className="pt-3 text-xs font-bold tracking-[0.12em] text-texto-2 uppercase">{GRUPOS[grupo]}</p>}
          <ul className="divide-y divide-borda">
            {codigos
              .filter((c) => SINAIS[c].grupo === grupo)
              .map((c) => {
                const sinal = SINAIS[c]
                const gravidade = GRAVIDADES[sinal.gravidade]
                return (
                  <li key={c} className="flex items-start gap-4 py-3.5">
                    <span className="inline-flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-vermelho-claro text-vermelho">
                      <span className="text-base leading-none font-extrabold">+{sinal.pontos}</span>
                      <span className="text-[0.6rem] font-bold uppercase">pts</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-texto">{sinal.titulo}</p>
                        <Etiqueta cor={gravidade.cor}>{gravidade.rotulo}</Etiqueta>
                      </div>
                      <p className="text-sm text-texto-2">{sinal.explicacao}</p>
                    </div>
                  </li>
                )
              })}
          </ul>
        </Cartao>
      ))}
    </div>
  )
}

/** Detalhes concretos do que foi encontrado no código da página. */
function DetalhesConteudo({ conteudo }) {
  const linhas = [
    conteudo.scripts?.length > 0 && `Scripts: ${conteudo.scripts.join('; ')}.`,
    conteudo.formulariosExternos?.length > 0 && `Formulário envia dados para: ${[...new Set(conteudo.formulariosExternos)].join(', ')}.`,
    conteudo.redirecionamentos?.length > 0 && `Redireciona para: ${[...new Set(conteudo.redirecionamentos)].join(', ')}.`,
    conteudo.marcas?.length > 0 && `Marcas citadas na página: ${conteudo.marcas.join(', ')}.`,
    conteudo.linksAnalisados > 0 && `${conteudo.linksAnalisados} link(s) da página lidos; ${conteudo.linksSuspeitos} com risco alto ou crítico.`,
    conteudo.dadosOcultados > 0 && `${conteudo.dadosOcultados} dado(s) pessoal(is) ocultado(s) antes da leitura.`,
  ].filter(Boolean)
  if (linhas.length === 0) return null
  return (
    <Cartao className="mt-3 p-5">
      <p className="text-xs font-bold tracking-[0.12em] text-texto-2 uppercase">Encontrado no código da página</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm break-words">
        {linhas.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </Cartao>
  )
}

/** Recomendações numeradas. A etapa de procurar a polícia vem por último, em destaque. */
function ListaRecomendacoes({ itens }) {
  const comuns = itens.filter((i) => !i.destaque)
  const final = itens.find((i) => i.destaque)
  return (
    <>
      <Cartao className="px-5 py-2">
        <ol className="divide-y divide-borda">
          {comuns.map((item, indice) => (
            <li key={item.chave} className="flex items-center gap-4 py-3.5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-laranja-claro text-xl font-bold text-laranja">
                {indice + 1}
              </span>
              <div>
                <p className="font-bold text-texto">{item.titulo}</p>
                <p className="text-sm text-texto-2">{item.explicacao}</p>
              </div>
            </li>
          ))}
        </ol>
      </Cartao>
      {final && (
        <section className="aparecer mt-4 rounded-3xl border-2 border-vermelho bg-vermelho-claro p-5" aria-labelledby="etapa-policia">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-vermelho text-white">
              <Siren className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.12em] text-vermelho-escuro uppercase">
                Etapa {comuns.length + 1} • Última etapa
              </p>
              <p id="etapa-policia" className="text-lg font-extrabold text-vermelho-escuro">
                {final.titulo}
              </p>
              <p className="text-sm text-vermelho-escuro">{final.explicacao}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <LinkOficial canal="delegaciaOnline" />
            <Link to="/denuncias" className="text-sm font-bold text-vermelho-escuro underline">
              Ver todos os canais oficiais
            </Link>
          </div>
        </section>
      )}
    </>
  )
}
