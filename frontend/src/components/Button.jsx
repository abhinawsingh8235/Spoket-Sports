export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl font-semibold text-base transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary: 'bg-primary hover:bg-primary-dark text-white',
    enquire: 'bg-success hover:bg-[#178249] text-white',
    accent: 'bg-accent hover:bg-[#f5e94b] text-ink',
    outline: 'bg-white border-2 border-primary text-ink hover:bg-bg',
    danger: 'bg-danger hover:bg-[#b5251c] text-white',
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
