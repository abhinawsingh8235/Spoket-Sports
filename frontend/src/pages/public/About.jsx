import { MapPin, Phone, Mail, ExternalLink } from 'lucide-react'

const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Green+Signature+Complex+Vesu+Surat+395007'

export default function About() {
  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <section className="bg-card rounded-2xl p-5 sm:p-7 border border-gray-100 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          {/* Owner photo placeholder (grey box per Section 14) */}
          <div
            role="img"
            aria-label="Owner photo placeholder"
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gray-200 text-gray-600 flex items-center justify-center text-sm font-semibold text-center p-2 shrink-0"
          >
            Owner Photo
          </div>

          <div className="space-y-2">
            <span className="inline-block rounded-full bg-accent text-ink text-xs font-semibold px-3 py-1">
              ABOUT SPOKET SPORTS
            </span>
            <h1 className="text-2xl sm:text-3xl font-semibold text-ink">
              Saket Beriwala
            </h1>
            <p className="text-sm font-semibold text-primary-dark">
              Business Owner · Proprietor (SPOKET)
            </p>
            <p className="text-gray-700 leading-relaxed pt-1">
              SPOKET SPORTS is a Surat-based sports equipment store helping players
              across Vesu and India find reliable pickleball paddles and court gear
              at honest prices. Whether you are picking up your first paddle or
              upgrading your game, we offer direct guidance, quick WhatsApp
              support, and convenient home delivery.
            </p>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-5 space-y-3 text-base text-ink">
          <h2 className="text-xl font-semibold text-ink">Visit Our Store</h2>

          <p className="flex items-start gap-2.5 text-gray-700">
            <MapPin
              className="w-5 h-5 text-primary-dark shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              Shop no. TF-416, 4th floor, Lift no. 3, Green Signature Complex,
              Near Rebounce, Vesu, Surat 395007
            </span>
          </p>

          <p className="flex items-center gap-2.5">
            <Phone className="w-5 h-5 text-primary-dark shrink-0" aria-hidden="true" />
            <a
              href="tel:+917984271855"
              className="font-semibold hover:underline"
            >
              79842 71855
            </a>
          </p>

          <p className="flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-primary-dark shrink-0" aria-hidden="true" />
            <a
              href="mailto:spoketsports@gmail.com"
              className="hover:underline"
            >
              spoketsports@gmail.com
            </a>
          </p>

          <div className="pt-2">
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors"
            >
              <span>Get directions</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
