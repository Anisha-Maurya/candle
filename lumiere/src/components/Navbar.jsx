import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
export default function Navbar() {
  const [menu, setMenu] = useState(false), [scrolled, setScrolled] = useState(false), [q, setQ] = useState('')
  const { count, setOpen } = useCart(), { user, signOut, isAdmin } = useAuth(), nav = useNavigate()
  useEffect(() => { const f = () => setScrolled(scrollY > 20); addEventListener('scroll', f); return () => removeEventListener('scroll', f) }, [])
  const links = [['/', 'Home'], ['/shop', 'Shop'], ['/shop?cat=gifts', 'Gifts'], ['/story', 'Our Story']]
  const acct = user ? [['/profile', 'Account'], ...(isAdmin ? [['/admin', 'Admin']] : [])] : [['/login', 'Login']]
  const search = e => { e.preventDefault(); nav(`/shop?q=${encodeURIComponent(q)}`); setMenu(false) }
  return (<header className={`sticky top-0 z-40 border-b transition ${scrolled ? 'bg-ivory/95 backdrop-blur border-beige' : 'bg-ivory border-transparent'}`}>
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
      <Link to="/" className="font-serif text-2xl italic">Lumière</Link>
      <nav className="hidden md:flex gap-8 text-sm">{links.map(([to, t]) => <NavLink key={t} to={to} className="hover:text-sage">{t}</NavLink>)}</nav>
      <div className="flex items-center gap-3 text-sm">
        <form onSubmit={search} className="hidden lg:block"><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search scents…" className="input !py-2 w-44" aria-label="Search" /></form>
        <span className="hidden sm:flex gap-3">{acct.map(([to, t]) => <Link key={t} to={to} className="hover:text-sage">{t}</Link>)}{user && <button onClick={signOut} className="hover:text-sage">Logout</button>}</span>
        <button onClick={() => setOpen(true)} className="relative px-3 py-2" aria-label="Open bag">Bag
          {count > 0 && <span key={count} className="absolute -top-1 -right-1 bg-butter text-forest text-[10px] w-5 h-5 rounded-full grid place-items-center animate-up">{count}</span>}</button>
        <button className="md:hidden p-2" onClick={() => setMenu(!menu)} aria-label="Menu"><span className="block w-5 h-0.5 bg-forest mb-1.5" /><span className={`block h-0.5 bg-forest transition-all ${menu ? 'w-5' : 'w-3'}`} /></button>
      </div></div>
    {menu && <div className="md:hidden px-4 pb-4 space-y-3 animate-up">
      <form onSubmit={search}><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search scents…" className="input" /></form>
      {[...links, ...acct].map(([to, t]) => <Link key={t} to={to} onClick={() => setMenu(false)} className="block py-1">{t}</Link>)}
      {user && <button onClick={() => { signOut(); setMenu(false) }}>Logout</button>}</div>}
  </header>)
}
