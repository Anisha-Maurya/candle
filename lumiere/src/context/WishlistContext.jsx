import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
const Ctx = createContext({ ids: [], toggle: async () => {} })
export const useWishlist = () => useContext(Ctx)
export function WishlistProvider({ children }) {
  const { user } = useAuth(), [ids, setIds] = useState([])
  useEffect(() => {
    if (!user) return setIds([])
    supabase.from('wishlist').select('product_id').eq('user_id', user.id)
      .then(({ data, error }) => { if (error) console.error('Wishlist load failed:', error.message); else setIds((data || []).map(x => x.product_id)) })
  }, [user])
  const toggle = async pid => {
    if (!user) return 'login'
    const on = ids.includes(pid)
    setIds(i => on ? i.filter(x => x !== pid) : [...i, pid])
    const { error } = on
      ? await supabase.from('wishlist').delete().match({ user_id: user.id, product_id: pid })
      : await supabase.from('wishlist').insert({ user_id: user.id, product_id: pid })
    if (error && error.code !== '23505') { setIds(i => on ? [...i, pid] : i.filter(x => x !== pid)); return error.message }
  }
  return <Ctx.Provider value={{ ids, toggle }}>{children}</Ctx.Provider>
}