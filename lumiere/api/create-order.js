// Vercel serverless function. Prices come from the DB, never from the browser.
import { createClient } from '@supabase/supabase-js'
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const db = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  const { data: { user } } = await db.auth.getUser((req.headers.authorization || '').replace('Bearer ', ''))
  if (!user) return res.status(401).json({ error: 'Not logged in' })
  const { items, address } = req.body || {}
  if (!Array.isArray(items) || !items.length || !address?.line1) return res.status(400).json({ error: 'Invalid order' })
  const { data: prods } = await db.from('products').select('id,name,price,stock,is_active').in('id', items.map(i => i.id))
  let total = 0; const lines = []
  for (const i of items) {
    const p = prods?.find(x => x.id === i.id), qty = parseInt(i.qty)
    if (!p || !p.is_active || !(qty > 0) || qty > p.stock) return res.status(400).json({ error: `${p?.name || 'Item'} is unavailable` })
    total += p.price * qty; lines.push({ product_id: p.id, name: p.name, price: p.price, qty })
  }
  const rz = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(`${process.env.VITE_RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64') },
    body: JSON.stringify({ amount: Math.round(total * 100), currency: 'INR', receipt: `rcpt_${Date.now()}` }) }).then(r => r.json())
  if (!rz.id) return res.status(502).json({ error: 'Payment gateway error' })
  const { data: order, error } = await db.from('orders').insert({ user_id: user.id, total, address, razorpay_order_id: rz.id }).select().single()
  if (error) return res.status(500).json({ error: 'Could not create order' })
  await db.from('order_items').insert(lines.map(l => ({ ...l, order_id: order.id })))
  res.json({ order_id: order.id, razorpay_order_id: rz.id, amount: rz.amount, key: process.env.VITE_RAZORPAY_KEY_ID })
}
