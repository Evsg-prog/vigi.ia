// Auditoria e controle de acesso. A consulta passa pelo serviço de demonstração:
// quem não é administrador é recusado e a tentativa fica registrada.
import { Check, ShieldAlert, X } from 'lucide-react'
import { Cartao, Carregando, ErroCarregamento, Etiqueta, Nota, TituloPagina, TituloSecao } from '../components/ui.jsx'
import { ACOES_AUDITORIA, PAPEIS, PERMISSOES } from '../data/catalog.js'
import { useAsync } from '../hooks/useAsync.js'
import { useAuth } from '../hooks/useAuth.js'
import { lerAuditoria } from '../services/audit.js'
import { formatarDataHora } from '../utils/format.js'

export default function AuditPage() {
  const { perfil } = useAuth()
  const { dados, carregando, erro, recarregar } = useAsync(() => lerAuditoria(60), [])

  return (
    <>
      <TituloPagina titulo="Auditoria" subtitulo="Permissões de cada perfil e registro das ações sensíveis." />

      <TituloSecao>Permissões por perfil</TituloSecao>
      <Cartao className="overflow-x-auto p-2">
        <table className="w-full min-w-[32rem] text-sm">
          <caption className="sr-only">O que cada perfil pode fazer</caption>
          <thead>
            <tr className="text-left text-xs tracking-wide text-texto-2 uppercase">
              <th scope="col" className="p-3">Ação</th>
              {Object.entries(PAPEIS).map(([papel, rotulo]) => (
                <th key={papel} scope="col" className={`p-3 text-center ${papel === perfil.role ? 'text-verde-texto' : ''}`}>
                  {rotulo}
                  {papel === perfil.role && <span className="block text-[0.65rem] normal-case">(você)</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-borda">
            {PERMISSOES.map((linha) => (
              <tr key={linha.acao}>
                <th scope="row" className="p-3 text-left font-medium">{linha.acao}</th>
                {Object.keys(PAPEIS).map((papel) => (
                  <td key={papel} className="p-3 text-center">
                    <Permissao valor={linha[papel]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Cartao>

      <TituloSecao acao={<button type="button" onClick={recarregar} className="text-sm font-bold text-verde-texto hover:underline">Atualizar</button>}>
        Registro de ações
      </TituloSecao>
      {carregando && <Carregando />}
      {erro && <ErroCarregamento erro={erro} aoTentarNovamente={recarregar} />}
      {dados && !dados.allowed && (
        <div className="aparecer rounded-3xl border-2 border-vermelho bg-vermelho-claro p-6" role="alert">
          <div className="flex items-center gap-3 text-vermelho-escuro">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
            <p className="text-xl font-bold">Acesso bloqueado pelo controle de acesso</p>
          </div>
          <p className="mt-2 text-sm text-vermelho-escuro">{dados.message}</p>
          <p className="mt-2 text-sm text-vermelho-escuro/80">
            Esta tentativa foi registrada na auditoria com o seu perfil ({PAPEIS[perfil.role]}). Entre como Administrador para
            ver o registro.
          </p>
        </div>
      )}
      {dados?.allowed && (
        <ul className="space-y-2">
          {dados.logs.map((log) => (
            <li key={log.id} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm shadow-card">
              <Etiqueta cor={log.outcome === 'bloqueado' ? 'vermelho' : 'verde'}>{log.outcome}</Etiqueta>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">
                  {ACOES_AUDITORIA[log.action] ?? log.action}
                  {log.target && <span className="font-normal text-texto-2"> • {log.target}</span>}
                </span>
                <span className="block text-texto-2">
                  {PAPEIS[log.actor_role] ?? 'Sistema'} • {formatarDataHora(log.created_at)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}

      <Nota>
        As regras de acesso ficam na camada de dados da demonstração e nas rotas, não só nos botões da tela. A auditoria fica
        só nesta aba do navegador e guarda o perfil, a ação e o código do registro, nunca conteúdos ou dados pessoais.
      </Nota>
    </>
  )
}

function Permissao({ valor }) {
  if (valor === true) return <Check className="mx-auto h-5 w-5 text-verde" aria-label="Permitido" />
  if (valor === false) return <X className="mx-auto h-5 w-5 text-vermelho" aria-label="Bloqueado" />
  return <span className="text-xs font-bold text-laranja">{valor}</span>
}
