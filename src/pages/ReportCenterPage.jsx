// Tela 13 — Central de denúncias. Orienta e encaminha para canais oficiais.
// O VIGIA NÃO envia denúncias: o envio é feito pela pessoa, no serviço competente.
import { ChevronRight, Landmark } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ICONES } from '../components/icons.js'
import { LinkOficial } from '../components/OfficialLink.jsx'
import { BlocoIcone, Cartao, Etiqueta, Nota, TituloPagina, TituloSecao } from '../components/ui.jsx'
import { CAMINHOS_DENUNCIA } from '../data/catalog.js'

export default function ReportCenterPage() {
  const [aberto, setAberto] = useState(null)

  return (
    <>
      <TituloPagina titulo="Central de denúncias" subtitulo="Caiu em um golpe ou encontrou um site suspeito? Veja como agir e encontre o canal adequado." />

      <section className="rounded-3xl border-2 border-vermelho bg-vermelho-claro p-6 shadow-card">
        <div className="flex gap-4">
          <span className="gradiente-vermelho inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white">
            <Landmark className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-bold text-vermelho-escuro">Foi vítima de fraude financeira?</h2>
            <p className="mt-1 text-sm text-vermelho-escuro/90">
              Entre em contato com seu banco imediatamente pelos canais oficiais e guarde os comprovantes.
            </p>
            <Link
              to="/protecao#pix"
              className="gradiente-vermelho mt-4 inline-block rounded-full px-6 py-3 font-bold text-white shadow-card hover:brightness-110"
            >
              Ver orientações de segurança
            </Link>
          </div>
        </div>
      </section>

      <TituloSecao>Como deseja prosseguir?</TituloSecao>
      <ul className="space-y-4">
        {CAMINHOS_DENUNCIA.map((caminho) => {
          const Icone = ICONES[caminho.icone]
          const conteudo = (
            <>
              <BlocoIcone icone={Icone} />
              <span className="flex-1">
                <span className="block text-lg font-bold">{caminho.titulo}</span>
                <span className="block text-sm text-texto-2">{caminho.resumo}</span>
              </span>
              <ChevronRight className={`h-5 w-5 shrink-0 text-texto-2 transition ${aberto === caminho.id ? 'rotate-90' : ''}`} aria-hidden="true" />
            </>
          )
          return (
            <li key={caminho.id}>
              <Cartao className="relative p-5">
                {caminho.oficial && (
                  <span className="absolute top-3 right-4">
                    <Etiqueta>Oficial</Etiqueta>
                  </span>
                )}
                {caminho.rota ? (
                  <Link to={caminho.rota} className="flex items-center gap-4">
                    {conteudo}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="flex w-full items-center gap-4 text-left"
                    aria-expanded={aberto === caminho.id}
                    onClick={() => setAberto(aberto === caminho.id ? null : caminho.id)}
                  >
                    {conteudo}
                  </button>
                )}
                {aberto === caminho.id && (
                  <div className="aparecer mt-4 border-t border-borda pt-4">
                    <ol className="list-decimal space-y-1.5 pl-5 text-sm">
                      {caminho.passos.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ol>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {caminho.canais.map((c) => (
                        <LinkOficial key={c} canal={c} />
                      ))}
                    </div>
                  </div>
                )}
              </Cartao>
            </li>
          )
        })}
      </ul>

      <Nota titulo="Importante">
        O VIGIA organiza informações e direciona você aos canais responsáveis. O envio oficial é feito por você, no serviço
        competente. Em caso de perigo imediato, ligue 190.
      </Nota>
    </>
  )
}
