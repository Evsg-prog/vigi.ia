// Tela 01 — Entrada. Sem cadastro público: só os 3 perfis de demonstração.
import { Check, Lock, Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { Aviso, BotaoContorno, BotaoPrimario, EscudoV, Logo, Rotulo, classeCampo } from '../components/ui.jsx'
import { PAPEIS, PERFIS_DEMO } from '../data/catalog.js'
import { useAuth } from '../hooks/useAuth.js'

const SENHA_DEMO = import.meta.env.VITE_DEMO_PASSWORD ?? ''

export default function LoginPage() {
  const { perfil, entrar } = useAuth()
  const navegar = useNavigate()
  const local = useLocation()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [mostrarPerfis, setMostrarPerfis] = useState(false)
  const [avisoSenha, setAvisoSenha] = useState(false)

  if (perfil) return <Navigate to="/" replace />

  async function aoEntrar(evento) {
    evento.preventDefault()
    setErro('')
    if (!email || !senha) {
      setErro('Preencha o e-mail e a senha, ou escolha um perfil de demonstração.')
      return
    }
    setEnviando(true)
    try {
      await entrar(email, senha)
      navegar(local.state?.de ?? '/', { replace: true })
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  function escolherPerfil(perfilDemo) {
    setEmail(perfilDemo.email)
    setSenha(SENHA_DEMO)
    setErro('')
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

        <section aria-label="Acesso">
          <form onSubmit={aoEntrar} noValidate>
            <Rotulo htmlFor="email">E-mail</Rotulo>
            <div className="relative">
              <Mail className="absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-verde" aria-hidden="true" />
              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${classeCampo} pl-14`}
              />
            </div>

            <div className="mt-6">
              <Rotulo htmlFor="senha">Senha</Rotulo>
              <div className="relative">
                <Lock className="absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-verde" aria-hidden="true" />
                <input
                  id="senha"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className={`${classeCampo} pl-14`}
                />
              </div>
            </div>

            <div className="mt-3 text-right">
              <button type="button" onClick={() => setAvisoSenha(true)} className="font-bold text-verde-texto hover:underline">
                Esqueci minha senha
              </button>
            </div>
            {avisoSenha && (
              <Aviso tipo="info">
                Os perfis de demonstração não têm recuperação de senha. Use o botão abaixo para escolher um perfil.
              </Aviso>
            )}

            {erro && <Aviso tipo="erro">{erro}</Aviso>}

            <BotaoPrimario type="submit" carregando={enviando} className="mt-6">
              Entrar
            </BotaoPrimario>
          </form>

          <BotaoContorno className="mt-4" onClick={() => setMostrarPerfis((v) => !v)} aria-expanded={mostrarPerfis}>
            <UserRound className="h-5 w-5" aria-hidden="true" /> Usar um perfil de demonstração
          </BotaoContorno>

          {mostrarPerfis && (
            <ul className="aparecer mt-4 space-y-3">
              {PERFIS_DEMO.map((p) => (
                <li key={p.papel}>
                  <button
                    type="button"
                    onClick={() => escolherPerfil(p)}
                    className={`w-full rounded-2xl border bg-white px-5 py-4 text-left shadow-card transition hover:border-verde ${
                      email === p.email ? 'border-verde ring-2 ring-verde/30' : 'border-borda'
                    }`}
                  >
                    <span className="block font-bold text-texto">{PAPEIS[p.papel]}</span>
                    <span className="block text-sm text-texto-2">{p.descricao}</span>
                  </button>
                </li>
              ))}
              <li className="text-center text-xs text-texto-3">
                O cadastro público está desativado. Escolha um perfil e toque em Entrar.
              </li>
            </ul>
          )}

          <p className="mt-6 text-center text-sm text-texto-3">Demonstração: não use dados pessoais reais.</p>
          <p className="mt-1 text-center text-xs text-texto-3">
            Projeto conceitual do Hackathon Natal Papo de Dev. Sem vínculo com polícia, bancos ou órgãos públicos.
          </p>
        </section>
      </main>
    </div>
  )
}
