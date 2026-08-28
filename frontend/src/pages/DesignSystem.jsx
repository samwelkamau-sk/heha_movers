import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'

export default function DesignSystem() {
  return (
    <div className="app-shell">
      <TopBar title="SmartMove" />
      <div className="page">
        <div className="page-inner">
          <h1 className="section-title">Design System Tokens</h1>
          <p className="section-sub">Stitch Design Asset Specifications for SmartMove Assistant.</p>

          {/* Color Tokens */}
          <div className="card fade-up mb-4">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>Color Palette</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12 }}>
              {[
                { name: 'Primary Dark Navy', hex: '#1B2B4B', var: 'var(--primary)' },
                { name: 'Accent Vibrant Orange', hex: '#F5A623', var: 'var(--accent)' },
                { name: 'Background Slate', hex: '#F5F7FA', var: 'var(--bg)' },
                { name: 'Surface White', hex: '#FFFFFF', var: 'var(--surface)' },
                { name: 'Text Primary', hex: '#1E293B', var: 'var(--text)' },
                { name: 'Text Muted', hex: '#64748B', var: 'var(--text-2)' },
              ].map(c => (
                <div key={c.name} style={{ background: 'var(--bg)', borderRadius: 'var(--radius-sm)', padding: 10, border: '1px solid var(--border)' }}>
                  <div style={{ height: 40, background: c.hex, borderRadius: 6, marginBottom: 8, border: '1px solid rgba(0,0,0,0.1)' }} />
                  <div style={{ fontSize: '0.75rem', fontWeight: 700 }}>{c.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontFamily: 'monospace' }}>{c.hex}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Buttons showcase */}
          <div className="card fade-up mb-4">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>Button Variants</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button className="btn btn-primary btn-lg">Primary Navy Button</button>
              <button className="btn btn-accent btn-lg">Accent Orange Pill Button</button>
              <button className="btn btn-outline btn-lg">Outline Border Button</button>
            </div>
          </div>

          {/* Typography showcase */}
          <div className="card fade-up mb-4">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>Typography (Inter Font)</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>Display Header (800)</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>Section Title (700)</div>
              <div style={{ fontSize: '1rem', fontWeight: 600 }}>Card Heading (600)</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 400, color: 'var(--text-2)' }}>Body text secondary paragraph (400)</div>
            </div>
          </div>

        </div>
      </div>
      <BottomNav />
    </div>
  )
}
