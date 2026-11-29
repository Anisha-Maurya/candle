import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getContent } from '../services/api'
// TEMPLATE TEXT. Replace [brackets] with your real details and have the policies reviewed before going live.
const P = {
  shipping: ['Shipping Information', ['We ship across India within [2-3] business days of your order being placed.', 'Delivery usually takes [4-7] business days depending on your location. Shipping charges, if any, are shown at checkout.', 'You will receive tracking details by email or phone once your order ships.']],
  refund: ['Return & Refund Policy', ['If your candle arrives damaged or incorrect, contact us within [48 hours] of delivery with a photo and your order number.', 'We will replace the item or refund the amount to your original payment method within [5-7] business days after approval.', 'Candles that have been lit or used cannot be returned unless faulty.']],
  privacy: ['Privacy Policy', ['We collect your name, email, phone number and delivery address only to process orders and support you.', 'Payments are handled by Razorpay. We do not store your card or UPI details.', 'We never sell your personal data. You can ask us to delete your account and data at any time by contacting us.']],
  terms: ['Terms & Conditions', ['By placing an order you agree to provide accurate information and to pay the listed price in INR.', 'Prices, stock and availability may change without notice. We may cancel an order if an item is unavailable and will refund any payment made.', 'These terms are governed by the laws of India. [Add your business name and registered address.]']],
  contact: ['Contact Us', ['We are happy to help with orders, gifting and fragrance questions.']],
}
export default function Policy() {
  const { slug } = useParams(), [c, setC] = useState({})
  useEffect(() => { getContent().then(x => setC(x.contact || {})).catch(() => {}) }, [])
  const page = P[slug]
  if (!page) return <p className="p-20 text-center">Page not found.</p>
  return (<div className="max-w-2xl mx-auto px-4 py-16"><h1 className="text-5xl mb-8">{page[0]}</h1>
    <div className="space-y-4 text-forest/80">{page[1].map((t, i) => <p key={i}>{t}</p>)}</div>
    {slug === 'contact' && <div className="mt-6 space-y-1">{c.address && <p>{c.address}</p>}{c.email && <p>Email: {c.email}</p>}{c.phone && <p>Phone: {c.phone}</p>}{!c.address && !c.email && !c.phone && <p className="text-sm text-forest/60">Contact details coming soon.</p>}</div>}
  </div>)
}
