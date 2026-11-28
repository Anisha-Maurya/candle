import { useEffect, useRef, useState } from 'react'

// Review cards with arrows. Arrows only show when the cards don't all fit on screen.
export default function Testimonials({ items = [] }) {
  const ref = useRef(null)
  const [overflow, setOverflow] = useState(false)

  useEffect(() => {
    const check = () => { const el = ref.current; if (el) setOverflow(el.scrollWidth > el.clientWidth + 4) }
    check()
    addEventListener('resize', check)
    return () => removeEventListener('resize', check)
  }, [items])

  const scroll = dir => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' })
  if (!items.length) return null

  return (
    <section className="max-w-7xl mx-auto px-4 mt-24">
      <h2 className="text-4xl md:text-5xl mb-2 text-center">A Little Love, <em>in Every Review</em></h2>
      {items.some(i => i.sample) && <p className="text-center text-xs text-forest/50 mb-8">Sample reviews. They will be replaced with real customer reviews.</p>}
      <div className="relative">
        {overflow && <button onClick={() => scroll(-1)} aria-label="Previous reviews" className="absolute -left-2 md:-left-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-cream shadow border border-beige hover:bg-beige transition">←</button>}
        <div ref={ref} className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((r, i) => (
            <article key={i} className="snap-start shrink-0 w-72 sm:w-80 bg-cream border border-beige rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-sage/40 grid place-items-center text-sm">{r.name?.split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
                <div><p className="text-sm font-medium">{r.name}</p><p className="text-butter tracking-widest text-sm" aria-label={`${r.rating} out of 5 stars`}>{'★'.repeat(r.rating)}<span className="text-beige">{'★'.repeat(5 - r.rating)}</span></p></div>
              </div>
              <p className="text-sm text-forest/80">{r.text}</p>
              {r.product && <p className="label mt-4 text-[10px] opacity-60">Purchased: {r.product}</p>}
            </article>
          ))}
        </div>
        {overflow && <button onClick={() => scroll(1)} aria-label="Next reviews" className="absolute -right-2 md:-right-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-cream shadow border border-beige hover:bg-beige transition">→</button>}
      </div>
    </section>
  )
}