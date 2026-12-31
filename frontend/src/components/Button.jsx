export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-full font-medium text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary: 'bg-ink hover:bg-black text-white',
    enquire: 'bg-success hover:bg-[#167e43] text-white',
    accent: 'bg-accent hover:bg-[#e04300] text-white',
    outline: 'bg-white border border-border text-ink hover:border-ink',
    danger: 'bg-danger hover:bg-[#931c22] text-white',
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
