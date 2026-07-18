// A clean, minimal circular monogram badge — used instead of any cartoon
// icon. Deliberately simple: a ring, a bat/ball line-mark, no clipart look.
export default function BrandMark({ size = 56 }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative rounded-full bg-brand-navy border-2 border-brand-gold/70 flex items-center justify-center flex-shrink-0"
    >
      <svg
        viewBox="0 0 48 48"
        width={size * 0.55}
        height={size * 0.55}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* minimal bat */}
        <path
          d="M14 34 L30 18"
          stroke="#c9a227"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect x="9" y="30" width="9" height="9" rx="2" transform="rotate(45 13.5 34.5)" fill="#c9a227" />
        {/* minimal ball */}
        <circle cx="33" cy="15" r="5" stroke="#ffffff" strokeWidth="2" fill="none" />
      </svg>
    </div>
  )
}
