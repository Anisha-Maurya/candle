import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getContent } from '../services/api'
import { supabase } from '../lib/supabase'
export default function Footer() {
  const [c, setC] = useState({}), [email, setEmail] = useState(''), [msg, setMsg] = useState('')
  useEffect(() => { getContent().then(setC).catch(() => {}) }, [])
  const subscribe = async e => {
    e.preventDefault()
    const { error } = await supabase.from('subscribers').insert({ email: email.trim().toLowerCase() })
    setMsg(!error ? 'Thank you ♡' : error.code === '23505' ? 'You are already subscribed.' : 'Please enter a valid email.'); if (!error) setEmail('')
  }
  const ct = c.contact || {}, so = Object.entries(c.socials || {}).filter(([, v]) => v)
  const cols = { Shop: [['All Candles', '/shop'], ['Gifts', '/shop?cat=gifts'], ['Our Story', '/story']], 'Customer Care': [['Shipping', '/policy/shipping'], ['Returns & Refunds', '/policy/refund'], ['Contact Us', '/policy/contact']], Legal: [['Privacy Policy', '/policy/privacy'], ['Terms & Conditions', '/policy/terms'], ['My Account', '/profile']] }
  return (<footer className="bg-forest text-cream mt-24"><div className="max-w-7xl mx-auto px-4 py-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
    <div><p className="font-serif text-3xl italic">Lumière</p><p className="text-sm opacity-70 mt-3">Hand-poured candles for slow living and little moments of happiness.</p>
      <div className="flex gap-3 mt-4 text-sm">{so.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer" className="underline capitalize">{k}</a>)}</div></div>
    {Object.entries(cols).map(([h, ls]) => <div key={h}><p className="label mb-3">{h}</p>{ls.map(([t, to]) => <Link key={t} to={to} className="block text-sm opacity-80 py-1 hover:opacity-100">{t}</Link>)}</div>)}
    <div><p className="label mb-3">Visit Us</p><div className="text-sm opacity-80 space-y-1">{ct.address && <p>{ct.address}</p>}{ct.email && <p>{ct.email}</p>}{ct.phone && <p>{ct.phone}</p>}</div>
      <p className="label mt-6 mb-2">Stay for the little things</p>
      <form onSubmit={subscribe} className="flex gap-2"><input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="input !bg-transparent !text-cream !border-cream/30" /><button className="btn !bg-butter !text-forest">Join</button></form>{msg && <p className="text-xs mt-2">{msg}</p>}</div>
  </div><p className="text-xs text-center opacity-60 pb-8">© {new Date().getFullYear()} Lumière. Secure payments by Razorpay.</p></footer>)
}
