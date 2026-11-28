import { Link } from 'react-router-dom'
import { useState } from 'react'
export default function Footer() {
  const [sent, setSent] = useState(false)
  // TODO: persist emails in a `subscribers` table or a mailing service.
  const cols = { Shop: [['All Candles', '/shop'], ['Gifts', '/shop?cat=gifts']], Account: [['Login', '/login'], ['Sign up', '/signup']] }
  return (<footer className="bg-forest text-cream mt-24"><div className="max-w-7xl mx-auto px-4 py-16 grid gap-10 md:grid-cols-4">
    <div><p className="font-serif text-3xl italic">Lumière</p><p className="text-sm opacity-70 mt-3">Hand-poured candles for slow living and little moments of happiness.</p></div>
    {Object.entries(cols).map(([h, ls]) => <div key={h}><p className="label mb-3">{h}</p>{ls.map(([t, to]) => <Link key={t} to={to} className="block text-sm opacity-80 py-1 hover:opacity-100">{t}</Link>)}</div>)}
    <div><p className="label mb-3">Stay for the little things</p>
      {sent ? <p className="text-sm">Thank you ♡</p> : <form onSubmit={e => { e.preventDefault(); setSent(true) }} className="flex gap-2"><input required type="email" placeholder="Email" className="input !bg-transparent !text-cream !border-cream/30" /><button className="btn !bg-butter !text-forest">Join</button></form>}</div>
  </div><p className="text-xs text-center opacity-60 pb-8">© {new Date().getFullYear()} Lumière. Payments via Razorpay.</p></footer>)
}
