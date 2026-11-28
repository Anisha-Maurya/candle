import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
export default function CartDrawer() {
  const { items, open, setOpen, setQty, remove, subtotal } = useCart()
  return (<div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`}>
    <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-forest/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`} />
    <aside className={`absolute right-0 top-0 h-full w-full max-w-md bg-cream p-6 flex flex-col transition-transform duration-300 ${open ? '' : 'translate-x-full'}`}>
      <div className="flex justify-between items-center mb-4"><h2 className="text-3xl">Your Bag</h2><button onClick={() => setOpen(false)} aria-label="Close">✕</button></div>
      <div className="flex-1 overflow-y-auto space-y-4">
        {items.length === 0 && <p className="text-forest/60">Your bag is empty. Let's find a scent you love.</p>}
        {items.map(i => <div key={i.id} className="flex gap-3 items-center">
          <div className="w-16 h-16 rounded-xl bg-beige overflow-hidden">{i.image_url && <img src={i.image_url} alt="" className="w-full h-full object-cover" />}</div>
          <div className="flex-1 text-sm"><p>{i.name}</p><p className="text-forest/60">₹{i.price}</p>
            <div className="flex items-center gap-2 mt-1"><button onClick={() => setQty(i.id, i.qty - 1)} className="w-7 h-7 rounded-full border border-beige">−</button>{i.qty}<button onClick={() => setQty(i.id, i.qty + 1)} className="w-7 h-7 rounded-full border border-beige">+</button>
              <button onClick={() => remove(i.id)} className="ml-auto text-xs underline">Remove</button></div></div></div>)}
      </div>
      <div className="pt-4 border-t border-beige"><div className="flex justify-between mb-3"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
        <Link to="/checkout" onClick={() => setOpen(false)} className={`btn w-full ${items.length ? '' : 'pointer-events-none opacity-40'}`}>Checkout</Link></div>
    </aside></div>)
}
