import { useState } from 'react'

export default function ImageWithFallback({
  src,
  srcSet,
  sizes,
  alt,
  width = 400,
  height = 400,
  loading = 'lazy',
  decoding = 'async',
  className = '',
  fallbackText = 'SPOKET SPORTS',
}) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={{ aspectRatio: `${width} / ${height}` }}
        className={`flex items-center justify-center bg-bg text-ink/60 font-semibold text-sm text-center p-4 ${className}`}
      >
        {fallbackText}
      </div>
    )
  }

  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
