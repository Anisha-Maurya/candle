import { useState, useEffect } from 'react'
import { getContent } from '../services/api'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
export default function Auth({ mode }) {
   const signup = mode === 'signup', { signIn, signUp } = useAuth(), nav = useNavigate()
  const [img, setImg] = useState('')
  useEffect(() => { getContent().then(c => setImg(c.auth?.image || '')).catch(() => {}) }, [])

  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' }), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [msg, setMsg] = useState('')
  const on = k => e => setF({ ...f, [k]: e.target.value })
  const submit = async e => {
    e.preventDefault(); setErr('')
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email.')
    if (f.password.length < 8) return setErr('Password must be at least 8 characters.')
    if (signup && f.name.trim().length < 2) return setErr('Enter your full name.')
    if (signup && f.password !== f.confirm) return setErr('Passwords do not match.')
    setBusy(true)
    const { data, error } = signup ? await signUp(f.email, f.password, f.name.trim()) : await signIn(f.email, f.password)
    setBusy(false)
    if (error) return setErr(error.message)
    if (signup && !data.session) return setMsg('Check your email to confirm your account.')
    nav('/')
  }
  return (<div className="grid md:grid-cols-2 min-h-[80vh]"><div className="relative hidden md:block bg-sage/40">
      {img && <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-t from-forest/70 via-transparent to-transparent" />
      <p className="absolute bottom-10 left-10 right-10 text-cream font-serif italic text-3xl">Made slowly. Loved deeply. Lit beautifully.</p>
    </div>
    <form onSubmit={submit} className="p-8 md:p-16 self-center w-full max-w-md mx-auto space-y-4"><h1 className="text-5xl">{signup ? 'Join the glow' : 'Welcome back'}</h1>
      {signup && <input className="input" placeholder="Full name" value={f.name} onChange={on('name')} />}
      <input className="input" type="email" placeholder="Email" value={f.email} onChange={on('email')} />
      <input className="input" type="password" placeholder="Password" value={f.password} onChange={on('password')} />
      {signup && <input className="input" type="password" placeholder="Confirm password" value={f.confirm} onChange={on('confirm')} />}
      {err && <p className="text-sm text-red-700">{err}</p>}{msg && <p className="text-sm">{msg}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create Account' : 'Login'}</button>
      <p className="text-sm">{signup ? <>Have an account? <Link className="underline" to="/login">Login</Link></> : <>New here? <Link className="underline" to="/signup">Sign up</Link></>}</p></form></div>)
}
