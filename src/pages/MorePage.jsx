// Menu "Mais" da navegação inferior.
import { ChevronRight, ClipboardList, FileText, Megaphone, Network, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'
import { BlocoIcone, Cartao, TituloPagina } from '../components/ui.jsx'
import { podeAcessarRota } from '../data/permissions.js'
import { useAuth } from '../hooks/useAuth.js'

const ITENS = [
  { para: '/relatorios', icone: FileText, titulo: 'Relatórios', texto: 'Consulte e baixe resumos em PDF.' },
  { para: '/relacoes', icone: Network, titulo: 'Relações entre registros', texto: 'Padrões parecidos entre situações.' },
  { para: '/protecao', icone: ShieldCheck, titulo: 'Proteção e sua conta', texto: 'Dicas contra golpes e dados do perfil.' },
  { para: '/denuncias', icone: Megaphone, titulo: 'Central de denúncias', texto: 'Como agir e qual canal oficial procurar.' },
  { para: '/auditoria', icone: ClipboardList, titulo: 'Auditoria', texto: 'Permissões e registro de ações.' },
]

export default function MorePage() {
  const { perfil } = useAuth()
  const itens = ITENS.filter((item) => podeAcessarRota(perfil?.role, item.para))

  return (
    <>
      <TituloPagina titulo="Mais" subtitulo="Outras áreas do VIGIA." />
      <ul className="grid gap-4 lg:grid-cols-2">
        {itens.map((item) => (
          <li key={item.para}>
            <Link to={item.para} className="group block">
              <Cartao className="flex items-center gap-4 p-5 transition group-hover:border-verde">
                <BlocoIcone icone={item.icone} />
                <span className="flex-1">
                  <span className="block text-lg font-bold">{item.titulo}</span>
                  <span className="block text-sm text-texto-2">{item.texto}</span>
                </span>
                <ChevronRight className="h-5 w-5 text-texto-2" aria-hidden="true" />
              </Cartao>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
