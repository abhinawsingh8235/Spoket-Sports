import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { TopBar, DesktopSidebar } from './components/Navbar'
import BottomBar from './components/BottomBar'
import Footer from './components/Footer'
import { PageSkeleton } from './components/Skeleton'

const Home = lazy(() => import('./pages/public/Home'))
const Shop = lazy(() => import('./pages/public/Shop'))
const ProductDetail = lazy(() => import('./pages/public/ProductDetail'))
const Cart = lazy(() => import('./pages/public/Cart'))
const Checkout = lazy(() => import('./pages/public/Checkout'))
const OrderPlaced = lazy(() => import('./pages/public/OrderPlaced'))
const Track = lazy(() => import('./pages/public/Track'))
const About = lazy(() => import('./pages/public/About'))
const Gallery = lazy(() => import('./pages/public/Gallery'))
const Videos = lazy(() => import('./pages/public/Videos'))
const PaymentInfo = lazy(() => import('./pages/public/PaymentInfo'))
const Contact = lazy(() => import('./pages/public/Contact'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const ForgotPassword = lazy(() => import('./pages/admin/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/admin/ResetPassword'))

export default function App() {
  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-bg text-ink">
        <TopBar />

        <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 flex gap-6">
          <DesktopSidebar />

          <main className="flex-1 min-w-0">
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-placed/:orderNo" element={<OrderPlaced />} />
                <Route path="/track" element={<Track />} />
                <Route path="/about" element={<About />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/videos" element={<Videos />} />
                <Route path="/payment" element={<PaymentInfo />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/forgot-password" element={<ForgotPassword />} />
                <Route path="/admin/reset-password" element={<ResetPassword />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
        </div>

        <Footer />
        <BottomBar />
      </div>
    </CartProvider>
  )
}
