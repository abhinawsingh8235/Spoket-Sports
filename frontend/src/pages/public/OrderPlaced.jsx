
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  CheckCircle2,
  AlertCircle,
  PackageSearch,
  ShoppingBag,
  CreditCard,
} from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { readMockOrders, verifyPayment } from '../../api/orders'
import { launchLiveRazorpay } from '../../api/razorpay'
import { formatRupees } from '../../components/Price'
import Button from '../../components/Button'
import MockPaymentSheet from '../../components/MockPaymentSheet'

const PAYMENT_STATUS_LABELS = {
  cash_on_delivery: 'Cash on delivery',
  paid: 'Paid online',
  pending: 'Pending payment',
  expired: 'Order expired',
}

function getInitialOrder(orderNo, locationState) {
  if (locationState?.order) return locationState.order

  try {
    const saved = sessionStorage.getItem(`spoket_order_${orderNo}`)
    if (saved) return JSON.parse(saved)
  } catch {
    // Ignore storage errors
  }

  if (import.meta.env.VITE_USE_MOCK === 'true') {
    const found = readMockOrders().find((o) => o.order_no === orderNo)

    if (found) {
      return {
        order_no: found.order_no,
        total: found.total,
        payment_status: found.payment_status,
        payment_method: found.payment_method,
        customerName: found.customer_name,
        customerPhone: found.phone,
        razorpay:
          found.payment_status === 'pending'
            ? {
                key: 'rzp_test_mock_key',
                razorpay_order_id: `order_mock_${found.id}`,
                amount: Number(found.total) * 100,
                currency: 'INR',
              }
            : undefined,
      }
    }
  }

  return null
}

