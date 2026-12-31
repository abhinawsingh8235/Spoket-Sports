import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin } from 'lucide-react'
import SpocketLogo from './SpocketLogo'

export default function Footer() {
  return (
    <footer className="bg-ink text-white mt-16 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="space-y-4">
          <SpocketLogo variant="light" size="sm" className="items-start" />
          <p className="text-sm text-white/75 leading-relaxed max-w-xs">
            Engineered for control, built for power. Surat&apos;s destination for pro-grade pickleball paddles and court essentials.
          </p>
          <div className="text-xs text-white/60 space-y-1">
            <p>Proprietor: Saket Beriwala</p>
            <p>GSTIN: 24CBXPB5344L1Z9</p>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-semibold text-xs uppercase tracking-[0.2em] text-accent">
            Flagship Store
          </p>
          <p className="flex items-start gap-2.5 text-white/80">
            <MapPin className="w-4 h-4 text-accent shrink-0 mt-1" aria-hidden="true" />
            <span>
              Shop no. TF-416, 4th floor, Lift no. 3, Green Signature Complex,
              Near Rebounce, Vesu, Surat 395007
            </span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
            <a href="tel:+917984271855" className="text-white hover:text-accent transition-colors font-medium">
              +91 79842 71855
            </a>
          </p>
          <p className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
            <a href="mailto:spoketsports@gmail.com" className="text-white/85 hover:text-accent transition-colors">
              spoketsports@gmail.com
            </a>
          </p>
        </div>

        <div className="space-y-3">
          <p className="font-semibold text-xs uppercase tracking-[0.2em] text-accent">
            Explore
          </p>
          <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-white/80">
            <li>
              <Link to="/" className="hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/shop" className="hover:text-white transition-colors">
                Shop
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-white transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="hover:text-white transition-colors">
                Gallery
              </Link>
            </li>
            <li>
              <Link to="/videos" className="hover:text-white transition-colors">
                YouTube Video
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white transition-colors">
                Enquiry
              </Link>
            </li>
            <li>
              <Link to="/track" className="hover:text-white transition-colors">
                Track Order
              </Link>
            </li>
            <li>
              <Link to="/admin/login" className="hover:text-white transition-colors">
                Owner Login
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs tracking-wider text-white/55 px-4">
        © {new Date().getFullYear()} SPOKET SPORTS. ALL RIGHTS RESERVED.
      </div>
    </footer>
  )
}
