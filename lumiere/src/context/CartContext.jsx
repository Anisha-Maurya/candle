import { createContext, useContext, useEffect, useState } from 'react'
const Ctx = createContext()
export const useCart = () => useContext(Ctx)
// Cart persists in localStorage; prices are re-verified server-side at checkout.
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem('cart')) || [] } catch { return [] } })
  const [open, setOpen] = useState(false)
  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items])
  const add = (p, qty = 1) => { setItems(i => i.find(x => x.id === p.id) ? i.map(x => x.id === p.id ? { ...x, qty: Math.min(x.qty + qty, p.stock) } : x) : [...i, { id: p.id, name: p.name, price: p.price, image_url: p.image_url, stock: p.stock, qty }]); setOpen(true) }
  const setQty = (id, qty) => setItems(i => i.map(x => x.id === id ? { ...x, qty: Math.max(1, Math.min(qty, x.stock)) } : x))
  const remove = id => setItems(i => i.filter(x => x.id !== id))
  const clear = () => setItems([])
  const count = items.reduce((s, x) => s + x.qty, 0), subtotal = items.reduce((s, x) => s + x.qty * x.price, 0)
  return <Ctx.Provider value={{ items, add, setQty, remove, clear, count, subtotal, open, setOpen }}>{children}</Ctx.Provider>
}
