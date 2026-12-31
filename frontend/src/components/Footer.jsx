import { Link } from 'react-router-dom'
import SpocketLogo from './SpocketLogo'

export default function Footer() {
  return (
    <footer className="bg-ink text-[#F5F5F3] mt-16 pb-20 md:pb-8">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-8 lg:px-12 py-12 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* About Spoket Sports */}
        <div className="md:col-span-6 space-y-4">
          <SpocketLogo variant="light" size="sm" className="items-start" />
          <p className="text-sm text-[#C9C9C4] leading-relaxed max-w-md">
            Engineered for control, built for power. Surat&apos;s destination for pro-grade pickleball paddles and court essentials.
          </p>
          <p className="text-xs text-[#8E8E88] leading-relaxed max-w-md">
            Shop no. TF-416, 4th Floor, Lift no. 3, Green Signature Complex, Near Rebounce, Vesu, Surat 395007
          </p>
        </div>

        {/* Contact Info */}
        <div className="md:col-span-3 space-y-3">
          <p className="text-xs font-medium uppercase tracking-wider text-[#8E8E88]">
            Contact Info
          </p>
          <ul className="space-y-2 text-sm text-[#C9C9C4]">
            <li>
              <a href="tel:+917984271855" className="hover:text-white transition-colors">
                +91 79842 71855
              </a>
            </li>
            <li>
              <a href="mailto:spoketsports@gmail.com" className="hover:text-white transition-colors">
                spoketsports@gmail.com
              </a>
            </li>
            <li className="pt-2">
              <Link to="/admin/login" className="text-[#8E8E88] hover:text-white transition-colors">
                Owner Login
              </Link>
            </li>
          </ul>
        </div>

        {/* Legal & Policies */}
        <div className="md:col-span-3 space-y-3">
          <p className="text-xs font-medium uppercase tracking-wider text-[#8E8E88]">
            Legal &amp; Policies
          </p>
          <ul className="space-y-2 text-sm text-[#C9C9C4]">
            <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
            <li><Link to="/shipping-policy" className="hover:text-white transition-colors">Shipping &amp; Delivery</Link></li>
            <li><Link to="/refund-policy" className="hover:text-white transition-colors">Return &amp; Refund Policy</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-[1480px] mx-auto px-4 sm:px-8 lg:px-12 border-t border-white/10 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8E8E88]">
        <span>© {new Date().getFullYear()} SPOKET SPORTS · Proprietor: Saket Beriwala</span>
        <span>GSTIN: 24CBXPB5344L1Z9</span>
      </div>
    </footer>
  )
}
