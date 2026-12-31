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
const LegalPolicies = lazy(() => import('./pages/public/LegalPolicies'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const ForgotPassword = lazy(() => import('./pages/admin/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/admin/ResetPassword'))

const PAGE_CONTAINER = 'max-w-[1480px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-10'

export default function App() {
  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-bg text-ink">
        <TopBar />

        <main className="flex-1 w-full">
          <Suspense
            fallback={
              <div className={PAGE_CONTAINER}>
                <PageSkeleton />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route
                path="/shop"
                element={
                  <div className={PAGE_CONTAINER}>
                    <Shop />
                  </div>
                }
              />
              <Route
                path="/product/:id"
                element={
                  <div className={PAGE_CONTAINER}>
                    <ProductDetail />
                  </div>
                }
              />
              <Route
                path="/cart"
                element={
                  <div className={PAGE_CONTAINER}>
                    <Cart />
                  </div>
                }
              />
              <Route
                path="/checkout"
                element={
                  <div className={PAGE_CONTAINER}>
                    <Checkout />
                  </div>
                }
              />
              <Route
                path="/order-placed/:orderNo"
                element={
                  <div className={PAGE_CONTAINER}>
                    <OrderPlaced />
                  </div>
                }
              />
              <Route
                path="/track"
                element={
                  <div className={PAGE_CONTAINER}>
                    <Track />
                  </div>
                }
              />
              <Route
                path="/about"
                element={
                  <div className={PAGE_CONTAINER}>
                    <About />
                  </div>
                }
              />
              <Route
                path="/gallery"
                element={
                  <div className={PAGE_CONTAINER}>
                    <Gallery />
                  </div>
                }
              />
              <Route
                path="/videos"
                element={
                  <div className={PAGE_CONTAINER}>
                    <Videos />
                  </div>
                }
              />
              <Route
                path="/payment"
                element={
                  <div className={PAGE_CONTAINER}>
                    <PaymentInfo />
                  </div>
                }
              />
              <Route
                path="/contact"
                element={
                  <div className={PAGE_CONTAINER}>
                    <Contact />
                  </div>
                }
              />
              <Route
                path="/privacy-policy"
                element={
                  <div className={PAGE_CONTAINER}>
                    <LegalPolicies activeSection="privacy" />
                  </div>
                }
              />
              <Route
                path="/terms"
                element={
                  <div className={PAGE_CONTAINER}>
                    <LegalPolicies activeSection="terms" />
                  </div>
                }
              />
              <Route
                path="/shipping-policy"
                element={
                  <div className={PAGE_CONTAINER}>
                    <LegalPolicies activeSection="shipping" />
                  </div>
                }
              />
              <Route
                path="/refund-policy"
                element={
                  <div className={PAGE_CONTAINER}>
                    <LegalPolicies activeSection="refund" />
                  </div>
                }
              />
              <Route
                path="/admin/login"
                element={
                  <div className={PAGE_CONTAINER}>
                    <AdminLogin />
                  </div>
                }
              />
              <Route
                path="/admin/forgot-password"
                element={
                  <div className={PAGE_CONTAINER}>
                    <ForgotPassword />
                  </div>
                }
              />
              <Route
                path="/admin/reset-password"
                element={
                  <div className={PAGE_CONTAINER}>
                    <ResetPassword />
                  </div>
                }
              />
              <Route
                path="/admin"
                element={
                  <div className={PAGE_CONTAINER}>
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
