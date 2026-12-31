export default function SpocketLogo({
  variant = 'dark',
  size = 'md',
  showSubtext = true,
  className = '',
}) {
  const color = variant === 'light' ? '#FFFFFF' : '#111111'
  const subColor = variant === 'light' ? 'rgba(255,255,255,0.72)' : '#666666'

  const dimensions = {
    sm: { icon: 28, title: 'text-sm tracking-[0.28em]', sub: 'text-[9px] tracking-[0.34em]' },
    md: { icon: 38, title: 'text-lg sm:text-xl tracking-[0.32em]', sub: 'text-[10px] tracking-[0.38em]' },
    lg: { icon: 54, title: 'text-2xl sm:text-3xl tracking-[0.34em]', sub: 'text-xs tracking-[0.42em]' },
  }[size] || { icon: 38, title: 'text-lg tracking-[0.32em]', sub: 'text-[10px] tracking-[0.38em]' }

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      {/* Spocket Feather-S Emblem */}
      <svg
        width={dimensions.icon}
        height={dimensions.icon}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="mb-1"
      >
        {/* Dynamic S curve */}
        <path
          d="M52 16C34 22 24 34 28 48C32 61 56 60 56 72C56 80 42 87 22 86C44 93 68 85 70 69C72 53 45 52 42 39C40 31 45 22 52 16Z"
          fill={color}
        />
        {/* Inner swoosh accent */}
        <path
          d="M34 52C38 60 47 64 50 70C40 67 31 60 34 52Z"
          fill={color}
        />
        {/* Three aerodynamic shuttle/paddle feathers */}
        <path
          d="M53 28C63 20 74 13 84 10C82 19 73 28 57 32L53 28Z"
          fill={color}
        />
        <path
          d="M56 35C68 30 80 26 91 25C86 33 74 39 58 40L56 35Z"
          fill={color}
        />
        <path
          d="M57 43C69 41 80 40 90 42C83 48 70 49 57 47V43Z"
          fill={color}
        />
      </svg>

      <span
        className={`font-semibold leading-none uppercase ${dimensions.title}`}
        style={{ color }}
      >
        SPOKET
      </span>
      {showSubtext && (
        <span
          className={`mt-1 font-medium leading-none uppercase ${dimensions.sub}`}
          style={{ color: subColor }}
        >
          SPORTS
        </span>
      )}
    </div>
  )
}
