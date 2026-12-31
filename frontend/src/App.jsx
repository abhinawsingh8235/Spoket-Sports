import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { TopBar } from './components/Navbar'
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

        <main className="flex-1 w-full">
          <Suspense
            fallback={
              <div className="max-w-7xl mx-auto px-4 py-8">
                <PageSkeleton />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route
                path="/shop"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <Shop />
                  </div>
                }
              />
              <Route
                path="/product/:id"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <ProductDetail />
                  </div>
                }
              />
              <Route
                path="/cart"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <Cart />
                  </div>
                }
              />
              <Route
                path="/checkout"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <Checkout />
                  </div>
                }
              />
              <Route
                path="/order-placed/:orderNo"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <OrderPlaced />
                  </div>
                }
              />
              <Route
                path="/track"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <Track />
                  </div>
                }
              />
              <Route
                path="/about"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <About />
                  </div>
                }
              />
              <Route
                path="/gallery"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <Gallery />
                  </div>
                }
              />
              <Route
                path="/videos"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <Videos />
                  </div>
                }
              />
              <Route
                path="/payment"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <PaymentInfo />
                  </div>
                }
              />
              <Route
                path="/contact"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <Contact />
                  </div>
                }
              />
              <Route
                path="/admin/login"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <AdminLogin />
                  </div>
                }
              />
              <Route
                path="/admin/forgot-password"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <ForgotPassword />
                  </div>
                }
              />
              <Route
                path="/admin/reset-password"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <ResetPassword />
                  </div>
                }
              />
              <Route
                path="/admin"
                element={
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                    <AdminDashboard />
                  </div>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>

        <Footer />
        <BottomBar />
      </div>
    </CartProvider>
  )
}
