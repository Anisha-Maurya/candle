import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
const OCC = [['Birthday', 'Warm, cheerful scents for a birthday glow.'], ['Anniversary', 'Romantic florals and soft vanilla.'], ['Best Friend', 'Cosy, comforting picks they will love.'], ['Self-Love', 'Calming scents for slow evenings.'], ['Festive Gifting', 'Rich, woody scents for celebrations.'], ['Just Because', 'A small surprise, no reason needed.']]
export default function GiftSection() {
  const [occ, setOcc] = useState(0), [budget, setBudget] = useState(800), nav = useNavigate()
  return (<section className="max-w-7xl mx-auto px-4 mt-24">
    <h2 className="text-4xl md:text-5xl text-center">A Little Something <em>for Someone Special</em></h2>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-8">{OCC.map(([t, d], i) => <button key={t} onClick={() => setOcc(i)} className={`text-left rounded-3xl p-6 border transition ${occ === i ? 'bg-sage/30 border-sage' : 'bg-cream border-beige hover:border-sage'}`}><h3 className="text-2xl">{t}</h3><p className="text-sm text-forest/70 mt-1">{d}</p></button>)}</div>
    <div className="mt-8 bg-beige/60 rounded-3xl p-6 flex flex-wrap items-center gap-4 justify-center">
      <p className="font-serif text-xl">Gift finder: {OCC[occ][0]} under</p>
      <select className="input !w-auto" value={budget} onChange={e => setBudget(+e.target.value)}>{[600, 800, 1200, 2000].map(b => <option key={b} value={b}>₹{b}</option>)}</select>
      <button className="btn" onClick={() => nav(`/shop?cat=gifts&max=${budget}`)}>Find the Perfect Gift</button>
      <Link to="/shop?cat=gifts" className="btn-ghost">See all gifts</Link></div></section>)
}
