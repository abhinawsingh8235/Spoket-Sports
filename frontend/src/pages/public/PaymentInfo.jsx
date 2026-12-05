export default function PaymentInfo() {
  return (
    <section className="bg-card rounded-2xl p-6 shadow-xs border border-gray-100 space-y-4">
      <h1 className="text-2xl font-semibold text-ink">Payment Information</h1>
      <p className="text-gray-700">
        We accept online payments (UPI, Cards, Net Banking via Razorpay) and Cash on Delivery (within eligible order limits).
      </p>
      <div className="rounded-xl bg-bg p-4 text-sm md:text-base space-y-1.5">
        <p><span className="font-semibold">Trade Name:</span> M/S. SPOKET</p>
        <p><span className="font-semibold">Bank:</span> ICICI BANK</p>
        <p><span className="font-semibold">IFSC:</span> ICIC0000052</p>
        <p><span className="font-semibold">UPI ID:</span> MSSPOKET.eazypay@icici</p>
        <p><span className="font-semibold">GSTIN:</span> 24CBXPB5344L1Z9</p>
      </div>
    </section>
  )
}
