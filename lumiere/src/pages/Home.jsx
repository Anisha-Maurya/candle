import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, getCategories, getContent } from '../services/api'
import ProductCard from '../components/ProductCard'
import Testimonials from '../components/Testimonials'
import GiftSection from '../components/GiftSection'
import StorySection from "../components/StorySection";
export default function Home() {
  const [products, setP] = useState(null), [cats, setC] = useState([]), [content, setContent] = useState({}), [err, setErr] = useState('')
  useEffect(() => { Promise.all([getProducts(), getCategories(), getContent()]).then(([p, c, s]) => { setP(p); setC(c); setContent(s) }).catch(e => setErr(e.message)) }, [])
  const hero = content.hero || {}
  return (<>
    <section className="grid md:grid-cols-12 min-h-[80vh]">
      <div className="md:col-span-7 bg-beige min-h-[40vh]">{hero.image && <img src={hero.image} alt="" className="w-full h-full object-cover" />}</div>
      <div className="md:col-span-5 p-8 md:p-14 flex flex-col justify-center animate-up">
        <span className="label bg-butter self-start px-3 py-1 rounded-full mb-6">Hand-poured with love</span>
        <h1 className="text-[clamp(2.5rem,6vw,5rem)] leading-[1.05]">{hero.title || 'Your space. Your scent.'} <em>{hero.accent || 'Your little escape.'}</em></h1>
        <p className="mt-5 text-forest/70 max-w-md">{hero.text || 'Discover fragrances that turn ordinary moments into beautiful memories.'}</p>
        <div className="flex flex-wrap gap-3 mt-8"><Link to="/shop" className="btn">Explore the Collection</Link><Link to="/shop?cat=gifts" className="btn-ghost">Find Your Scent</Link></div>
      </div></section>
    <section className="max-w-7xl mx-auto px-4 mt-24"><h2 className="text-4xl md:text-5xl mb-8 text-center">Scents That Feel <em>Like You</em></h2>
      <div className="flex gap-5 md:gap-8 overflow-x-auto md:justify-center pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{cats.map(c => <Link key={c.id} to={`/shop?cat=${c.slug}`} className="group shrink-0 w-24 sm:w-28 lg:w-32 text-center">
        <div className="aspect-square rounded-full overflow-hidden bg-sage/40 shadow-sm">
          {c.image_url && <img src={c.image_url} alt={c.name} loading="lazy" className="w-full h-full object-cover transition duration-700 group-hover:scale-110" />}</div>
        <h3 className="mt-3 text-base md:text-lg leading-tight">{c.name}</h3><span className="label text-[10px] opacity-60 group-hover:opacity-100">Explore</span></Link>)}</div></section>
    <section className="max-w-7xl mx-auto px-4 mt-24"><h2 className="text-4xl md:text-5xl mb-8 text-center">Freshly Poured, <em>Just for You</em></h2>
      {err && <p className="text-red-700">Couldn't load products: {err}. Check your .env and run supabase/schema.sql.</p>}
      {!products && !err && <p>Loading…</p>}
      {products?.length === 0 && <p>No products yet. Add some in Supabase.</p>}
      <div className="grid grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-4 md:gap-6">{products?.filter(p => p.is_new).slice(0, 5).map(p => <ProductCard key={p.id} p={p} />)}</div></section>
            <GiftSection />
            <StorySection data={content.story} />
        <Testimonials items={content.testimonials} />
  </>)
}
