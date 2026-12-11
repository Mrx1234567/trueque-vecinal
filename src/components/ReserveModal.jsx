import { useEffect, useRef, useState } from 'react'

export default function ReserveModal({ item, onConfirm, onClose }) {
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    setSaving(true)
    setError('')
    const err = await onConfirm(trimmed)
    if (err) {
      setError(err)
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-title"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="paper-note w-full max-w-sm -rotate-1 px-6 pb-6 pt-8"
      >
        <span className="tape -translate-x-1/2 rotate-2" aria-hidden="true" />
        <p className="text-xs font-semibold uppercase tracking-widest text-ink-soft">Apartando</p>
        <h3 id="reserve-title" className="mb-4 text-2xl font-bold leading-tight">
          {item.title}
        </h3>

        <label htmlFor="reserved-name" className="label">
          ¿Cómo te llamas? (para que el dueño sepa quién lo apartó)
        </label>
        <input
          id="reserved-name"
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          required
          className="field text-lg"
          placeholder="Doña Lupita"
        />

        {error && <p className="mt-3 text-sm text-tomato">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-ghost">
            Mejor no
          </button>
          <button type="submit" disabled={saving || !name.trim()} className="btn-primary">
            {saving ? 'Apartando…' : '¡Apártalo!'}
          </button>
        </div>
      </form>
    </div>
  )
}
