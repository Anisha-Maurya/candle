// Razorpay -> this URL. Confirms payments even if the customer closes the browser.
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'
export const config = { api: { bodyParser: false } }
const raw = req => new Promise((ok, no) => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => ok(Buffer.concat(c))); req.on('error', no) })
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const body = await raw(req)
  const sig = String(req.headers['x-razorpay-signature'] || '')
  const exp = crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '').update(body).digest('hex')
  if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return res.status(400).json({ error: 'Bad signature' })
  const ev = JSON.parse(body.toString()), p = ev.payload?.payment?.entity
  if (['payment.captured', 'order.paid'].includes(ev.event) && p?.order_id) {
    const db = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    await db.rpc('mark_paid', { oid: p.order_id, pid: p.id })
  }
  res.json({ ok: true })
}
