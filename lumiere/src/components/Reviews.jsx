import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
export default function Reviews({ productId }) {
  const { user, profile } = useAuth()
  const [list, setList] = useState(null), [rating, setRating] = useState(5), [body, setBody] = useState(''), [msg, setMsg] = useState('')
  const load = () => supabase.from('reviews').select('*').eq('product_id', productId).order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [productId])
  const submit = async e => {
    e.preventDefault(); setMsg('')
    if (body.trim().length < 10 || body.length > 500) return setMsg('Write 10 to 500 characters.')
    const { error } = await supabase.from('reviews').insert({ user_id: user.id, product_id: productId, rating, body: body.trim(), author_name: profile?.full_name || 'Customer' })
    if (error) return setMsg(error.code === '23505' ? 'You have already reviewed this candle.' : error.message)
    setBody(''); load()
  }
  const del = async id => { await supabase.from('reviews').delete().eq('id', id); load() }
  const avg = list?.length ? (list.reduce((s, r) => s + r.rating, 0) / list.length).toFixed(1) : null
  return (<section className="max-w-6xl mx-auto px-4 pb-16">
    <h2 className="text-3xl mb-1">Reviews</h2>{avg && <p className="text-sm text-forest/60 mb-4">★ {avg} from {list.length} review{list.length > 1 ? 's' : ''}</p>}
    {list === null && <p>Loading…</p>}{list?.length === 0 && <p className="text-forest/60 mb-4">No reviews yet. Be the first.</p>}
    <div className="space-y-3 mb-8">{list?.map(r => <div key={r.id} className="bg-cream border border-beige rounded-2xl p-4">
      <p className="text-sm font-medium">{r.author_name} <span className="text-butter ml-2">{'★'.repeat(r.rating)}</span></p><p className="text-sm mt-1">{r.body}</p>
      {user?.id === r.user_id && <button onClick={() => del(r.id)} className="text-xs underline mt-2">Delete</button>}</div>)}</div>
    {user ? <form onSubmit={submit} className="space-y-3 max-w-md"><select className="input" value={rating} onChange={e => setRating(+e.target.value)}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}</select>
      <textarea className="input" rows="3" maxLength="500" placeholder="Share your experience" value={body} onChange={e => setBody(e.target.value)} />
      {msg && <p className="text-sm text-red-700">{msg}</p>}<button className="btn">Post review</button></form>
      : <p className="text-sm"><Link to="/login" className="underline">Log in</Link> to write a review.</p>}
  </section>)
}
