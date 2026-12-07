import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CreditCard, Banknote, ArrowLeft, ShoppingBag } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import {
  getSettings,
  DEFAULT_SETTINGS,
  calculateOrderTotals,
} from '../../api/settings'
import { createOrder, verifyPayment } from '../../api/orders'
import { launchLiveRazorpay } from '../../api/razorpay'
import { formatRupees } from '../../components/Price'
import Button from '../../components/Button'
import Skeleton from '../../components/Skeleton'
import MockPaymentSheet from '../../components/MockPaymentSheet'

function validateForm(values) {
  const errors = {}
  if (!values.name.trim()) {
    errors.name = 'Full name is required.'
  }
  const cleanPhone = values.phone.trim()
  if (!cleanPhone) {
    errors.phone = 'Phone number is required.'
  } else if (!/^\d{10}$/.test(cleanPhone)) {
    errors.phone = 'Enter a valid 10-digit phone number.'
  }
  if (!values.address.trim()) {
    errors.address = 'Delivery address is required.'
  }
  const cleanPin = values.pincode.trim()
  if (!cleanPin) {
    errors.pincode = 'Pincode is required.'
  } else if (!/^\d{6}$/.test(cleanPin)) {
    errors.pincode = 'Enter a valid 6-digit pincode.'
  }
  return errors
}

