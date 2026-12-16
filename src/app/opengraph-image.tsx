import { ImageResponse } from 'next/og'

export const alt = 'Bunsonium Lab — Scratch Your Own Itch'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Shared social preview for every page on the hub.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 90px',
          background: 'linear-gradient(135deg, #0e0d12 0%, #1c1826 100%)',
          color: '#f0eef5',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 44, fontWeight: 700, letterSpacing: 2 }}>
          <span style={{ color: 'rgba(255,255,255,0.35)' }}>[</span>
          <span>bunsonium</span>
          <span style={{ color: '#f4a261' }}>lab</span>
          <span style={{ color: 'rgba(255,255,255,0.35)' }}>]</span>
        </div>
        <div style={{ display: 'flex', marginTop: 36, fontSize: 104, fontWeight: 800, lineHeight: 1 }}>
          Scratch Your Own Itch.
        </div>
        <div style={{ display: 'flex', marginTop: 32, fontSize: 34, color: 'rgba(225,220,240,0.7)' }}>
          A real problem, some AI, a weekend.
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 56,
            width: 220,
            height: 8,
            borderRadius: 4,
            background: 'linear-gradient(90deg, #f4a261 0%, #e879a0 50%, #a78bfa 100%)',
          }}
        />
      </div>
    ),
    size,
  )
}
