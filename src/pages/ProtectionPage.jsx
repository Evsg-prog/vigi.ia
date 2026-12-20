// Tela 12 — Proteção e sua conta.
import { ChevronDown, LogOut, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ICONES } from '../components/icons.js'
import { Modal } from '../components/Modal.jsx'
import { LinkOficial } from '../components/OfficialLink.jsx'
import { BlocoIcone, Cartao, TituloPagina } from '../components/ui.jsx'
import { GUIAS_PROTECAO, PAPEIS } from '../data/catalog.js'
import { useAuth } from '../hooks/useAuth.js'
import { useSessionData } from '../hooks/useSessionData.js'

export default function ProtectionPage() {
  const { hash } = useLocation()
  const [aberto, setAberto] = useState(hash ? hash.slice(1) : null)
  const [contaAberta, setContaAberta] = useState(false)

  return (
    <>
      <TituloPagina titulo="Proteção e sua conta" subtitulo="Dicas simples para evitar golpes no dia a dia." />

      <ul className="grid gap-4 lg:grid-cols-2">
        {GUIAS_PROTECAO.map((guia) => {
          const expandido = aberto === guia.id
          return (
            <li key={guia.id} id={guia.id}>
              <Cartao className="p-5">
                <button
                  type="button"
                  onClick={() => setAberto(expandido ? null : guia.id)}
                  aria-expanded={expandido}
                  aria-controls={`guia-${guia.id}`}
                  className="flex w-full items-center gap-5 text-left"
                >
                  <BlocoIcone icone={ICONES[guia.icone]} />
                  <span className="flex-1">
                    <span className="block text-lg font-bold">{guia.titulo}</span>
                    <span className="block text-sm text-texto-2">{guia.resumo}</span>
                  </span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-texto-2 transition ${expandido ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {expandido && (
                  <div id={`guia-${guia.id}`} className="aparecer mt-4 border-t border-borda pt-4">
                    <ul className="list-disc space-y-1.5 pl-5 text-sm text-texto">
                      {guia.dicas.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                    <p className="mt-4 mb-2 text-xs font-bold tracking-[0.12em] text-texto-2 uppercase">Canais oficiais</p>
                    <div className="flex flex-wrap gap-2">
                      {guia.canais.map((c) => (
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

      <section className="gradiente-marinho mt-6 flex items-center gap-4 rounded-3xl p-5 text-white shadow-card">
        <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <UserRound className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="flex-1">
          <h2 className="text-xl font-bold">Minha conta</h2>
          <p className="text-sm text-white/80">Perfil • Privacidade • Segurança</p>
        </div>
        <button type="button" onClick={() => setContaAberta(true)} className="rounded-full bg-white px-5 py-2.5 font-bold text-texto hover:bg-menta">
          Configurar ›
        </button>
      </section>

      <MinhaConta aberto={contaAberta} aoFechar={() => setContaAberta(false)} />
    </>
  )
}

function MinhaConta({ aberto, aoFechar }) {
  const { perfil, sair } = useAuth()
  const { limparTudo } = useSessionData()
  const navegar = useNavigate()

  function aoSair() {
    limparTudo()
    sair()
    navegar('/entrar', { replace: true })
  }

  return (
    <Modal aberto={aberto} aoFechar={aoFechar} titulo="Minha conta">
      <section>
        <h3 className="text-xs font-bold tracking-[0.12em] text-texto-2 uppercase">Perfil</h3>
        <dl className="mt-2 space-y-1 rounded-2xl bg-white p-4 text-sm shadow-card">
          <div className="flex justify-between gap-4">
            <dt className="text-texto-2">Nome</dt>
            <dd className="font-bold">{perfil.display_name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-texto-2">E-mail</dt>
            <dd className="font-bold">{perfil.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-texto-2">Perfil</dt>
            <dd className="font-bold">{PAPEIS[perfil.role]}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-texto-3">Conta de demonstração: os dados do perfil não podem ser editados.</p>
      </section>
      <section className="mt-5">
        <h3 className="text-xs font-bold tracking-[0.12em] text-texto-2 uppercase">Privacidade</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          <li>Mensagens e links analisados não são guardados nem enviados.</li>
          <li>Arquivos não saem do aparelho; só nome mascarado, tamanho e código SHA-256 ficam guardados nesta aba.</li>
          <li>Não há banco de dados nem servidor: os dados de demonstração são fictícios e somem ao fechar a aba.</li>
          <li>Registros feitos nesta sessão ficam só na memória da aba.</li>
        </ul>
      </section>
      <section className="mt-5">
        <h3 className="text-xs font-bold tracking-[0.12em] text-texto-2 uppercase">Segurança</h3>
        <p className="mt-2 text-sm">Acesso de demonstração, sem senha. O perfil escolhido fica só nesta aba e termina ao sair ou fechar o navegador.</p>
        <button type="button" onClick={aoSair} className="mt-3 inline-flex items-center gap-2 font-bold text-vermelho hover:underline">
          <LogOut className="h-4 w-4" aria-hidden="true" /> Sair e voltar à escolha de perfil
        </button>
      </section>
    </Modal>
  )
}
