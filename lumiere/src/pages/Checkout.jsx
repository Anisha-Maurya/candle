import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
export default function Checkout() {
  const { items, subtotal, clear } = useCart(), { session } = useAuth(), nav = useNavigate()
  const [a, setA] = useState({ line1: '', city: '', pincode: '', phone: '' }), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [done, setDone] = useState(false)
  const call = (path, body) => fetch(`/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify(body) }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Request failed'); return j })
  const pay = async e => {
    e.preventDefault(); setErr('')
    if (!/^\d{6}$/.test(a.pincode) || !/^\d{10}$/.test(a.phone) || a.line1.length < 5 || !a.city) return setErr('Please complete a valid address (6-digit pincode, 10-digit phone).')
    setBusy(true)
    try {
      const o = await call('create-order', { items: items.map(i => ({ id: i.id, qty: i.qty })), address: a })
      new window.Razorpay({ key: o.key, amount: o.amount, currency: 'INR', order_id: o.razorpay_order_id, name: 'Lumière',
        handler: async r => { try { await call('verify-payment', { ...r, order_id: o.order_id }); clear(); setDone(true) } catch (x) { setErr(x.message) } },
        modal: { ondismiss: () => setBusy(false) } }).open()
    } catch (x) { setErr(x.message); setBusy(false) }
  }
  if (done) return <div className="p-20 text-center"><h1 className="text-5xl">Thank you ♡</h1><p className="mt-3">Payment verified. Your order is confirmed.</p><button className="btn mt-6" onClick={() => nav('/shop')}>Keep browsing</button></div>
  if (!items.length) return <p className="p-20 text-center">Your bag is empty.</p>
  return (<form onSubmit={pay} className="max-w-lg mx-auto p-6 space-y-3"><h1 className="text-4xl">Checkout</h1>
    {[['line1', 'Address'], ['city', 'City'], ['pincode', 'Pincode'], ['phone', 'Phone']].map(([k, l]) => <input key={k} className="input" placeholder={l} value={a[k]} onChange={e => setA({ ...a, [k]: e.target.value })} />)}
    <p>Subtotal: ₹{subtotal.toFixed(2)} <span className="text-xs text-forest/60">(final price confirmed server-side)</span></p>{err && <p className="text-sm text-red-700">{err}</p>}
    <button className="btn w-full" disabled={busy}>{busy ? 'Processing…' : 'Pay with Razorpay'}</button></form>)
}
