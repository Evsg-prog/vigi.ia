// Tela 01 — Entrada. Acesso DEMONSTRATIVO: sem e-mail, senha, cadastro ou banco de dados.
// Cada botão entra direto com um perfil, e o perfil define o que pode ser aberto.
import { ArrowRight, Check, Search, ShieldCheck, UserRound } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { EscudoV, Logo } from '../components/ui.jsx'
import { PERFIS_DEMO } from '../data/catalog.js'
import { podeAcessarRota } from '../data/permissions.js'
import { useAuth } from '../hooks/useAuth.js'

const ICONE_PERFIL = { cidadao: UserRound, investigador: Search, admin: ShieldCheck }

export default function LoginPage() {
  const { perfil, entrar } = useAuth()
  const navegar = useNavigate()
  const local = useLocation()

  if (perfil) return <Navigate to="/" replace />

  function aoEscolher(papel) {
    entrar(papel)
    const destino = local.state?.de ?? '/'
    navegar(podeAcessarRota(papel, destino) ? destino : '/', { replace: true })
  }

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="pointer-events-none absolute -top-48 -right-48 h-[30rem] w-[30rem] rounded-full bg-fundo-detalhe/70" aria-hidden="true" />

      <main className="relative mx-auto grid max-w-xl gap-10 px-6 pt-16 pb-10 lg:max-w-6xl lg:grid-cols-2 lg:items-center lg:gap-20 lg:pt-24">
        <section>
          <div>
            <Logo tamanho="lg" />
          </div>
          <p className="gradiente-verde mt-4 inline-block rounded-full px-5 py-1.5 text-xs font-bold tracking-[0.14em] text-white uppercase">
            Segurança digital
          </p>
          <h1 className="mt-10 text-[2.4rem] leading-[1.1] font-extrabold tracking-tight text-texto sm:text-5xl">
            Sua segurança começa <span className="text-verde">com informação.</span>
          </h1>
          <p className="mt-4 text-lg text-texto-2">
            Verifique links e mensagens suspeitas, registre incidentes e organize informações em um só lugar.
          </p>

          <div className="gradiente-verde relative mt-10 flex items-center gap-7 overflow-hidden rounded-3xl p-7 shadow-botao">
            <span className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
            <span className="absolute -right-6 -bottom-16 h-36 w-36 rounded-full bg-white/10" aria-hidden="true" />
            <span className="relative inline-flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-white">
              <EscudoV className="h-14 w-12" />
            </span>
            <ul className="relative space-y-2 text-lg font-bold text-white">
              {['Vigilância', 'Inteligência', 'Proteção'].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/25">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="titulo-perfis">
          <h2 id="titulo-perfis" className="text-2xl font-extrabold tracking-tight">Escolha um perfil de demonstração</h2>
          <p className="mt-1 text-texto-2">Entre direto, sem senha e sem cadastro. Você pode trocar de perfil a qualquer momento pelo botão Sair.</p>

          <ul className="mt-6 space-y-4">
            {PERFIS_DEMO.map((p) => {
              const Icone = ICONE_PERFIL[p.papel]
              return (
                <li key={p.papel}>
                  <button
                    type="button"
                    onClick={() => aoEscolher(p.papel)}
                    className="group flex w-full items-center gap-4 rounded-3xl border border-borda bg-white px-5 py-5 text-left shadow-card transition hover:border-verde focus-visible:border-verde"
                  >
                    <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-menta text-verde">
                      <Icone className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold tracking-[0.08em] text-verde-texto uppercase">{p.botao}</span>
                      <ul className="mt-1 space-y-0.5 text-sm text-texto-2">
                        {p.itens.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0 text-verde transition group-hover:translate-x-1" aria-hidden="true" />
                  </button>
                </li>
              )
            })}
          </ul>

          <p className="mt-6 text-center text-sm text-texto-3">Demonstração: todos os registros são fictícios. Não use dados pessoais reais.</p>
          <p className="mt-1 text-center text-xs text-texto-3">
            Projeto conceitual do Hackathon Natal Papo de Dev. Sem vínculo com polícia, bancos ou órgãos públicos.
          </p>
        </section>
      </main>
    </div>
  )
}
