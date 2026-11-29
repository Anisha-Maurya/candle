import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
export default function ProductCard({ p }) {
  const { add } = useCart(), { ids, toggle } = useWishlist(), nav = useNavigate()
  const wished = ids.includes(p.id)
  const onHeart = async () => {
    const r = await toggle(p.id)
    if (r === 'login') nav('/login')
    else if (r) alert(`Could not update wishlist: ${r}`)
  }
  return (<article className="group">
    <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-beige shadow-sm">
      <Link to={`/product/${p.slug}`}>{p.image_url
        ? <>
            <img src={p.image_url} alt={p.name} loading="lazy" className="w-full h-full object-cover transition duration-700 group-hover:scale-105" />
            {p.image_url2 && <img src={p.image_url2} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />}
          </>
        : <div className="w-full h-full grid place-items-center p-4 text-center font-serif italic text-2xl text-forest/40">{p.name}</div>}</Link>
      {p.is_new && <span className="label absolute top-3 left-3 bg-butter px-3 py-1 rounded-full">New</span>}
      <button onClick={onHeart} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} className={`absolute top-3 right-3 w-9 h-9 rounded-full bg-cream/90 transition active:scale-125 ${wished ? 'text-red-500' : ''}`}>{wished ? '♥' : '♡'}</button>
      <button disabled={p.stock < 1} onClick={() => add(p)} className="btn absolute bottom-3 left-3 right-3 md:translate-y-14 md:group-hover:translate-y-0">{p.stock < 1 ? 'Sold out' : 'Add to Bag'}</button>
    </div>
    <div className="pt-3 px-1"><h3 className="text-xl">{p.name}</h3><p className="text-sm text-forest/60">{p.notes}</p><p className="mt-1">₹{p.price}</p></div>
  </article>)
}