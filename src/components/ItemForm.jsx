import { useState } from 'react'
import { supabase } from '../supabaseClient'

const INITIAL = {
  title: '',
  description: '',
  category: 'regalar',
  price: '',
  neighborhood: '',
  owner_contact: '',
}

export default function ItemForm({ onCreated, onCancel }) {
  const [form, setForm] = useState(INITIAL)
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      let image_url = null

      if (file) {
        const ext = file.name.split('.').pop()
        const path = `${crypto.randomUUID()}.${ext}`
        const { error: uploadError } = await supabase.storage.from('fotos_trueque').upload(path, file)
        if (uploadError) throw uploadError
        image_url = supabase.storage.from('fotos_trueque').getPublicUrl(path).data.publicUrl
      }

      const { error: insertError } = await supabase.from('items').insert({
        title: form.title,
        description: form.description,
        category: form.category,
        price: form.category === 'vender' && form.price !== '' ? Number(form.price) : null,
        neighborhood: form.neighborhood,
        owner_contact: form.owner_contact,
        image_url,
        status: 'disponible',
      })
      if (insertError) throw insertError

      setForm(INITIAL)
      setFile(null)
      onCreated?.()
    } catch (err) {
      setError(err.message ?? 'Ocurrió un error al publicar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="paper-note mx-auto max-w-2xl rotate-[-0.4deg] px-6 pb-6 pt-9 sm:px-10">
      <span className="tape -translate-x-1/2 -rotate-2" aria-hidden="true" />

      <h2 className="text-3xl font-black italic">Pon tu puesto</h2>
      <p className="mb-6 text-sm text-ink-soft">Llena la etiqueta y cuélgala en el tablero del barrio.</p>

      <div className="space-y-5">
        <div>
          <span className="label">Foto</span>
          <label className="flex cursor-pointer items-center gap-3 border-2 border-dashed border-ink/25 px-4 py-3 text-sm text-ink-soft transition hover:border-emerald-700 hover:text-ink">
            <span className="font-display text-2xl" aria-hidden="true">📷</span>
            <span className="truncate">{file ? file.name : 'Toca para elegir una foto'}</span>
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
        </div>

        <div>
          <label htmlFor="title" className="label">¿Qué ofreces?</label>
          <input id="title" name="title" required value={form.title} onChange={handleChange} className="field text-lg" placeholder="Bicicleta infantil" />
        </div>

        <div>
          <label htmlFor="description" className="label">Cuéntanos más</label>
          <textarea id="description" name="description" rows={2} value={form.description} onChange={handleChange} className="field resize-none" placeholder="Estado, medidas, detalles…" />
        </div>

        <fieldset>
          <legend className="label">¿Cómo lo quieres mover?</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {[
              ['regalar', 'Regalar'],
              ['vender', 'Vender'],
              ['trueque', 'Trueque'],
            ].map(([value, text]) => (
              <label
                key={value}
                className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition ${
                  form.category === value ? 'border-ink bg-ink text-paper-light' : 'border-ink/25 text-ink-soft hover:border-ink'
                }`}
              >
                <input type="radio" name="category" value={value} checked={form.category === value} onChange={handleChange} className="sr-only" />
                {text}
              </label>
            ))}
          </div>
        </fieldset>

        {form.category === 'vender' && (
          <div className="max-w-[12rem]">
            <label htmlFor="price" className="label">Precio (MXN)</label>
            <input id="price" name="price" type="number" min="0" step="0.01" required value={form.price} onChange={handleChange} className="field font-display text-xl font-bold" placeholder="$0" />
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="neighborhood" className="label">Colonia</label>
            <input id="neighborhood" name="neighborhood" required value={form.neighborhood} onChange={handleChange} className="field" placeholder="Del Valle" />
          </div>
          <div>
            <label htmlFor="owner_contact" className="label">Contacto</label>
            <input id="owner_contact" name="owner_contact" required value={form.owner_contact} onChange={handleChange} className="field" placeholder="WhatsApp o correo" />
          </div>
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-tomato">{error}</p>}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn-ghost">Cancelar</button>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Colgando etiqueta…' : 'Publicar'}
        </button>
      </div>
    </form>
  )
}
