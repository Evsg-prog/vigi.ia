// Janela sobreposta acessível (usa o <dialog> nativo do navegador).
import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

export function Modal({ aberto, aoFechar, titulo, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialogo = ref.current
    if (aberto && !dialogo.open) dialogo.showModal()
    if (!aberto && dialogo.open) dialogo.close()
  }, [aberto])

  return (
    <dialog
      ref={ref}
      onClose={aoFechar}
      onClick={(e) => e.target === ref.current && aoFechar()}
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-3xl bg-fundo p-0 text-texto shadow-2xl backdrop:bg-texto/40"
      aria-labelledby="titulo-modal"
    >
      <div className="p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="titulo-modal" className="text-2xl font-extrabold">
            {titulo}
          </h2>
          <button type="button" onClick={aoFechar} className="rounded-full p-2 hover:bg-menta" aria-label="Fechar">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </dialog>
  )
}
