import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const db = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  const { data: { user } } = await db.auth.getUser((req.headers.authorization || '').replace('Bearer ', ''))
  if (!user) return res.status(401).json({ error: 'Not logged in' })
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body || {}
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex')
  if (expected !== razorpay_signature) return res.status(400).json({ error: 'Signature mismatch' })
  const { data: order } = await db.from('orders').update({ payment_status: 'paid', razorpay_payment_id }).eq('id', order_id).eq('user_id', user.id).eq('razorpay_order_id', razorpay_order_id).select('*, order_items(*)').single()
  if (!order) return res.status(404).json({ error: 'Order not found' })
  for (const i of order.order_items) await db.rpc('decrement_stock', { pid: i.product_id, n: i.qty })
  res.json({ ok: true })
}
