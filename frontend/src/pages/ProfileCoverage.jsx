import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Icon from '../components/Icon'
import OpenStreetMap from '../components/OpenStreetMap'

const FLEET = [
  { icon: 'local_shipping', label: 'Sprinter Van', on: true },
  { icon: 'rv_hookup', label: '16ft Box Truck', on: true },
  { icon: 'directions_bus', label: '26ft Box Truck', on: false },
]

const ZONES = [
  { title: 'Greater Metropolitan Area', desc: 'Local moves within 50 miles', on: true },
  { title: 'Interstate (TX, OK, LA)', desc: 'Regional long-distance hauls', on: true, highlight: true },
  { title: 'Storage Facilities', desc: 'Climate-controlled vault access', on: false },
]

export default function ProfileCoverage() {
  return (
    <div className="app-shell">
      <TopBar title="SmartMove" />
      <div className="page">
        <div className="page-inner">
          <div className="flex items-center justify-between" style={{ marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>Profile &amp; Coverage</h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-2)' }}>Manage your company details, service areas, and pricing.</p>
            </div>
            <div className="flex items-center" style={{ gap: 8, background: 'var(--surface-container)', padding: '6px 12px', borderRadius: 9999 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)' }}>Status: Active</span>
              <label className="toggle" style={{ margin: 0 }}>
                <input type="checkbox" defaultChecked />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 16 }}>
            {/* Company profile */}
            <div className="card" style={{ border: '1px solid var(--border-soft)', textAlign: 'center' }}>
              <div style={{ width: 128, height: 128, borderRadius: '50%', background: 'var(--surface-container-low)', border: '2px solid var(--border-soft)', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                <Icon name="local_shipping" fill style={{ fontSize: 48, color: 'var(--primary)' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="photo_camera" style={{ fontSize: 28, color: '#fff' }} />
                </div>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary)' }}>Apex Logistics Group</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-2)', marginTop: 4 }}>Premium Interstate Movers</p>
              <div style={{ height: 1, background: 'var(--border-soft)', margin: '16px 0' }} />
              <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-2)' }}>License Number</label>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text)' }}>DOT-893021</div>
                </div>
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-2)' }}>Contact Email</label>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text)' }}>dispatch@apexlogistics.com</div>
                </div>
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-2)' }}>Support Phone</label>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text)' }}>(800) 555-0198</div>
                </div>
              </div>
            </div>

            {/* Fleet availability */}
            <div className="card" style={{ border: '1px solid var(--border-soft)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary)', marginBottom: 16, borderBottom: '1px solid var(--border-soft)', paddingBottom: 12 }}>Fleet Availability</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {FLEET.map((f) => (
                  <div key={f.label} className="flex items-center justify-between">
                    <div className="flex items-center" style={{ gap: 8 }}>
                      <Icon name={f.icon} style={{ color: 'var(--surface-tint, #4e5f7e)' }} />
                      <span style={{ fontSize: '0.9rem', color: 'var(--text)' }}>{f.label}</span>
                    </div>
                    <label className="toggle" style={{ margin: 0 }}>
                      <input type="checkbox" defaultChecked={f.on} />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Coverage zones */}
            <div className="card" style={{ border: '1px solid var(--border-soft)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary)', marginBottom: 16, borderBottom: '1px solid var(--border-soft)', paddingBottom: 12 }}>Operating Coverage Zones</h3>
              <div style={{ height: 320, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-soft)', overflow: 'hidden', marginBottom: 16 }}>
                <OpenStreetMap
                  center={[30.2672, -97.7431]}
                  zoom={12}
                  markers={[{ lat: 30.2672, lng: -97.7431, label: 'HQ', color: '#1E293B' }]}
                  style={{ height: '100%', width: '100%', border: 'none', borderRadius: 0 }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {ZONES.map((z) => (
                  <div key={z.title} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: 12, border: `1px solid ${z.highlight ? 'var(--accent)' : 'var(--border-soft)'}`, borderRadius: 'var(--radius-sm)', background: z.highlight ? 'rgba(254,166,25,0.08)' : 'var(--surface)' }}>
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>{z.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{z.desc}</div>
                    </div>
                    <label className="toggle" style={{ margin: 0 }}>
                      <input type="checkbox" defaultChecked={z.on} />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing rates */}
            <div className="card" style={{ border: '1px solid var(--border-soft)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary)', marginBottom: 16, borderBottom: '1px solid var(--border-soft)', paddingBottom: 12 }}>Base Pricing Rates</h3>
              <div style={{ display: 'grid', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Base Hourly Rate ($)</label>
                  <div className="input-wrap">
                    <span style={{ position: 'absolute', left: 14, color: 'var(--text-3)' }}>$</span>
                    <input className="input" style={{ paddingLeft: 30, paddingRight: 44 }} defaultValue="150.00" />
                    <span style={{ position: 'absolute', right: 14, color: 'var(--text-3)' }}>/hr</span>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginTop: 6 }}>Applies to local moves</p>
                </div>
                <div className="form-group">
                  <label className="form-label">Distance Surcharge ($/mi)</label>
                  <div className="input-wrap">
                    <span style={{ position: 'absolute', left: 14, color: 'var(--text-3)' }}>$</span>
                    <input className="input" style={{ paddingLeft: 30, paddingRight: 44 }} defaultValue="2.50" />
                    <span style={{ position: 'absolute', right: 14, color: 'var(--text-3)' }}>/mi</span>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginTop: 6 }}>Beyond 50 miles</p>
                </div>
                <div className="form-group">
                  <label className="form-label">Inventory Volume Multiplier</label>
                  <div className="input-wrap">
                    <span style={{ position: 'absolute', left: 14, color: 'var(--text-3)' }}>x</span>
                    <input className="input" style={{ paddingLeft: 30 }} defaultValue="1.2" />
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginTop: 6 }}>Multiplier for complex inventories</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button className="btn btn-accent" style={{ width: 'auto', padding: '12px 32px' }}>Save Changes</button>
            </div>
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
