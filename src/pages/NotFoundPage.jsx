import { LinkSeta, Vazio } from '../components/ui.jsx'

export default function NotFoundPage() {
  return <Vazio titulo="Página não encontrada." acao={<LinkSeta to="/">Voltar ao início</LinkSeta>} />
}
