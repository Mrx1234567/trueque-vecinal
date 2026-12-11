import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Header from './components/Header'
import ItemCard from './components/ItemCard'
import ItemForm from './components/ItemForm'

const queryItems = () => supabase.from('items').select('*').order('id', { ascending: false })

export default function App() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const applyResult = useCallback(({ data, error }) => {
    if (error) setError(error.message)
    else {
      setError('')
      setItems(data ?? [])
    }
    setLoading(false)
  }, [])

  const fetchItems = useCallback(() => queryItems().then(applyResult), [applyResult])

  useEffect(() => {
    let active = true
    queryItems().then((result) => active && applyResult(result))
    return () => {
      active = false
    }
  }, [applyResult])

  return (
    <div className="min-h-screen">
      <Header />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10">
        <div className="mb-10 flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <h2 className="text-3xl font-black">El tablero del barrio</h2>
            <p className="font-display italic text-ink-soft">
              {loading ? 'Revisando el tablero…' : `${items.length} ${items.length === 1 ? 'cosa colgada' : 'cosas colgadas'} hoy`}
            </p>
          </div>
          {!showForm && (
            <button onClick={() => setShowForm(true)} className="btn-primary px-6 py-2.5 text-base">
              + Publicar Objeto
            </button>
          )}
        </div>

        {showForm && (
          <div className="mb-14">
            <ItemForm
              onCancel={() => setShowForm(false)}
              onCreated={() => {
                setShowForm(false)
                fetchItems()
              }}
            />
          </div>
        )}

        {error && (
          <p className="mb-8 border-l-4 border-tomato bg-tomato/10 px-4 py-3 text-ink">Error al cargar: {error}</p>
        )}

        {!loading && items.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-2xl italic text-ink-soft">El tablero está vacío…</p>
            <p className="mt-1 text-sm text-ink-soft">¡Sé el primero en colgar algo!</p>
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <ItemCard key={item.id} item={item} index={i} onUpdated={fetchItems} />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-dashed border-ink/20 py-6 text-center font-display text-sm italic text-ink-soft">
        Hecho con cariño entre vecinos
      </footer>
    </div>
  )
}
