import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getProduct } from '../services/api'
import { useCart } from '../context/CartContext'
import Reviews from '../components/Reviews'
export default function Product() {
  const { slug } = useParams(), { add } = useCart(), [p, setP] = useState(null), [qty, setQty] = useState(1), [err, setErr] = useState('')
  useEffect(() => { getProduct(slug).then(setP).catch(() => setErr('Product not found.')) }, [slug])
  if (err) return <p className="p-20 text-center">{err}</p>
  if (!p) return <p className="p-20 text-center">Loading…</p>
  return (<><div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-10">
    <div className="aspect-[4/5] rounded-3xl bg-beige overflow-hidden">{p.image_url && <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />}</div>
    <div className="self-center"><p className="label">{p.categories?.name}</p><h1 className="text-5xl my-3">{p.name}</h1><p className="text-forest/70">{p.description}</p><p className="mt-3 text-sm">Notes: {p.notes}</p>
      <p className="text-2xl mt-4">₹{p.price}</p>
      <div className="flex gap-3 mt-6 items-center"><input type="number" min="1" max={p.stock} value={qty} onChange={e => setQty(Math.max(1, +e.target.value))} className="input !w-20" />
        <button disabled={p.stock < 1} onClick={() => add(p, qty)} className="btn">{p.stock < 1 ? 'Sold out' : 'Add to Bag'}</button></div></div></div>
    <Reviews productId={p.id} /></>)
}
