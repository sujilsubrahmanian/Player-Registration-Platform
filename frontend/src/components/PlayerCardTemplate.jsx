import { forwardRef } from 'react'

const CARD_WIDTH = 1280
const CARD_HEIGHT = 720

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26">
      <defs>
        <linearGradient id="starGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="50%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
      </defs>
      <path
        d="M12 1l2.6 6.6L21 9l-5.2 4.3L17.5 21 12 17l-5.5 4 1.7-7.7L3 9l6.4-1.4z"
        fill="url(#starGrad)"
      />
    </svg>
  )
}

/**
 * A single player's export card, fixed at 1280x720 (16:9) so it maps
 * cleanly onto both a PDF page and a PPTX slide at the same aspect ratio.
 * Rendered off-screen, then rasterized with html2canvas for export.
 */
const PlayerCardTemplate = forwardRef(function PlayerCardTemplate(
  { player, tournament, displayNumber },
  ref
) {
  const brandTitle = tournament.team_name || tournament.tournament_name

  return (
    <div
      ref={ref}
      style={{
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        position: 'relative',
        background: 'linear-gradient(135deg, #14205c 0%, #1d3a8f 55%, #0b1637 100%)',
        fontFamily: 'Arial, Helvetica, sans-serif',
        overflow: 'hidden',
        color: '#fff',
      }}
    >
      {/* Header pill bar */}
      <div
        style={{
          position: 'absolute',
          top: 36,
          left: 36,
          right: 36,
          height: 70,
          borderRadius: 45,
          background: 'linear-gradient(90deg, #050505, #1c1c1c)',
          border: '2px solid #f5d90a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 30px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <StarIcon />
          <span style={{ fontWeight: 800, fontSize: 26, letterSpacing: 0.5 }}>
            {brandTitle?.toUpperCase()}
          </span>
        </div>
        <span style={{ color: '#f5d90a', fontWeight: 800, fontSize: 24, letterSpacing: 0.5 }}>
          PLAYER PROFILE
        </span>
      </div>

      {/* PLAYER tag */}
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 60,
          background: '#f5d90a',
          color: '#111',
          fontWeight: 800,
          fontSize: 20,
          padding: '8px 22px',
          borderRadius: 6,
        }}
      >
        PLAYER
      </div>

      {/* Big player number */}
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: 56,
          fontSize: 160,
          fontWeight: 800,
          color: '#f5f4ef',
          lineHeight: 1,
        }}
      >
        {displayNumber}
      </div>
      <div style={{ position: 'absolute', top: 430, left: 62, fontSize: 16, color: '#b9c2e0' }}>
        Player No
      </div>

      {/* Player name badge (replaces the generic "SQUAD MEMBER" placeholder) */}
      <div
        style={{
          position: 'absolute',
          top: 480,
          left: 56,
          minWidth: 260,
          maxWidth: 460,
          background: '#0b0b0b',
          border: '2px solid #f5d90a',
          color: '#f5d90a',
          fontWeight: 800,
          fontSize: 26,
          textAlign: 'center',
          padding: '14px 26px',
          borderRadius: 6,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {player.full_name?.toUpperCase()}
      </div>

      {/* Photo panel */}
      <div
        style={{
          position: 'absolute',
          top: 130,
          right: 70,
          width: 380,
          height: 500,
          background: '#fff',
          padding: 10,
          borderRadius: 6,
        }}
      >
        {player.photo_url ? (
          <img
            src={player.photo_url}
            crossOrigin="anonymous"
            alt={player.full_name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#0b1637',
              color: '#f5d90a',
              fontSize: 90,
              fontWeight: 800,
            }}
          >
            {player.full_name?.[0]?.toUpperCase() || '?'}
          </div>
        )}
      </div>

      {/* Role caption under photo (name is already shown in the pill above) */}
      {player.player_role && (
        <div
          style={{
            position: 'absolute',
            bottom: 90,
            right: 70,
            width: 380,
            textAlign: 'center',
            fontSize: 20,
            fontWeight: 700,
            color: '#c9a227',
          }}
        >
          {player.player_role}
        </div>
      )}

      {/* Footer pills */}
      <div style={{ position: 'absolute', bottom: 30, left: 56, display: 'flex', gap: 14 }}>
        <span
          style={{
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: 20,
            padding: '4px 16px',
            fontSize: 13,
            color: 'rgba(255,255,255,0.7)',
          }}
        >
          Confidential
        </span>
        <span
          style={{
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: 20,
            padding: '4px 16px',
            fontSize: 13,
            color: 'rgba(255,255,255,0.7)',
          }}
        >
          Copyright ©
        </span>
      </div>
    </div>
  )
})

export default PlayerCardTemplate
export { CARD_WIDTH, CARD_HEIGHT }
