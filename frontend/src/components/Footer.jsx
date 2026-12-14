import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin } from 'lucide-react'
import logo from '../assets/SPOKET_LOGO.jpg'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-10 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="SPOKET logo"
              width={48}
              height={48}
              decoding="async"
              className="h-12 w-12 rounded-lg object-cover"
            />
            <div>
              <p className="font-semibold text-lg text-ink">SPOKET SPORTS</p>
              <p className="text-sm text-gray-600">Proprietor: Saket Beriwala</p>
            </div>
          </div>
          <p className="text-sm text-gray-700">
            <span className="font-semibold">GSTIN:</span> 24CBXPB5344L1Z9
          </p>
        </div>

        <div className="space-y-2.5 text-sm md:text-base text-ink">
          <p className="font-semibold text-base">Contact &amp; Store Address</p>
          <p className="flex items-start gap-2 text-gray-700">
            <MapPin className="w-5 h-5 text-primary-dark shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Shop no. TF-416, 4th floor, Lift no. 3, Green Signature Complex,
              Near Rebounce, Vesu, Surat 395007
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="w-5 h-5 text-primary-dark shrink-0" aria-hidden="true" />
            <a href="tel:+917984271855" className="hover:underline font-semibold">
              79842 71855
            </a>
          </p>
          <p className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-primary-dark shrink-0" aria-hidden="true" />
            <a href="mailto:spoketsports@gmail.com" className="hover:underline">
              spoketsports@gmail.com
            </a>
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="font-semibold text-base text-ink">Quick Links</p>
          <ul className="flex flex-col gap-2 text-base">
            <li>
              <Link
                to="/shop"
                className="inline-flex items-center min-h-[44px] md:min-h-0 text-ink hover:text-primary-dark font-semibold"
              >
                Shop
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="inline-flex items-center min-h-[44px] md:min-h-0 text-ink hover:text-primary-dark font-semibold"
              >
                Contact
              </Link>
            </li>
            <li>
              <Link
                to="/track"
                className="inline-flex items-center min-h-[44px] md:min-h-0 text-ink hover:text-primary-dark font-semibold"
              >
                Track order
              </Link>
            </li>
            <li className="pt-2 border-t border-gray-100">
              <Link
                to="/admin/login"
                className="inline-flex items-center min-h-[44px] md:min-h-0 text-ink hover:text-primary-dark font-semibold"              >
                Owner Login
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-100 py-4 text-center text-sm text-gray-600 px-4">
        © {new Date().getFullYear()} SPOKET SPORTS. All rights reserved.
      </div>
    </footer>
  )
}
