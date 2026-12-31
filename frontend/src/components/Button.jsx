export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-none font-semibold text-sm tracking-[0.12em] uppercase transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary: 'bg-ink hover:bg-black text-white',
    enquire: 'bg-success hover:bg-[#14532d] text-white',
    accent: 'bg-accent hover:bg-[#b59049] text-white',
    outline: 'bg-white border border-ink text-ink hover:bg-ink hover:text-white',
    danger: 'bg-danger hover:bg-[#991b1b] text-white',
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
