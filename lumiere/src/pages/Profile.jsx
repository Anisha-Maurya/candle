import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
const TABS = ['Details', 'Orders', 'Addresses', 'Wishlist']
export default function Profile() {
  const { user, profile, signOut } = useAuth(), nav = useNavigate()
  const [tab, setTab] = useState('Details'), [orders, setO] = useState([]), [addrs, setA] = useState([]), [wish, setW] = useState([]), [msg, setMsg] = useState('')
  const [d, setD] = useState({ full_name: '', phone: '' }), [a, setAd] = useState({ line1: '', city: '', state: '', pincode: '', phone: '' })
  const load = async () => {
    const [o, ad, w] = await Promise.all([
      supabase.from('orders').select('*, order_items(*)').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('addresses').select('*').eq('user_id', user.id),
      supabase.from('wishlist').select('product_id, products(*)').eq('user_id', user.id)])
    setO(o.data || []); setA(ad.data || []); setW(w.data || [])
  }
  useEffect(() => { user && load() }, [user])
  useEffect(() => { profile && setD({ full_name: profile.full_name || '', phone: profile.phone || '' }) }, [profile])
  const flash = m => { setMsg(m); setTimeout(() => setMsg(''), 3000) }
  const saveD = async e => {
    e.preventDefault()
    if (d.full_name.trim().length < 2 || (d.phone && !/^\d{10}$/.test(d.phone))) return flash('Enter your name and a 10-digit phone.')
    const { error } = await supabase.from('profiles').update({ full_name: d.full_name.trim(), phone: d.phone }).eq('id', user.id)
    flash(error ? error.message : 'Saved.')
  }
  const addAddr = async e => {
    e.preventDefault()
    if (a.line1.length < 5 || !a.city || !/^\d{6}$/.test(a.pincode) || !/^\d{10}$/.test(a.phone)) return flash('Check the address, 6-digit pincode and 10-digit phone.')
    const { error } = await supabase.from('addresses').insert({ ...a, user_id: user.id })
    if (error) return flash(error.message)
    setAd({ line1: '', city: '', state: '', pincode: '', phone: '' }); load()
  }
  const delAddr = async id => { await supabase.from('addresses').delete().eq('id', id); load() }
  const unwish = async pid => { await supabase.from('wishlist').delete().match({ user_id: user.id, product_id: pid }); load() }
  return (<div className="max-w-4xl mx-auto px-4 py-12"><div className="flex justify-between items-center mb-6"><h1 className="text-5xl">My <em>Account</em></h1>
    <button className="btn-ghost" onClick={async () => { await signOut(); nav('/') }}>Logout</button></div>
    <div className="flex gap-2 flex-wrap mb-6">{TABS.map(t => <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-full text-sm border ${tab === t ? 'bg-forest text-cream' : 'border-beige'}`}>{t}</button>)}</div>
    {msg && <p className="text-sm mb-3">{msg}</p>}
    {tab === 'Details' && <form onSubmit={saveD} className="space-y-3 max-w-md"><p className="text-sm text-forest/60">{user.email}</p>
      <input className="input" placeholder="Full name" value={d.full_name} onChange={e => setD({ ...d, full_name: e.target.value })} />
      <input className="input" placeholder="Phone (10 digits)" value={d.phone} onChange={e => setD({ ...d, phone: e.target.value })} /><button className="btn">Save</button></form>}
    {tab === 'Orders' && <div className="space-y-3">{orders.length === 0 && <p>No orders yet.</p>}{orders.map(o => <div key={o.id} className="bg-cream border border-beige rounded-2xl p-4 text-sm">
      <div className="flex justify-between"><span>{new Date(o.created_at).toLocaleDateString()}</span><span>₹{o.total}</span></div>
      <p className="text-forest/60">Payment: {o.payment_status} · Status: {o.status}</p>
      <p className="mt-1">{o.order_items.map(i => `${i.name} × ${i.qty}`).join(', ')}</p></div>)}</div>}
    {tab === 'Addresses' && <div className="space-y-4">{addrs.map(x => <div key={x.id} className="bg-cream border border-beige rounded-2xl p-4 text-sm flex justify-between gap-3"><p>{x.line1}, {x.city}{x.state && `, ${x.state}`} - {x.pincode}<br />{x.phone}</p><button className="underline" onClick={() => delAddr(x.id)}>Delete</button></div>)}
      <form onSubmit={addAddr} className="grid sm:grid-cols-2 gap-3 max-w-xl">{[['line1', 'Address'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode'], ['phone', 'Phone']].map(([k, l]) => <input key={k} className="input" placeholder={l} value={a[k]} onChange={e => setAd({ ...a, [k]: e.target.value })} />)}<button className="btn sm:col-span-2">Add address</button></form></div>}
    {tab === 'Wishlist' && <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">{wish.length === 0 && <p>Your wishlist is empty.</p>}{wish.map(w => w.products && <div key={w.product_id}>
      <Link to={`/product/${w.products.slug}`}><div className="aspect-[4/5] rounded-2xl bg-beige overflow-hidden">{w.products.image_url && <img src={w.products.image_url} alt="" className="w-full h-full object-cover" />}</div><p className="mt-2">{w.products.name}</p></Link>
      <button className="text-xs underline" onClick={() => unwish(w.product_id)}>Remove</button></div>)}</div>}
  </div>)
}