export default function Checkout() {
  const navigate = useNavigate()
  const { items, subtotal, clearCart } = useCart()

  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [loadingSettings, setLoadingSettings] = useState(true)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    pincode: '',
  })
  const [errors, setErrors] = useState({})
  const [paymentMethod, setPaymentMethod] = useState('online')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [mockPayment, setMockPayment] = useState(null)
  const [verifyingMock, setVerifyingMock] = useState(false)

  useEffect(() => {
    let active = true
    getSettings()
      .then((data) => {
        if (active && data) setSettings(data)
      })
      .catch(() => {
        // Keep default settings if fetch fails
      })
      .finally(() => {
        if (active) setLoadingSettings(false)
      })
    return () => {
      active = false
    }
  }, [])

  const { deliveryCharge, isFreeDelivery, total } = calculateOrderTotals(
    subtotal,
    settings
  )
  const codLimit = Number(settings.cod_limit) || 0
  const codAllowed = codLimit > 0 && total <= codLimit

  useEffect(() => {
    if (!codAllowed && paymentMethod === 'cod') {
      setPaymentMethod('online')
    }
  }, [codAllowed, paymentMethod])

  if (items.length === 0 && !mockPayment) {
    return (
      <section className="bg-card rounded-2xl p-8 border border-gray-100 shadow-xs text-center space-y-4">
        <ShoppingBag
          className="w-12 h-12 mx-auto text-primary-dark"
          aria-hidden="true"
        />
        <h1 className="text-2xl font-semibold text-ink">Your cart is empty</h1>
        <p className="text-gray-600">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold"
        >
          Browse Shop
        </Link>
      </section>
    )
  }

  function handleChange(field) {
    return (e) => {
      const value = e.target.value
      setForm((prev) => ({ ...prev, [field]: value }))
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: '' }))
      }
    }
  }

  function goToOrderPlaced(orderData) {
    try {
      sessionStorage.setItem(
        `spoket_order_${orderData.order_no}`,
        JSON.stringify(orderData)
      )
    } catch {
      // Ignore storage errors
    }
    navigate(`/order-placed/${orderData.order_no}`, {
      state: { order: orderData },
    })
  }

  async function handlePaymentVerified(orderRes, customer, rzpResponse) {
    const verified = await verifyPayment(orderRes.order_no, rzpResponse)
    clearCart()
    goToOrderPlaced({
      order_no: orderRes.order_no,
      total: orderRes.total,
      payment_status: verified.payment_status || 'paid',
      payment_method: 'online',
      customerName: customer.name,
      customerPhone: customer.phone,
    })
  }

  function handlePaymentPending(orderRes, customer) {
    goToOrderPlaced({
      order_no: orderRes.order_no,
      total: orderRes.total,
      payment_status: 'pending',
      payment_method: 'online',
      razorpay: orderRes.razorpay,
      customerName: customer.name,
      customerPhone: customer.phone,
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError('')

    const nextErrors = validateForm(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const customer = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      pincode: form.pincode.trim(),
    }

    setSubmitting(true)
    try {
      const res = await createOrder({
        customer,
        items: items.map((item) => ({
          product_id: item.product_id,
          qty: item.qty,
        })),
        payment_method: paymentMethod,
      })

      if (paymentMethod === 'cod') {
        clearCart()
        goToOrderPlaced({
          order_no: res.order_no,
          total: res.total,
          payment_status: res.payment_status,
          payment_method: 'cod',
        })
        return
      }

      // Online payment flow (Section 7)
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        setMockPayment({ res, customer })
        setSubmitting(false)
        return
      }

      await launchLiveRazorpay({
        razorpay: res.razorpay,
        orderNo: res.order_no,
        customerName: customer.name,
        customerPhone: customer.phone,
        onSuccess: async (rzpResponse) => {
          try {
            await handlePaymentVerified(res, customer, rzpResponse)
          } catch {
            handlePaymentPending(res, customer)
          }
        },
        onFailureOrDismiss: () => {
          handlePaymentPending(res, customer)
        },
      })
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        'Could not place your order. Please try again.'
      setSubmitError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleMockSuccess() {
    if (!mockPayment) return
    setVerifyingMock(true)
    try {
      await handlePaymentVerified(mockPayment.res, mockPayment.customer)
    } finally {
      setVerifyingMock(false)
      setMockPayment(null)
    }
  }

  function handleMockCancel() {
    if (!mockPayment || verifyingMock) return
    const current = mockPayment
    setMockPayment(null)
    handlePaymentPending(current.res, current.customer)
  }

  return (
    <div className="space-y-6">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 min-h-[44px] text-primary-dark font-semibold hover:underline"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Cart</span>
      </Link>

      <h1 className="text-2xl font-semibold text-ink">Checkout</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
      >
        {/* Left: Customer Form & Payment Choice */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-card rounded-2xl p-5 border border-gray-100 shadow-xs space-y-4">
            <h2 className="text-xl font-semibold text-ink">Delivery Details</h2>

            <div>
              <label
                htmlFor="checkout-name"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Full name
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                autoComplete="name"
                value={form.name}
                onChange={handleChange('name')}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'checkout-name-err' : undefined}
                placeholder="Enter your full name"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 bg-white text-base text-ink"
              />
              {errors.name && (
                <p id="checkout-name-err" className="mt-1 text-sm text-danger">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Phone (10 digits)
              </label>
              <input
                id="checkout-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                required
                autoComplete="tel"
                value={form.phone}
                onChange={handleChange('phone')}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'checkout-phone-err' : undefined}
                placeholder="e.g. 9876543210"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 bg-white text-base text-ink"
              />
              {errors.phone && (
                <p id="checkout-phone-err" className="mt-1 text-sm text-danger">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-address"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Address
              </label>
              <textarea
                id="checkout-address"
                rows={3}
                required
                autoComplete="street-address"
                value={form.address}
                onChange={handleChange('address')}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={
                  errors.address ? 'checkout-address-err' : undefined
                }
                placeholder="House/Flat no., building, street, area, Surat"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-base text-ink"
              />
              {errors.address && (
                <p
                  id="checkout-address-err"
                  className="mt-1 text-sm text-danger"
                >
                  {errors.address}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-pincode"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Pincode (6 digits)
              </label>
              <input
                id="checkout-pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                autoComplete="postal-code"
                value={form.pincode}
                onChange={handleChange('pincode')}
                aria-invalid={Boolean(errors.pincode)}
                aria-describedby={
                  errors.pincode ? 'checkout-pincode-err' : undefined
                }
                placeholder="e.g. 395007"
                className="w-full sm:w-48 min-h-[44px] px-3.5 rounded-xl border border-gray-300 bg-white text-base text-ink"
              />
              {errors.pincode && (
                <p
                  id="checkout-pincode-err"
                  className="mt-1 text-sm text-danger"
                >
                  {errors.pincode}
                </p>
              )}
            </div>
          </section>

          <section className="bg-card rounded-2xl p-5 border border-gray-100 shadow-xs space-y-4">
            <h2 className="text-xl font-semibold text-ink">Payment Method</h2>

            {loadingSettings ? (
              <Skeleton className="h-28 w-full rounded-xl" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                    paymentMethod === 'online'
                      ? 'border-primary bg-bg'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value="online"
                    checked={paymentMethod === 'online'}
                    onChange={() => setPaymentMethod('online')}
                    className="mt-1 w-5 h-5 accent-primary-dark shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-semibold text-ink">
                      <CreditCard
                        className="w-5 h-5 text-primary-dark"
                        aria-hidden="true"
                      />
                      <span>Pay online (UPI, card, net banking)</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Instant confirmation via Razorpay.
                    </p>
                  </div>
                </label>

                {codAllowed && (
                  <label
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-primary bg-bg'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-1 w-5 h-5 accent-primary-dark shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-ink">
                        <Banknote
                          className="w-5 h-5 text-success"
                          aria-hidden="true"
                        />
                        <span>Cash on delivery</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Pay cash when your order arrives.
                      </p>
                    </div>
                  </label>
                )}
              </div>
            )}

            {!loadingSettings && !codAllowed && (
              <p className="text-sm text-gray-700 bg-bg rounded-xl px-4 py-3">
                Cash on delivery not available for orders above{' '}
                {formatRupees(codLimit)}.
              </p>
            )}
          </section>
        </div>

        {/* Right: Read-Only Order Summary */}
        <aside className="bg-card rounded-2xl p-5 border border-gray-100 shadow-xs space-y-4">
          <h2 className="text-xl font-semibold text-ink">Order Summary</h2>

          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li
                key={item.product_id}
                className="py-2.5 flex justify-between gap-3 text-sm sm:text-base"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink truncate">{item.name}</p>
                  <p className="text-gray-600 text-sm">Qty: {item.qty}</p>
                </div>
                <span className="font-semibold text-ink shrink-0">
                  {formatRupees(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-gray-200 pt-3 space-y-2 text-base">
            <div className="flex justify-between">
              <span className="text-gray-700">Subtotal</span>
              <span className="font-semibold text-ink">
                {formatRupees(subtotal)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-700">Delivery</span>
              {isFreeDelivery ? (
                <span className="font-semibold text-success">Free delivery</span>
              ) : (
                <span className="font-semibold text-ink">
                  {formatRupees(deliveryCharge)}
                </span>
              )}
            </div>

            <div className="border-t border-gray-200 pt-3 flex justify-between text-lg font-semibold text-ink">
              <span>Total</span>
              <span>{formatRupees(total)}</span>
            </div>
          </div>

          {submitError && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 text-danger text-sm font-semibold px-3.5 py-2.5"
            >
              {submitError}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            disabled={submitting || loadingSettings}
            className="w-full min-h-[48px]"
          >
            {submitting ? 'Placing order...' : 'Place order'}
          </Button>
        </aside>
      </form>

      <MockPaymentSheet
        open={Boolean(mockPayment)}
        orderNo={mockPayment?.res?.order_no}
        amountPaise={mockPayment?.res?.razorpay?.amount}
        customerName={mockPayment?.customer?.name}
        customerPhone={mockPayment?.customer?.phone}
        processing={verifyingMock}
        onSuccess={handleMockSuccess}
        onCancel={handleMockCancel}
      />
    </div>
  )
}
