import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const db = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const token = (req.headers.get('Authorization') || '').replace('Bearer ', '')
    const { data: { user } } = await db.auth.getUser(token)
    if (!user) {
      return new Response(JSON.stringify({ error: 'Not logged in' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { items, address } = await req.json()
    if (!Array.isArray(items) || !items.length || !address?.line1) {
      return new Response(JSON.stringify({ error: 'Invalid order' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: prods } = await db
      .from('products')
      .select('id,name,price,stock,is_active')
      .in('id', items.map((i: { id: string }) => i.id))

    let total = 0
    const lines: Array<{ product_id: string; name: string; price: number; qty: number }> = []

    for (const i of items) {
      const p = prods?.find((x) => x.id === i.id)
      const qty = parseInt(i.qty, 10)
      if (!p || !p.is_active || !(qty > 0) || qty > p.stock) {
        return new Response(JSON.stringify({ error: `${p?.name || 'Item'} is unavailable` }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      total += p.price * qty
      lines.push({ product_id: p.id, name: p.name, price: p.price, qty })
    }

    const keyId = Deno.env.get('RAZORPAY_KEY_ID')!
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')!
    const amountPaise = Math.round(total * 100)

    const rzRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Basic ' + btoa(`${keyId}:${keySecret}`),
      },
      body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt: `rcpt_${Date.now()}` }),
    })
    const rz = await rzRes.json()

    if (!rz.id) {
      return new Response(JSON.stringify({ error: 'Payment gateway error' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: order, error } = await db
      .from('orders')
      .insert({ user_id: user.id, total, address, razorpay_order_id: rz.id })
      .select()
      .single()

    if (error) {
      return new Response(JSON.stringify({ error: 'Could not create order' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    await db.from('order_items').insert(lines.map((l) => ({ ...l, order_id: order.id })))

    return new Response(
      JSON.stringify({
        order_id: order.id,
        razorpay_order_id: rz.id,
        amount: rz.amount,
        key: keyId,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message || 'Server error' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})