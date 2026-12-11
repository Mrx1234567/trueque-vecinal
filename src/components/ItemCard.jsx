import { useState } from 'react'
import { supabase } from '../supabaseClient'
import ReserveModal from './ReserveModal'

const CATEGORY = {
  regalar: { label: 'Se regala', className: 'border-emerald-700 text-emerald-700' },
  vender: { label: 'Se vende', className: 'border-tomato text-tomato' },
  trueque: { label: 'Se cambia', className: 'border-sky-faded text-sky-faded' },
}

const STATUS = {
  disponible: { label: 'Disponible', className: 'text-emerald-700' },
  reservado: { label: 'Apartado', className: 'text-mustard' },
  intercambiado: { label: 'Ya se fue', className: 'text-ink-soft' },
}

const TILTS = ['rotate-1', '-rotate-1', 'rotate-[0.5deg]', '-rotate-2']
const TAPE_TILTS = ['-rotate-3', 'rotate-2', 'rotate-4', '-rotate-1']

export default function ItemCard({ item, index = 0, onUpdated }) {
  const [showModal, setShowModal] = useState(false)
  const isAvailable = item.status === 'disponible'
  const category = CATEGORY[item.category] ?? { label: item.category, className: 'border-ink text-ink' }
  const status = STATUS[item.status] ?? { label: item.status, className: 'text-ink-soft' }

  const handleConfirm = async (name) => {
    const { data, error } = await supabase
      .from('items')
      .update({ status: 'reservado', reserved_by: name })
      .eq('id', item.id)
      .eq('status', 'disponible') // evita apartar algo que otro vecino ya apartó
      .select()

    if (error) return 'No se pudo apartar: ' + error.message
    if (!data?.length) {
      setShowModal(false)
      alert('¡Uy! Alguien más lo apartó primero.')
      onUpdated?.()
      return null
    }
    setShowModal(false)
    onUpdated?.()
    return null
  }

  return (
    <>
      <article
        className={`paper-note flex flex-col p-3 pb-4 transition duration-200 hover:z-10 hover:rotate-0 hover:scale-[1.02] ${TILTS[index % TILTS.length]} ${!isAvailable ? 'opacity-90' : ''}`}
      >
        <span className={`tape -translate-x-1/2 ${TAPE_TILTS[index % TAPE_TILTS.length]}`} aria-hidden="true" />

        <div className="relative aspect-[4/3] w-full overflow-hidden border border-ink/10 bg-kraft/40">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.title}
              loading="lazy"
              className={`h-full w-full object-cover ${!isAvailable ? 'grayscale-[60%]' : ''}`}
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-lg italic text-ink-soft/60">
              sin foto
            </div>
          )}

          <span className={`stamp absolute right-2 top-2 -rotate-6 bg-paper-light/90 ${category.className}`}>
            {category.label}
          </span>
        </div>

        <div className="flex flex-1 flex-col px-1 pt-3">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-xl font-bold leading-tight">{item.title}</h2>
            {item.category === 'vender' && item.price != null && (
              <span className="shrink-0 font-display text-xl font-black text-tomato">
                ${Number(item.price).toLocaleString('es-MX')}
              </span>
            )}
          </div>

          {item.description && <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{item.description}</p>}

          <dl className="mt-3 space-y-0.5 border-t border-dashed border-ink/20 pt-2 text-sm">
            <div className="flex gap-1.5">
              <dt className="text-ink-soft">Colonia:</dt>
              <dd className="font-medium">{item.neighborhood}</dd>
            </div>
            {item.owner_contact && (
              <div className="flex gap-1.5">
                <dt className="text-ink-soft">Contacto:</dt>
                <dd className="font-medium break-all">{item.owner_contact}</dd>
              </div>
            )}
            <div className="flex gap-1.5">
              <dt className="text-ink-soft">Estado:</dt>
              <dd className={`font-semibold ${status.className}`}>{status.label}</dd>
            </div>
          </dl>

          <div className="mt-auto pt-4">
            {isAvailable ? (
              <button onClick={() => setShowModal(true)} className="btn-primary w-full">
                ¡Lo quiero!
              </button>
            ) : item.status === 'reservado' ? (
              <p className="rotate-[-1deg] border-2 border-dashed border-mustard bg-mustard/10 px-3 py-2 text-center font-display italic">
                Apartado por: <span className="font-bold not-italic">{item.reserved_by || 'un vecino'}</span>
              </p>
            ) : (
              <p className="py-2 text-center font-display italic text-ink-soft">Este ya encontró nuevo hogar ♥</p>
            )}
          </div>
        </div>
      </article>

      {showModal && <ReserveModal item={item} onConfirm={handleConfirm} onClose={() => setShowModal(false)} />}
    </>
  )
}
