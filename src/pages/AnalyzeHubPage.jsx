// Tela 03 — O que você quer verificar?
import { Image, Link2, MessageSquare } from 'lucide-react'
import { Link } from 'react-router'
import { BlocoIcone, Cartao, LinkSeta, Nota, TituloPagina } from '../components/ui.jsx'

const OPCOES = [
  {
    para: '/analisar/link',
    icone: Link2,
    titulo: 'Verificar um link',
    texto: 'Cole o endereço que recebeu para procurar sinais de site falso ou perigoso.',
  },
  {
    para: '/analisar/mensagem',
    icone: MessageSquare,
    titulo: 'Analisar uma mensagem',
    texto: 'Cole o texto recebido para identificar possíveis tentativas de golpe.',
  },
  {
    para: '/provas?verificar=1',
    icone: Image,
    titulo: 'Verificar um arquivo',
    texto: 'Escolha uma imagem ou documento para procurar inconsistências. O arquivo não sai do seu aparelho.',
  },
]

export default function AnalyzeHubPage() {
  return (
    <>
      <TituloPagina titulo="O que você quer verificar?" subtitulo="Escolha uma opção. Vamos orientar você durante o processo." />

      <div className="grid gap-4 lg:grid-cols-3">
        {OPCOES.map((opcao, i) => (
          <Cartao key={opcao.para} className="flex flex-col p-6">
            <Link to={opcao.para} className="flex items-center gap-5">
              <BlocoIcone icone={opcao.icone} className="!h-16 !w-16" />
              <span>
                <span className="block text-[1.35rem] leading-tight font-bold">{opcao.titulo}</span>
                <span className="mt-1 block text-sm text-texto-3">Opção {String(i + 1).padStart(2, '0')}</span>
              </span>
            </Link>
            <p className="mt-5 flex-1 text-texto-2">{opcao.texto}</p>
            <LinkSeta to={opcao.para} className="mt-3 self-end text-lg">
              Escolher
            </LinkSeta>
          </Cartao>
        ))}
      </div>

      <Nota titulo="Importante">O resultado é uma indicação de risco. Ele não confirma que um crime aconteceu.</Nota>
    </>
  )
}
