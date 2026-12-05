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
    <div className="space-y-5">
      <div className="bg-card rounded-2xl p-5 border border-gray-100 shadow-xs">
        <h1 className="text-2xl font-semibold text-ink">Gallery</h1>
        <p className="text-gray-600 mt-1">
          Tap any photo to view it full screen.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {MOCK_GALLERY.map((photo) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setSelected(photo)}
            aria-label={`Open ${photo.title} full screen`}
            className="group bg-card rounded-2xl overflow-hidden border border-gray-100 shadow-xs text-left cursor-pointer focus-visible:outline-offset-2"
          >
            <div className="aspect-square w-full bg-bg overflow-hidden">
              <ImageWithFallback
                src={photo.src}
                alt={photo.alt}
                width={400}
                height={400}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
              />
            </div>
            <p className="p-2.5 text-sm font-semibold text-ink truncate">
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
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-card rounded-2xl overflow-hidden shadow-xl"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close full screen image"
              className="absolute top-3 right-3 z-10 w-11 h-11 rounded-full bg-white text-ink shadow-md flex items-center justify-center hover:bg-accent cursor-pointer"
            >
              <X className="w-6 h-6" aria-hidden="true" />
            </button>

            <img
              src={selected.src}
              alt={selected.alt}
              width={800}
              height={800}
              decoding="async"
              className="w-full max-h-[80vh] object-contain bg-black"
            />

            <p className="p-4 font-semibold text-ink text-center">
              {selected.title}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
