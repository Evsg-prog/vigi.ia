// Peças visuais básicas do VIGIA, no estilo do protótipo.
import { ArrowRight, Check, LoaderCircle } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'

function juntar(...classes) {
  return classes.filter(Boolean).join(' ')
}

export function Logo({ tamanho = 'md' }) {
  const grande = tamanho === 'lg'
  return (
    <span className="inline-flex items-center gap-2.5">
      <EscudoV className={grande ? 'h-12 w-11' : 'h-7 w-6'} />
      <span className={juntar('font-extrabold tracking-tight text-texto', grande ? 'text-4xl' : 'text-2xl')}>VIGIA</span>
    </span>
  )
}

export function EscudoV({ className = 'h-7 w-6', claro = false }) {
  // ID único por desenho: dois escudos na mesma página não podem dividir o mesmo degradê.
  const idGradiente = useId()
  return (
    <svg viewBox="0 0 32 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={idGradiente} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={claro ? '#ffffff' : '#16a57a'} />
          <stop offset="1" stopColor={claro ? '#ffffff' : '#0b5e45'} />
        </linearGradient>
      </defs>
      <path d="M16 1 2 6v10.5C2 25.4 8 32.3 16 35c8-2.7 14-9.6 14-18.5V6z" fill={`url(#${idGradiente})`} />
      <path d="m9.5 11 6.5 13 6.5-13" fill="none" stroke={claro ? '#12936b' : '#fff'} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function TituloPagina({ titulo, subtitulo }) {
  return (
    <header className="mb-5">
      <h1 className="text-[1.9rem] leading-tight font-extrabold tracking-tight text-texto sm:text-4xl">{titulo}</h1>
      {subtitulo && <p className="mt-1 text-[0.95rem] text-texto-2">{subtitulo}</p>}
    </header>
  )
}

export function TituloSecao({ children, acao }) {
  return (
    <div className="mt-7 mb-3 flex items-center justify-between gap-3">
      <h2 className="text-xl font-bold text-texto">{children}</h2>
      {acao}
    </div>
  )
}

export function Cartao({ children, className, as: Componente = 'div', ...props }) {
  return (
    <Componente className={juntar('rounded-3xl border border-borda bg-card shadow-card', className)} {...props}>
      {children}
    </Componente>
  )
}

const CORES_ICONE = {
  menta: 'bg-menta text-verde-texto',
  vermelho: 'bg-vermelho-claro text-vermelho',
  laranja: 'bg-laranja-claro text-laranja',
  azul: 'bg-azul-claro text-azul',
  branco: 'bg-white text-verde',
}

export function BlocoIcone({ icone: Icone, cor = 'menta', tamanho = 'md', className }) {
  const medidas = tamanho === 'sm' ? 'h-12 w-12 rounded-xl' : 'h-14 w-14 rounded-2xl'
  return (
    <span className={juntar('inline-flex shrink-0 items-center justify-center', medidas, CORES_ICONE[cor], className)}>
      <Icone className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
    </span>
  )
}

const CORES_ETIQUETA = {
  vermelho: 'bg-vermelho-claro text-vermelho',
  vinho: 'bg-vermelho-escuro text-white',
  laranja: 'bg-laranja-claro text-laranja',
  verde: 'bg-menta text-verde-texto',
  azul: 'bg-azul-claro text-azul',
  cinza: 'bg-nota text-texto-2',
}

export function Etiqueta({ children, cor = 'verde', className }) {
  return (
    <span className={juntar('inline-flex items-center rounded-full px-2.5 py-1 text-[0.68rem] font-bold tracking-[0.08em] uppercase', CORES_ETIQUETA[cor], className)}>
      {children}
    </span>
  )
}

export function BotaoPrimario({ children, carregando, className, seta = true, icone: Icone, ...props }) {
  return (
    <button
      type="button"
      className={juntar(
        'gradiente-verde inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl px-6 text-lg font-bold text-white shadow-botao transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
      disabled={carregando || props.disabled}
      {...props}
    >
      {carregando ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : Icone && <Icone className="h-5 w-5" aria-hidden="true" />}
      {children}
      {seta && !carregando && <ArrowRight className="h-5 w-5" aria-hidden="true" />}
    </button>
  )
}

export function BotaoContorno({ children, className, ...props }) {
  return (
    <button
      type="button"
      className={juntar(
        'inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-verde bg-white px-6 text-lg font-bold text-verde-escuro transition hover:bg-menta disabled:opacity-60',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function LinkSeta({ to, children, className }) {
  return (
    <Link to={to} className={juntar('inline-flex items-center gap-1.5 font-bold text-verde-texto hover:underline', className)}>
      {children} <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  )
}

export function Rotulo({ htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-xs font-bold tracking-[0.12em] text-texto-2 uppercase">
      {children}
    </label>
  )
}

export const classeCampo =
  'w-full rounded-2xl border border-borda bg-white px-5 py-4 text-base text-texto shadow-card placeholder:text-texto-3 focus:border-verde focus:outline-none focus:ring-2 focus:ring-verde/30'

/** Caixa de aviso com barra verde à esquerda (padrão do protótipo). */
export function Nota({ titulo, children, className }) {
  return (
    <div className={juntar('relative mt-7 overflow-hidden rounded-2xl bg-nota py-4 pr-5 pl-7 text-sm text-texto-2', className)} role="note">
      <span className="absolute top-4 bottom-4 left-0 w-1 rounded-r bg-verde" aria-hidden="true" />
      {titulo && <p className="font-bold text-verde-texto">{titulo}</p>}
      <div>{children}</div>
    </div>
  )
}

/** Lista "O que vamos observar" / "Por que recebeu esse alerta?". */
export function ListaVerificacao({ itens, icone: Icone = Check, cor = 'menta' }) {
  return (
    <Cartao className="px-5 py-2">
      <ul className="divide-y divide-borda">
        {itens.map((item) => (
          <li key={item.titulo} className="flex items-center gap-4 py-3.5">
            <span className={juntar('inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', CORES_ICONE[cor])}>
              {typeof Icone === 'string' ? <span className="text-xl font-bold">{Icone}</span> : <Icone className="h-5 w-5" aria-hidden="true" />}
            </span>
            <div>
              <p className="font-bold text-texto">{item.titulo}</p>
              <p className="text-sm text-texto-2">{item.explicacao}</p>
            </div>
          </li>
        ))}
      </ul>
    </Cartao>
  )
}

export function Carregando({ texto = 'Carregando…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-texto-2" role="status">
      <LoaderCircle className="h-5 w-5 animate-spin text-verde" aria-hidden="true" /> {texto}
    </div>
  )
}

export function ErroCarregamento({ erro, aoTentarNovamente }) {
  return (
    <div className="rounded-2xl border border-vermelho/30 bg-vermelho-claro p-5 text-sm text-vermelho-escuro" role="alert">
      <p className="font-bold">Algo deu errado.</p>
      <p>{erro?.message ?? 'Não foi possível carregar os dados.'} Isso não significa que não existam registros.</p>
      {aoTentarNovamente && (
        <button type="button" onClick={aoTentarNovamente} className="mt-3 font-bold underline">
          Tentar novamente
        </button>
      )}
    </div>
  )
}

export function Vazio({ titulo, children, acao }) {
  return (
    <div className="rounded-3xl border border-dashed border-verde/40 bg-white/60 px-6 py-10 text-center">
      <p className="font-bold text-texto">{titulo}</p>
      {children && <p className="mt-1 text-sm text-texto-2">{children}</p>}
      {acao && <div className="mt-4">{acao}</div>}
    </div>
  )
}

/** Mensagem curta após uma ação (sucesso ou recusa). */
export function Aviso({ tipo = 'sucesso', children }) {
  const estilos = {
    sucesso: 'border-verde/30 bg-menta text-verde-escuro',
    erro: 'border-vermelho/30 bg-vermelho-claro text-vermelho-escuro',
    info: 'border-borda bg-white text-texto-2',
  }
  return (
    <div className={juntar('aparecer mt-4 rounded-2xl border px-4 py-3 text-sm font-medium', estilos[tipo])} role={tipo === 'erro' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}

export function RodapeDemo({ children }) {
  return <p className="mt-6 text-center text-xs text-texto-3">{children}</p>
}
