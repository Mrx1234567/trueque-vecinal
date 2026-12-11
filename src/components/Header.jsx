export default function Header() {
  return (
    <header className="relative">
      <div className="bg-ink text-paper-light">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 pb-6 pt-7 text-center">
          <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.35em] text-mustard">
            ✦ Mercadito de barrio · Abierto todos los días ✦
          </p>
          <h1 className="font-display text-4xl font-black italic leading-none tracking-tight sm:text-6xl">
            Trueque <span className="text-emerald-400 not-italic">Vecinal</span>
          </h1>
          <p className="mt-3 max-w-md font-display text-base italic text-kraft">
            Lo que a ti te sobra, a tu vecino le hace falta.
          </p>
        </div>
      </div>
      <div className="awning" aria-hidden="true" />
    </header>
  )
}