export default function OrderPlaced() {
  const { orderNo } = useParams()
  const location = useLocation()
  const { clearCart } = useCart()

  const [order, setOrder] = useState(() =>
    getInitialOrder(orderNo, location.state)
  )
  const [retrying, setRetrying] = useState(false)
  const [showMockRetry, setShowMockRetry] = useState(false)

  const paymentStatus = order?.payment_status || 'cash_on_delivery'
  const isPending = paymentStatus === 'pending'
  const isExpired = paymentStatus === 'expired'
  const isPaid = paymentStatus === 'paid'
  const isCOD = paymentStatus === 'cash_on_delivery'

  const heading = isExpired
    ? 'Your order has expired'
    : isPending
      ? 'Complete your payment'
      : isPaid
        ? 'Thank you, your order is confirmed'
        : 'Thank you, your order is placed'

  const description = isExpired
    ? 'Your payment was completed after the order payment deadline. Unfortunately, this order could not be confirmed.'
    : isPending
      ? 'Your order has been created, but payment is still pending. Complete your payment to confirm your order.'
      : isPaid
        ? 'Your payment was successful and your order is confirmed. Keep your order number handy to track delivery progress.'
        : 'Your order has been placed successfully. Keep your order number handy to track delivery progress.'

  async function completeVerification(rzpResponse) {
    const verified = await verifyPayment(orderNo, rzpResponse)

    const updated = {
      ...(order || { order_no: orderNo }),
      payment_status: verified.payment_status || 'paid',
      refund_status: verified.refund_status || null,
      payment_message: verified.message || '',
    }

    clearCart()
    setOrder(updated)

    try {
      sessionStorage.setItem(
        `spoket_order_${orderNo}`,
        JSON.stringify(updated)
      )
    } catch {
      // Ignore storage errors
    }
  }

  async function handleRetryPayment() {
    if (!order?.razorpay) return

    if (import.meta.env.VITE_USE_MOCK === 'true') {
      setShowMockRetry(true)
      return
    }

    setRetrying(true)

    await launchLiveRazorpay({
      razorpay: order.razorpay,
      orderNo,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      onSuccess: async (rzpResponse) => {
        try {
          await completeVerification(rzpResponse)
        } finally {
          setRetrying(false)
        }
      },
      onFailureOrDismiss: () => {
        setRetrying(false)
      },
    })
  }

  async function handleMockRetrySuccess() {
    setRetrying(true)

    try {
      await completeVerification()
    } finally {
      setRetrying(false)
      setShowMockRetry(false)
    }
  }

  return (
    <section className="bg-card rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-xs max-w-xl mx-auto text-center space-y-5">
      {isPending || isExpired ? (
        <AlertCircle
          className="w-16 h-16 mx-auto text-amber-500"
          aria-hidden="true"
        />
      ) : (
        <CheckCircle2
          className="w-16 h-16 mx-auto text-success"
          aria-hidden="true"
        />
      )}

      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold text-ink">
          {heading}
        </h1>

        <p className="text-gray-700">
          {description}
        </p>
      </div>

      <div className="rounded-xl bg-bg p-4 sm:p-5 text-left space-y-3 text-base">
        <div className="flex justify-between gap-2">
          <span className="text-gray-700">Order number</span>
          <span className="font-semibold text-ink">{orderNo}</span>
        </div>

        {order?.total !== undefined && (
          <div className="flex justify-between gap-2">
            <span className="text-gray-700">Order amount</span>
            <span className="font-semibold text-ink">
              {formatRupees(order.total)}
            </span>
          </div>
        )}

        <div className="flex justify-between gap-2 items-center">
          <span className="text-gray-700">Payment status</span>
          <span
            className={`inline-block rounded-lg px-2.5 py-0.5 text-sm font-semibold ${
              isPending
                ? 'bg-accent text-ink'
                : isExpired
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-green-50 text-success'
            }`}
          >
            {PAYMENT_STATUS_LABELS[paymentStatus] || paymentStatus}
          </span>
        </div>

        {isExpired && (
          <>
            <div className="border-t border-gray-200" />

            <div className="flex justify-between gap-2 items-center">
              <span className="text-gray-700">Refund status</span>
              <span className="font-semibold text-success">
                Refund initiated
              </span>
            </div>

            {order?.total !== undefined && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-700">Refund amount</span>
                <span className="font-semibold text-ink">
                  {formatRupees(order.total)}
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {isExpired && (
        <div
          role="status"
          className="rounded-xl bg-green-50 border border-green-200 text-ink text-sm p-4 space-y-2 text-left"
        >
          <div className="flex items-center gap-2 font-semibold text-success">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            Refund initiated
          </div>

          <p>
            Your payment refund has been initiated successfully. The amount
            will be returned to your original payment account.
          </p>

          <p className="font-medium">
            Please allow 5–7 working days for the amount to reflect in your
            bank account.
          </p>

          <p className="text-gray-600">
            If you do not receive the refund within this period, please contact
            SPOKET SPORTS support with your order number.
          </p>
        </div>
      )}

      {isPending && (
        <div
          role="status"
          className="rounded-xl bg-amber-50 border border-amber-200 text-ink text-sm font-semibold p-4 space-y-3"
        >
          <p>
            Payment not completed. You can try again from this page.
          </p>

          {order?.razorpay && (
            <Button
              variant="primary"
              disabled={retrying}
              onClick={handleRetryPayment}
            >
              <CreditCard className="w-5 h-5" aria-hidden="true" />
              <span>
                {retrying ? 'Opening payment...' : 'Try payment again'}
              </span>
            </Button>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
        <Link
          to="/track"
          state={{ orderNo }}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors"
        >
          <PackageSearch className="w-5 h-5" aria-hidden="true" />
          <span>Track order</span>
        </Link>

        <Link
          to="/shop"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl border-2 border-primary text-ink hover:bg-bg font-semibold transition-colors"
        >
          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          <span>Continue shopping</span>
        </Link>
      </div>

      <MockPaymentSheet
        open={showMockRetry}
        orderNo={orderNo}
        amountPaise={order?.razorpay?.amount}
        customerName={order?.customerName}
        customerPhone={order?.customerPhone}
        processing={retrying}
        onSuccess={handleMockRetrySuccess}
        onCancel={() => setShowMockRetry(false)}
      />
    </section>
  )
}
