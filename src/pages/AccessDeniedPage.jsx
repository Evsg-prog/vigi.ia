// Tela mostrada quando o perfil tenta abrir uma área sem permissão (inclusive pela URL).
// A tentativa fica registrada na auditoria da demonstração.
import { ShieldAlert } from 'lucide-react'
import { useEffect } from 'react'
import { LinkSeta, Nota } from '../components/ui.jsx'
import { PAPEIS } from '../data/catalog.js'
import { AREAS_RESTRITAS } from '../data/permissions.js'
import { useAuth } from '../hooks/useAuth.js'
import { registrarBloqueio } from '../services/audit.js'

export default function AccessDeniedPage({ area }) {
  const { perfil } = useAuth()
  const regra = AREAS_RESTRITAS[area]

  useEffect(() => {
    registrarBloqueio(area)
  }, [area])

  return (
    <>
      <div className="aparecer rounded-3xl border-2 border-vermelho bg-vermelho-claro p-6" role="alert">
        <div className="flex items-center gap-3 text-vermelho-escuro">
          <ShieldAlert className="h-7 w-7 shrink-0" aria-hidden="true" />
          <h1 className="text-xl font-bold">Acesso não autorizado</h1>
        </div>
        <p className="mt-2 text-sm text-vermelho-escuro">
          O perfil {PAPEIS[perfil?.role]} não pode abrir “{regra?.titulo ?? 'esta área'}”. Essa área é restrita a{' '}
          {(regra?.papeis ?? []).map((p) => PAPEIS[p]).join(' e ')}.
        </p>
        <p className="mt-2 text-sm text-vermelho-escuro/80">A tentativa foi registrada na auditoria da demonstração.</p>
      </div>
      <div className="mt-6">
        <LinkSeta to="/">Voltar ao início</LinkSeta>
      </div>
      <Nota>Para ver as relações entre registros, saia e entre como Investigador ou Administrador.</Nota>
    </>
  )
}
