import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
const STATUSES = ['placed', 'packed', 'shipped', 'delivered', 'cancelled']
const blank = { name: '', slug: '', description: '', notes: '', price: '', stock: '', category_id: '', image_url: '', is_new: false, is_bestseller: false, is_active: true }
const slugify = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
// Access is enforced by the database (RLS + is_admin()); this route check only hides the page.
export default function Admin() {
  const { isAdmin, loading, user, profile } = useAuth()
  const [tab, setTab] = useState('Dashboard'), [products, setP] = useState([]), [cats, setC] = useState([]), [orders, setO] = useState([]), [customers, setN] = useState(0), [form, setForm] = useState(null), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  const load = async () => {
    const [p, c, o, u] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }), supabase.from('categories').select('*'),
      supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'customer')])
    setP(p.data || []); setC(c.data || []); setO(o.data || []); setN(u.count || 0)
  }
  useEffect(() => { isAdmin && load() }, [isAdmin])
  if (loading || (user && !profile)) return <p className="p-20 text-center">Loading…</p>
  if (!isAdmin) return <Navigate to="/" replace />
  const flash = m => { setMsg(m); setTimeout(() => setMsg(''), 4000) }
  const paid = orders.filter(o => o.payment_status === 'paid'), sales = paid.reduce((s, o) => s + Number(o.total), 0)
  const top = Object.entries(paid.flatMap(o => o.order_items).reduce((r, i) => ({ ...r, [i.name]: (r[i.name] || 0) + i.qty }), {})).sort((x, y) => y[1] - x[1]).slice(0, 5)
  const save = async e => {
    e.preventDefault(); const f = form, price = Number(f.price), stock = parseInt(f.stock)
    if (f.name.trim().length < 2 || !(price >= 0) || !(stock >= 0)) return flash('Enter a name, a valid price and stock.')
    const row = { name: f.name.trim(), slug: f.slug || slugify(f.name), description: f.description, notes: f.notes, price, stock, category_id: f.category_id || null, image_url: f.image_url || null, is_new: f.is_new, is_bestseller: f.is_bestseller, is_active: f.is_active }
    setBusy(true); const { error } = f.id ? await supabase.from('products').update(row).eq('id', f.id) : await supabase.from('products').insert(row); setBusy(false)
    if (error) return flash(error.message); setForm(null); flash('Saved.'); load()
  }
  const upload = async file => {
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 2e6) return flash('Choose an image under 2 MB.')
    const path = `products/${Date.now()}-${file.name.replace(/[^a-z0-9.]/gi, '_')}`
    const { error } = await supabase.storage.from('product-images').upload(path, file)
    if (error) return flash(error.message)
    setForm(f => ({ ...f, image_url: supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl }))
  }
  const patch = async (id, v) => { const { error } = await supabase.from('products').update(v).eq('id', id); error ? flash(error.message) : load() }
  const del = async p => { if (!confirm(`Delete ${p.name}?`)) return; const { error } = await supabase.from('products').delete().eq('id', p.id); error ? flash('This product has orders, so deactivate it instead.') : load() }
  const setStatus = async (id, status) => { const { error } = await supabase.from('orders').update({ status }).eq('id', id); error ? flash(error.message) : load() }
  const F = (k, l, type = 'text') => <label className="block text-sm">{l}<input type={type} className="input mt-1" value={form[k] ?? ''} onChange={e => setForm({ ...form, [k]: e.target.value })} /></label>
  return (<div className="max-w-6xl mx-auto px-4 py-10"><h1 className="text-5xl mb-6">Admin</h1>
    <div className="flex gap-2 flex-wrap mb-6">{['Dashboard', 'Products', 'Orders'].map(t => <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-full text-sm border ${tab === t ? 'bg-forest text-cream' : 'border-beige'}`}>{t}</button>)}</div>
    {msg && <p className="mb-4 text-sm bg-butter/50 rounded-xl p-3">{msg}</p>}
    {tab === 'Dashboard' && <div><div className="grid grid-cols-2 md:grid-cols-3 gap-4">{[['Total sales', `₹${sales.toFixed(2)}`], ['Paid orders', paid.length], ['Customers', customers]].map(([l, v]) => <div key={l} className="bg-cream border border-beige rounded-2xl p-5"><p className="label opacity-60">{l}</p><p className="text-3xl font-serif mt-1">{v}</p></div>)}</div>
      <div className="grid md:grid-cols-2 gap-6 mt-8"><div><h2 className="text-2xl mb-2">Bestsellers</h2>{top.length === 0 && <p className="text-sm">No paid orders yet.</p>}{top.map(([n, q]) => <p key={n} className="text-sm">{n} · {q} sold</p>)}</div>
        <div><h2 className="text-2xl mb-2">Recent orders</h2>{orders.slice(0, 5).map(o => <p key={o.id} className="text-sm">{new Date(o.created_at).toLocaleDateString()} · ₹{o.total} · {o.payment_status} · {o.status}</p>)}</div></div></div>}
    {tab === 'Products' && !form && <div><button className="btn mb-4" onClick={() => setForm(blank)}>Add product</button><div className="space-y-2">{products.map(p => <div key={p.id} className="bg-cream border border-beige rounded-2xl p-3 flex flex-wrap items-center gap-3 text-sm">
      <div className="w-12 h-12 rounded-lg bg-beige overflow-hidden">{p.image_url && <img src={p.image_url} alt="" className="w-full h-full object-cover" />}</div>
      <span className="flex-1 min-w-[8rem]">{p.name} · ₹{p.price}</span>
      <label>Stock <input type="number" min="0" defaultValue={p.stock} className="input !w-20 !py-1" onBlur={e => +e.target.value !== p.stock && patch(p.id, { stock: parseInt(e.target.value) || 0 })} /></label>
      <label><input type="checkbox" checked={p.is_active} onChange={e => patch(p.id, { is_active: e.target.checked })} /> Active</label>
      <button className="underline" onClick={() => setForm({ ...p, category_id: p.category_id ?? '' })}>Edit</button><button className="underline" onClick={() => del(p)}>Delete</button></div>)}</div></div>}
    {tab === 'Products' && form && <form onSubmit={save} className="grid sm:grid-cols-2 gap-4 max-w-2xl">{F('name', 'Name')}{F('slug', 'URL slug (auto if empty)')}{F('price', 'Price (₹)', 'number')}{F('stock', 'Stock', 'number')}{F('notes', 'Fragrance notes')}
      <label className="block text-sm">Category<select className="input mt-1" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}><option value="">None</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label className="block text-sm sm:col-span-2">Description<textarea className="input mt-1" rows="3" value={form.description ?? ''} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
      <div className="sm:col-span-2 text-sm">Image <input type="file" accept="image/*" onChange={e => upload(e.target.files[0])} />{form.image_url && <img src={form.image_url} alt="" className="w-24 h-24 object-cover rounded-xl mt-2" />}</div>
      <div className="sm:col-span-2 flex gap-4 text-sm">{[['is_new', 'New arrival'], ['is_bestseller', 'Bestseller'], ['is_active', 'Active']].map(([k, l]) => <label key={k}><input type="checkbox" checked={form[k]} onChange={e => setForm({ ...form, [k]: e.target.checked })} /> {l}</label>)}</div>
      <div className="sm:col-span-2 flex gap-3"><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button></div></form>}
    {tab === 'Orders' && <div className="space-y-3">{orders.length === 0 && <p>No orders yet.</p>}{orders.map(o => <div key={o.id} className="bg-cream border border-beige rounded-2xl p-4 text-sm">
      <div className="flex flex-wrap justify-between gap-2"><span>{new Date(o.created_at).toLocaleString()} · ₹{o.total} · payment: <b>{o.payment_status}</b></span>
        <select className="input !w-auto !py-1" value={o.status} onChange={e => setStatus(o.id, e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
      <p className="mt-1">{o.order_items.map(i => `${i.name} × ${i.qty}`).join(', ')}</p>
      {o.address && <p className="text-forest/60 mt-1">{o.address.line1}, {o.address.city} - {o.address.pincode} · {o.address.phone}</p>}</div>)}</div>}
  </div>)
}
