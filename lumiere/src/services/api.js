// All DB access lives here so components never touch Supabase directly.
import { supabase } from '../lib/supabase'
const unwrap = ({ data, error }) => { if (error) throw error; return data }
export const getProducts = () => supabase.from('products').select('*, categories(name,slug)').eq('is_active', true).order('created_at', { ascending: false }).then(unwrap)
export const getProduct = (slug) => supabase.from('products').select('*, categories(name)').eq('slug', slug).single().then(unwrap)
export const getCategories = () => supabase.from('categories').select('*').then(unwrap)
export const getContent = async () => Object.fromEntries((await supabase.from('site_content').select('*').then(unwrap)).map(r => [r.key, r.value]))
export const getWishlist = (uid) => supabase.from('wishlist').select('product_id').eq('user_id', uid).then(unwrap)
export const toggleWish = (uid, pid, on) => on
  ? supabase.from('wishlist').delete().match({ user_id: uid, product_id: pid }).then(unwrap)
  : supabase.from('wishlist').insert({ user_id: uid, product_id: pid }).then(unwrap)
