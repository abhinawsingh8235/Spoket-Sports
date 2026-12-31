import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { MOCK_GALLERY } from '../../mock/gallery'
import ImageWithFallback from '../../components/ImageWithFallback'

export default function Gallery() {
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (!selected) return
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [selected])

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[0.14em] uppercase text-ink">
          Gallery
        </h1>
        <p className="text-xs sm:text-sm text-muted tracking-[0.16em] uppercase">
          Paddle technology, court action &amp; product showcase — tap any photo to view full screen
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {MOCK_GALLERY.map((photo) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setSelected(photo)}
            aria-label={`Open ${photo.title} full screen`}
            className="group bg-card overflow-hidden border border-border hover:border-ink/40 transition-all text-left cursor-pointer focus-visible:outline-offset-2"
          >
            <div className="aspect-square w-full bg-surface overflow-hidden">
              <ImageWithFallback
                src={photo.src}
                alt={photo.alt}
                width={800}
                height={800}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
            <p className="p-3 text-xs font-semibold tracking-[0.12em] uppercase text-ink truncate text-center">
              {photo.title}
            </p>
          </button>
        ))}
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-card overflow-hidden shadow-2xl border border-border"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close full screen image"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white text-ink shadow-md flex items-center justify-center hover:bg-ink hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <img
              src={selected.src}
              alt={selected.alt}
              decoding="async"
              className="w-full max-h-[82vh] object-contain bg-black"
            />

            <p className="p-4 text-xs font-semibold tracking-[0.16em] uppercase text-ink text-center">
              {selected.title}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
