import { useState, useEffect } from 'react'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Icon from '../components/Icon'
import api from '../api/client'

export default function InventoryChecklist() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let bookingId
    api.get('/bookings')
      .then((res) => {
        const bookings = res.data
        if (!bookings.length) return Promise.reject(new Error('no-bookings'))
        // Prefer an in-progress move, otherwise the first booking
        const active = bookings.find((b) => b.status === 'in_progress') || bookings[0]
        bookingId = active.id
        return api.get(`/bookings/${bookingId}/inventory`)
      })
      .then((res) => {
        const data = res.data
        const mapped = Object.entries(data.rooms || {}).map(([name, items]) => ({
          name,
          items: items.map((it) => ({ id: it.id, name: it.item_name, checked: it.is_packed })),
        }))
        setRooms(mapped)
      })
      .catch(() => setRooms([]))
      .finally(() => setLoading(false))
  }, [])

  const toggle = async (roomIdx, itemIdx) => {
    const item = rooms[roomIdx].items[itemIdx]
    const next = !item.checked
    setRooms((rs) => rs.map((r, ri) => ri !== roomIdx ? r : {
      ...r,
      items: r.items.map((it, ii) => ii !== itemIdx ? it : { ...it, checked: next }),
    }))
    try {
      await api.patch(`/inventory/${item.id}`, { is_packed: next })
    } catch {
      /* revert on failure */
      setRooms((rs) => rs.map((r, ri) => ri !== roomIdx ? r : {
        ...r,
        items: r.items.map((it, ii) => ii !== itemIdx ? it : { ...it, checked: !next }),
      }))
    }
  }

  return (
    <div className="app-shell">
      <TopBar title="SmartMove" />
      <div className="page">
        <div className="page-inner">
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)' }}>Inventory Checklist</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-2)', marginTop: 4, marginBottom: 20 }}>
            Track your packing progress room by room.
          </p>

          {loading && <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>Loading inventory…</p>}
          {!loading && rooms.length === 0 && (
            <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>No active move found. Create a booking to start your checklist.</p>
          )}

          <div style={{ display: 'grid', gap: 16 }}>
            {rooms.map((room) => {
              const done = room.items.filter((i) => i.checked).length
              const pct = room.items.length ? Math.round((done / room.items.length) * 100) : 0
              return (
                <div key={room.name} className="card" style={{ border: '1px solid var(--border-soft)', overflow: 'hidden', padding: 0 }}>
                  <div style={{ padding: 16, borderBottom: '1px solid var(--border-soft)' }}>
                    <div className="flex items-center justify-between" style={{ marginBottom: 8 }}>
                      <h2 className="flex items-center" style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--primary)', gap: 8 }}>
                        <Icon name="weekend" style={{ color: 'var(--text-2)', fontSize: 22 }} />
                        {room.name}
                      </h2>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-2)' }}>{done}/{room.items.length} Packed</span>
                    </div>
                    <div style={{ width: '100%', height: 12, background: 'var(--surface-container-highest)', borderRadius: 9999, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent)', borderRadius: 9999, transition: 'width 500ms ease' }} />
                    </div>
                  </div>

                  <div>
                    {room.items.map((it, idx) => (
                      <label
                        key={it.id}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                          borderBottom: '1px solid var(--border-soft)', cursor: 'pointer',
                          background: it.checked ? 'var(--surface-container-lowest)' : 'var(--surface)',
                          textDecoration: it.checked ? 'line-through' : 'none', opacity: it.checked ? 0.6 : 1,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={it.checked}
                          onChange={() => toggle(rooms.indexOf(room), idx)}
                          className="checkbox"
                          style={{ width: 22, height: 22, accentColor: 'var(--primary)' }}
                        />
                        <span style={{ flex: 1, fontSize: '0.9rem', color: 'var(--text)' }}>{it.name}</span>
                      </label>
                    ))}
                  </div>

                  <div style={{ padding: 12, borderTop: '1px solid var(--border-soft)', background: 'var(--surface)' }}>
                    <button className="btn btn-outline btn-sm" style={{ width: '100%', gap: 8 }}>
                      <Icon name="add" style={{ fontSize: 18 }} /> Add Item
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {rooms.length > 0 && (
            <div className="flex items-center justify-end" style={{ marginTop: 20 }}>
              <button className="btn btn-accent" style={{ width: 'auto', padding: '12px 24px', borderRadius: 9999, gap: 8 }}>
                <Icon name="inventory_2" fill style={{ fontSize: 18 }} /> Finalize Inventory
              </button>
            </div>
          )}
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
