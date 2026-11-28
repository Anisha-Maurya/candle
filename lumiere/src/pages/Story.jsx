import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getContent } from '../services/api'

export default function Story() {
  const [s, setS] = useState(null)
  useEffect(() => { getContent().then(c => setS(c.Story || {})).catch(() => setS({})) }, [])
  if (!s) return <p className="p-20 text-center">Loading…</p>
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-5xl md:text-6xl text-center">{s.title} <em>{s.accent}</em></h1>
      {s.image && <img src={s.image} alt="" className="w-full aspect-[4/3] object-cover rounded-3xl my-10" />}
      <p className="text-lg text-forest/80 whitespace-pre-line">{s.long_text || s.text}</p>
      {s.quote && <p className="text-3xl italic font-serif text-sage text-center my-10">“{s.quote}”</p>}
      <div className="text-center"><Link to="/shop" className="btn">Explore the Collection</Link></div>
    </div>
  )
}