interface LogoProps {
  className?: string
  /** Show the "PitchList" wordmark next to the mark. Off by default for tight header spots. */
  withWordmark?: boolean
  /** Use light (gold-on-dark) or dark (forest-on-paper) coloring. */
  variant?: 'light' | 'dark'
}

/**
 * Simple crest/shield badge — a professional, sport-agnostic mark that
 * replaces the old cricket-ball icon. Reads well at 24px and at 64px alike.
 */
export default function Logo({ className = 'w-9 h-9', withWordmark = false, variant = 'light' }: LogoProps) {
  const stroke = variant === 'light' ? '#C79A3B' : '#163324'
  const fill = variant === 'light' ? 'rgba(199,154,59,0.12)' : 'rgba(22,51,36,0.08)'
  const text = variant === 'light' ? '#C79A3B' : '#163324'

  return (
    <div className="flex items-center gap-2">
      <svg viewBox="0 0 48 48" className={className} xmlns="http://www.w3.org/2000/svg">
        <path
          d="M24 5 L40 11 V24 C40 34.5 33 41 24 44 C15 41 8 34.5 8 24 V11 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.25"
          strokeLinejoin="round"
        />
        <path
          d="M16.5 24.5 L21.5 29.5 L32 18"
          fill="none"
          stroke={stroke}
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withWordmark && (
        <span
          className="font-display font-bold tracking-wide text-lg leading-none"
          style={{ color: text }}
        >
          PitchList
        </span>
      )}
    </div>
  )
}
