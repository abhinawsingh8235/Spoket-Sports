import { Link } from 'react-router-dom'
import { ShieldCheck, FileText, Truck, RotateCcw } from 'lucide-react'

const SECTIONS = {
  privacy: {
    id: 'privacy',
    title: 'Privacy Policy',
    icon: ShieldCheck,
    updated: 'December 2026',
    paragraphs: [
      'SPOKET SPORTS ("we", "our", "us") respects your privacy and is committed to protecting the personal information you share with us when browsing or placing an order on our website.',
      'Information We Collect: When you place an order, submit an enquiry, or contact us, we collect your name, phone number, email address, and shipping address solely to process your order, arrange delivery, and provide customer support.',
      'Payment Security: All online payments are processed securely through Razorpay using encrypted payment gateways. We do not store your credit/debit card numbers, UPI PINs, or net banking credentials on our servers.',
      'Data Sharing: We share your delivery details only with our trusted courier partners to fulfil your shipment. We never sell, rent, or trade your personal information to third parties for marketing purposes.',
      'Your Rights: You may request access to, correction of, or deletion of your personal data at any time by writing to spoketsports@gmail.com or calling +91 79842 71855.',
    ],
  },
  terms: {
    id: 'terms',
    title: 'Terms & Conditions',
    icon: FileText,
    updated: 'December 2026',
    paragraphs: [
      'By accessing and placing an order with SPOKET SPORTS, you agree to be bound by the terms and conditions outlined below.',
      'Pricing & Availability: All product prices are listed in Indian Rupees (INR) and are inclusive of applicable taxes unless stated otherwise. Product availability and promotional discounts are subject to change without prior notice.',
      'Orders & Verification: Once an order is placed, you will receive an order reference number to track your shipment. For Cash on Delivery (COD) orders, we may confirm your address and phone number prior to dispatch.',
      'Intellectual Property: All brand logos, product imagery, and content on this website belong to SPOKET SPORTS or its respective brand partners (including TANSO) and may not be reproduced without written permission.',
      'Governing Law: These terms are governed by the laws of India, and any disputes shall be subject to the exclusive jurisdiction of the courts in Surat, Gujarat.',
    ],
  },
  shipping: {
    id: 'shipping',
    title: 'Shipping & Delivery Policy',
    icon: Truck,
    updated: 'December 2026',
    paragraphs: [
      'Orders are processed and dispatched from our Vesu, Surat warehouse within 24–48 business hours of order confirmation (excluding Sundays and public holidays).',
      'Shipping Charges: We offer free standard shipping across India on orders above ₹1,999. For orders below ₹1,999, standard shipping charges apply at checkout.',
      'Estimated Delivery Time: Deliveries within Gujarat typically arrive in 2–3 business days. Deliveries to metro cities and the rest of India typically take 4–7 business days depending on courier serviceability.',
      'Store Pickup: Customers in Surat can also collect their orders directly from our flagship store at TF-416, 4th Floor, Lift No. 3, Green Signature Complex, Near Rebounce, Vesu, Surat 395007.',
    ],
  },
  refund: {
    id: 'refund',
    title: 'Return & Refund Policy',
    icon: RotateCcw,
    updated: 'December 2026',
    paragraphs: [
      'We take pride in the quality of every paddle and court accessory we ship. If you receive a damaged, defective, or incorrect item, please contact us within 48 hours of delivery with photos/unboxing video at spoketsports@gmail.com or WhatsApp +91 79842 71855.',
      'Eligibility for Returns: Returned items must be unused, unplayed, and in their original packaging with protective grip wrap and tags intact.',
      'Replacements & Refunds: Once the returned item is inspected and approved, we will dispatch a free replacement or initiate a full refund to your original payment method within 5–7 business days.',
    ],
  },
}

export default function LegalPolicies({ activeSection = 'privacy' }) {
  const current = SECTIONS[activeSection] || SECTIONS.privacy
  const ActiveIcon = current.icon

  return (
    <div className="w-full space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[0.14em] uppercase text-ink">
          Legal &amp; Policies
        </h1>
        <p className="text-xs sm:text-sm text-muted tracking-[0.16em] uppercase">
          SPOKET SPORTS · Proprietor: Saket Beriwala · GSTIN: 24CBXPB5344L1Z9
        </p>
      </div>

      {/* Policy Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        <Link
          to="/privacy-policy"
          className={`px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase border transition-colors ${
            current.id === 'privacy'
              ? 'bg-ink text-white border-ink'
              : 'bg-white text-ink border-border hover:border-ink'
          }`}
        >
          Privacy Policy
        </Link>
        <Link
          to="/terms"
          className={`px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase border transition-colors ${
            current.id === 'terms'
              ? 'bg-ink text-white border-ink'
              : 'bg-white text-ink border-border hover:border-ink'
          }`}
        >
          Terms &amp; Conditions
        </Link>
        <Link
          to="/shipping-policy"
          className={`px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase border transition-colors ${
            current.id === 'shipping'
              ? 'bg-ink text-white border-ink'
              : 'bg-white text-ink border-border hover:border-ink'
          }`}
        >
          Shipping Policy
        </Link>
        <Link
          to="/refund-policy"
          className={`px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase border transition-colors ${
            current.id === 'refund'
              ? 'bg-ink text-white border-ink'
              : 'bg-white text-ink border-border hover:border-ink'
          }`}
        >
          Return &amp; Refund
        </Link>
      </div>

      {/* Policy Content Card */}
      <article className="max-w-4xl mx-auto bg-card border border-border p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <div className="p-2.5 bg-surface text-ink">
            <ActiveIcon className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink">
              {current.title}
            </h2>
            <p className="text-xs text-muted uppercase tracking-wider">
              Last updated: {current.updated}
            </p>
          </div>
        </div>

        <div className="space-y-4 text-sm sm:text-base text-ink/85 leading-relaxed">
          {current.paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>
      </article>
    </div>
  )
}
