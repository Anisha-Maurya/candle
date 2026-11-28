import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Auth from './pages/Auth'
import Story from './pages/Story'
import Checkout from './pages/Checkout'
import { useAuth } from './context/AuthContext'
function Protected({ children }) { const { user, loading } = useAuth(); return loading ? null : user ? children : <Navigate to="/login" /> }
export default function App() {
  return (<><Navbar /><CartDrawer />
    <main className="min-h-[70vh]"><Routes>
      <Route path="/" element={<Home />} /><Route path="/shop" element={<Shop />} /><Route path="/product/:slug" element={<Product />} /><Route path="/story" element={<Story />} />
      <Route path="/login" element={<Auth mode="login" />} /><Route path="/signup" element={<Auth mode="signup" />} />
      <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
     
      <Route path="*" element={<p className="p-20 text-center">Page not found.</p>} />
    </Routes></main><Footer /></>)
}
