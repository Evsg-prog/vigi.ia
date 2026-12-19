// Link para um canal oficial externo. Abre em nova aba, sem enviar dados do VIGIA.
import { ExternalLink } from 'lucide-react'
import { CANAIS } from '../data/catalog.js'
import { registrarEvento } from '../services/audit.js'

export function LinkOficial({ canal }) {
  const { nome, url } = CANAIS[canal]
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => registrarEvento('abrir_canal_oficial', canal)}
      className="inline-flex items-center gap-2 rounded-xl border border-borda bg-white px-3 py-2 text-sm font-bold text-verde-texto hover:border-verde"
    >
      {nome} <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">(abre em nova aba)</span>
    </a>
  )
}
