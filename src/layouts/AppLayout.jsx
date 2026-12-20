// Estrutura das telas internas: cabeçalho, conteúdo e navegação.
// Celular: navegação inferior (como no protótipo). Computador: barra lateral.
import { Ellipsis, FileCheck, Folder, House, LogOut, Search } from 'lucide-react'
import { useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Logo } from '../components/ui.jsx'
import { PAPEIS } from '../data/catalog.js'
import { podeAcessarRota } from '../data/permissions.js'
import { useAuth } from '../hooks/useAuth.js'
import { useSessionData } from '../hooks/useSessionData.js'

// Número da tela no protótipo (chip "02/13" do cabeçalho).
const NUMERO_TELA = {
  '/': 2,
  '/analisar': 3,
  '/analisar/link': 4,
  '/analisar/mensagem': 5,
  '/analisar/resultado': 6,
  '/casos': 7,
  '/casos/novo': 8,
  '/provas': 9,
  '/relacoes': 10,
  '/relatorios': 11,
  '/protecao': 12,
  '/denuncias': 13,
}

const ABAS = [
  { para: '/', rotulo: 'Início', icone: House, ativa: (p) => p === '/' },
  { para: '/analisar', rotulo: 'Analisar', icone: Search, ativa: (p) => p.startsWith('/analisar') },
  { para: '/casos', rotulo: 'Casos', icone: Folder, ativa: (p) => p.startsWith('/casos') || p === '/relacoes' },
  { para: '/provas', rotulo: 'Provas', icone: FileCheck, ativa: (p) => p.startsWith('/provas') },
  {
    para: '/mais',
    rotulo: 'Mais',
    icone: Ellipsis,
    ativa: (p) => ['/mais', '/relatorios', '/protecao', '/denuncias', '/auditoria'].includes(p),
  },
]

const ITENS_MAIS = [
  { para: '/relatorios', rotulo: 'Relatórios' },
  { para: '/relacoes', rotulo: 'Relações entre registros' },
  { para: '/protecao', rotulo: 'Proteção e sua conta' },
  { para: '/denuncias', rotulo: 'Central de denúncias' },
  { para: '/auditoria', rotulo: 'Auditoria' },
]

export function AppLayout() {
  const { pathname } = useLocation()
  const { perfil, sair } = useAuth()
  const { limparTudo } = useSessionData()
  const navegar = useNavigate()
  const numero = NUMERO_TELA[pathname]

  // Cada tela nova começa do topo.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Só aparecem no menu as áreas que o perfil pode abrir.
  const itensMais = ITENS_MAIS.filter((item) => podeAcessarRota(perfil?.role, item.para))

  function aoSair() {
    limparTudo()
    sair()
    navegar('/entrar', { replace: true })
  }

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      {/* Círculo decorativo do protótipo */}
      <div className="pointer-events-none absolute -top-40 -right-40 h-[26rem] w-[26rem] rounded-full bg-fundo-detalhe/70" aria-hidden="true" />

      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Pular para o conteúdo
      </a>

      {/* Barra lateral (computador) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-borda bg-white/80 px-5 py-7 backdrop-blur lg:flex">
        <Logo />
        <p className="mt-1 text-xs font-bold tracking-[0.14em] text-verde-texto uppercase">Segurança digital</p>
        <nav className="mt-8 flex flex-col gap-1" aria-label="Navegação principal">
          {ABAS.slice(0, 4).map((aba) => (
            <ItemLateral key={aba.para} {...aba} ativo={aba.ativa(pathname)} />
          ))}
          <p className="mt-6 mb-1 px-4 text-xs font-bold tracking-[0.12em] text-texto-3 uppercase">Mais</p>
          {itensMais.map((item) => (
            <ItemLateral key={item.para} para={item.para} rotulo={item.rotulo} ativo={pathname === item.para} />
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-fundo p-4 text-sm">
          <p className="font-bold text-texto">{perfil?.display_name}</p>
          <p className="text-texto-2">Perfil: {PAPEIS[perfil?.role]}</p>
          <button type="button" onClick={aoSair} className="mt-3 inline-flex items-center gap-2 font-bold text-verde-texto hover:underline">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sair e trocar de perfil
          </button>
        </div>
      </aside>

      <div className="relative lg:pl-72">
        <div className="mx-auto max-w-xl px-5 pb-32 sm:px-8 lg:max-w-4xl lg:pb-16">
          <header className="flex items-center justify-between border-b border-borda py-5 lg:border-none lg:pt-8">
            <span className="lg:hidden">
              <Logo />
            </span>
            <span className="hidden text-sm text-texto-2 lg:inline">
              Perfil de demonstração: <strong className="text-texto">{PAPEIS[perfil?.role]}</strong>
            </span>
            <div className="flex items-center gap-2">
              {numero && (
                <span className="rounded-full bg-menta px-3 py-1 text-xs font-bold text-verde-texto" title="Tela do protótipo">
                  {String(numero).padStart(2, '0')}/13
                </span>
              )}
              <button
                type="button"
                onClick={aoSair}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-texto-2 hover:bg-menta lg:hidden"
                aria-label="Sair e trocar de perfil"
                title="Sair e trocar de perfil"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          <main id="conteudo" className="pt-6">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Navegação inferior (celular e tablet) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-borda bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        aria-label="Navegação principal"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {ABAS.map(({ para, rotulo, icone: Icone, ativa }) => {
            const ativo = ativa(pathname)
            return (
              <li key={para}>
                <NavLink
                  to={para}
                  aria-current={ativo ? 'page' : undefined}
                  className={`flex flex-col items-center gap-1 py-3 text-xs ${ativo ? 'font-bold text-verde-texto' : 'text-texto-3'}`}
                >
                  <span className={`inline-flex h-9 w-16 items-center justify-center rounded-full ${ativo ? 'bg-menta' : ''}`}>
                    <Icone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {rotulo}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

function ItemLateral({ para, rotulo, icone: Icone, ativo }) {
  return (
    <NavLink
      to={para}
      aria-current={ativo ? 'page' : undefined}
      className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-[0.95rem] ${ativo ? 'bg-menta font-bold text-verde-texto' : 'text-texto-2 hover:bg-fundo'}`}
    >
      {Icone && <Icone className="h-5 w-5" aria-hidden="true" />}
      {rotulo}
    </NavLink>
  )
}

