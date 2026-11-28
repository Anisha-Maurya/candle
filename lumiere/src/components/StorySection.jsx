import { Link } from 'react-router-dom'

// "Art of candle making" trust section. Text and photo come from site_content -> 'story'.
export default function StorySection({ data }) {
  const s = data || {}
  const points = s.points || []
  if (!data) return null
  return (
    <section className="max-w-7xl mx-auto px-4 mt-24">
      <div className="grid md:grid-cols-2 gap-8 md:gap-14 items-center">
        <div className="aspect-[4/3] md:aspect-[4/5] rounded-3xl overflow-hidden bg-beige shadow-sm">
          {s.image && <img src={s.image} alt="Candles being made by hand" loading="lazy" className="w-full h-full object-cover" />}
        </div>
        <div>
          <span className="label opacity-60">Our story</span>
          <h2 className="text-4xl md:text-5xl mt-3 leading-tight">{s.title} <em>{s.accent}</em></h2>
          <p className="mt-5 text-forest/75 max-w-lg">{s.text}</p>
          {s.quote && <p className="mt-6 text-2xl md:text-3xl italic font-serif text-sage">“{s.quote}”</p>}
          <Link to="/story" className="btn mt-8">Discover Our Story</Link>
        </div>
      </div>
      {points.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 border-y border-beige py-8">
          {points.map((p, i) => (
            <div key={i} className="text-center px-2">
              <p className="font-serif text-xl">{p.title}</p>
              <p className="text-xs text-forest/60 mt-1">{p.text}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}