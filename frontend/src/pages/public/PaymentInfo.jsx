export default function PaymentInfo() {
  return (
    <section className="max-w-3xl mx-auto bg-white rounded-[14px] p-6 sm:p-8 border border-border space-y-5">
      <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
        Payment Information
      </h1>
      <p className="text-sm sm:text-base text-muted leading-relaxed">
        We accept online payments (UPI, Cards, Net Banking via Razorpay) and Cash on Delivery (within eligible order limits).
      </p>
      <div className="rounded-[12px] bg-surface border border-border p-5 text-sm sm:text-base space-y-2">
        <p><span className="font-medium text-muted">Trade Name:</span> <span className="font-medium text-ink">M/S. SPOKET</span></p>
        <p><span className="font-medium text-muted">Bank:</span> <span className="font-medium text-ink">ICICI BANK</span></p>
        <p><span className="font-medium text-muted">IFSC:</span> <span className="font-medium text-ink">ICIC0000052</span></p>
        <p><span className="font-medium text-muted">UPI ID:</span> <span className="font-medium text-ink">MSSPOKET.eazypay@icici</span></p>
        <p><span className="font-medium text-muted">GSTIN:</span> <span className="font-medium text-ink">24CBXPBXXXXL1Z9</span></p>
      </div>
    </section>
  )
}
