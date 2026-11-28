import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts, getCategories, getWishlist, toggleWish } from '../services/api'
import { useAuth } from '../context/AuthContext'
import ProductCard from '../components/ProductCard'
export default function Shop() {
  const [params, setParams] = useSearchParams(), { user } = useAuth()
  const [products, setP] = useState(null), [cats, setC] = useState([]), [wish, setWish] = useState([]), [err, setErr] = useState('')
  const cat = params.get('cat') || '', q = (params.get('q') || '').toLowerCase(), max = Number(params.get('max')) || 0
  useEffect(() => { Promise.all([getProducts(), getCategories()]).then(([p, c]) => { setP(p); setC(c) }).catch(e => setErr(e.message)) }, [])
  useEffect(() => { user && getWishlist(user.id).then(w => setWish(w.map(x => x.product_id))) }, [user])
  const set = (k, v) => { const n = new URLSearchParams(params); v && v !== '0' ? n.set(k, v) : n.delete(k); setParams(n) }
  const list = useMemo(() => (products || []).filter(p => (!cat || p.categories?.slug === cat) && (!max || p.price <= max) && (!q || ((p.name || '') + (p.notes || '')).toLowerCase().includes(q))), [products, cat, q, max])
  const onWish = async p => { if (!user) return alert('Please log in to save favourites.'); const on = wish.includes(p.id); await toggleWish(user.id, p.id, on); setWish(w => on ? w.filter(x => x !== p.id) : [...w, p.id]) }
  return (<div className="max-w-7xl mx-auto px-4 py-12"><h1 className="text-5xl mb-6">The <em>Collection</em></h1>
    <div className="flex flex-wrap gap-3 mb-8">
      <select className="input !w-auto" value={cat} onChange={e => set('cat', e.target.value)}><option value="">All scents</option>{cats.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>
      <select className="input !w-auto" value={max} onChange={e => set('max', e.target.value)}><option value="0">Any price</option><option value="600">Under ₹600</option><option value="800">Under ₹800</option><option value="1200">Under ₹1200</option></select>
      <input className="input !w-auto" placeholder="Search" value={params.get('q') || ''} onChange={e => set('q', e.target.value)} /></div>
    {err && <p className="text-red-700">{err}</p>}{!products && !err && <p>Loading…</p>}
    {products && list.length === 0 && <p>Nothing matches. Try clearing filters.</p>}
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4 md:gap-6">{list.map(p => <ProductCard key={p.id} p={p} wished={wish.includes(p.id)} onWish={onWish} />)}</div></div>)
}
