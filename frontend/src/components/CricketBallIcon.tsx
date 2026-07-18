export default function CricketBallIcon({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ballShine" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ff6b57" />
          <stop offset="55%" stopColor="#c81e1e" />
          <stop offset="100%" stopColor="#7a0f0f" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="46" fill="url(#ballShine)" />
      <path
        d="M20 20 Q50 45 20 80"
        stroke="#fceec4"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M80 20 Q50 45 80 80"
        stroke="#fceec4"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      {Array.from({ length: 7 }).map((_, i) => (
        <line
          key={`l-${i}`}
          x1={20 + i * 8.5}
          y1={19 + i * 0.6}
          x2={16 + i * 8.5}
          y2={25 + i * 0.6}
          stroke="#fceec4"
          strokeWidth="1.4"
        />
      ))}
    </svg>
  )
}
