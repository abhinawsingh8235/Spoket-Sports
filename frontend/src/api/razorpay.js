const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js'

export function loadRazorpayScript() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true)
  }

  return new Promise((resolve) => {
    const existing = document.querySelector(
      `script[src="${RAZORPAY_SCRIPT_URL}"]`
    )
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true })
      existing.addEventListener('error', () => resolve(false), { once: true })
      return
    }

    const script = document.createElement('script')
    script.src = RAZORPAY_SCRIPT_URL
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export async function launchLiveRazorpay({
  razorpay,
  orderNo,
  customerName,
  customerPhone,
  onSuccess,
  onFailureOrDismiss,
}) {
  const loaded = await loadRazorpayScript()
  if (!loaded || !window.Razorpay) {
    onFailureOrDismiss()
    return
  }

  let settled = false
  const options = {
    key: razorpay.key,
    amount: razorpay.amount,
    currency: razorpay.currency || 'INR',
    order_id: razorpay.razorpay_order_id,
    name: 'SPOKET SPORTS',
    description: `Order ${orderNo}`,
    prefill: {
      name: customerName || '',
      contact: customerPhone || '',
    },
    theme: {
      color: '#B06CFF',
    },
    handler: async (response) => {
      settled = true
      await onSuccess(response)
    },
    modal: {
      ondismiss: () => {
        if (!settled) {
          settled = true
          onFailureOrDismiss()
        }
      },
    },
  }

  const rzp = new window.Razorpay(options)
  rzp.on('payment.failed', () => {
    if (!settled) {
      settled = true
      onFailureOrDismiss()
    }
  })
  rzp.open()
}
