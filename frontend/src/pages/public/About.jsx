import { MapPin, Phone, Mail, ExternalLink } from 'lucide-react'

const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Green+Signature+Complex+Vesu+Surat+395007'

export default function About() {
  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <section className="bg-white rounded-[14px] p-6 sm:p-8 border border-border space-y-6">
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <div
            role="img"
            aria-label="Owner photo placeholder"
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-[14px] bg-surface border border-border text-muted flex items-center justify-center text-xs font-medium text-center p-2 shrink-0"
          >
            Owner Photo
          </div>

          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-surface border border-border text-ink text-xs font-medium px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
              About Spoket Sports
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-ink">
              Saket Beriwala
            </h1>
            <p className="text-sm font-medium text-muted">
              Business Owner · Proprietor (SPOKET)
            </p>
            <p className="text-ink/80 leading-relaxed pt-1 text-sm sm:text-base">
              SPOKET SPORTS is a Surat-based sports equipment store helping players
              across Vesu and India find reliable pickleball paddles and court gear
              at honest prices. Whether you are picking up your first paddle or
              upgrading your game, we offer direct guidance, quick WhatsApp
              support, and convenient home delivery.
            </p>
          </div>
        </div>

        <div className="border-t border-border pt-6 space-y-3 text-sm sm:text-base text-ink">
          <h2 className="font-serif text-2xl font-normal tracking-[-0.015em] text-ink">
            Visit Our Store
          </h2>

          <p className="flex items-start gap-2.5 text-muted">
            <MapPin className="w-5 h-5 text-ink shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Shop no. TF-416, 4th floor, Lift no. 3, Green Signature Complex,
              Near Rebounce, Vesu, Surat 395007
            </span>
          </p>

          <p className="flex items-center gap-2.5">
            <Phone className="w-5 h-5 text-ink shrink-0" aria-hidden="true" />
            <a href="tel:+917984271855" className="font-medium hover:underline">
              79842 71855
            </a>
          </p>

          <p className="flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-ink shrink-0" aria-hidden="true" />
            <a href="mailto:spoketsports@gmail.com" className="hover:underline">
              spoketsports@gmail.com
            </a>
          </p>

          <div className="pt-2">
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-ink hover:bg-black text-white text-sm font-medium transition-colors"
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
