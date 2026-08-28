import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Icon from '../components/Icon'
import api from '../api/client'
import { useAuth } from '../context/auth'

const timeLabel = (value) => new Date(value).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

export default function Messages() {
  const { bookingId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [conversation, setConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  const loadConversation = useCallback(async () => {
    if (!bookingId) return
    try {
      const res = await api.get(`/messages/bookings/${bookingId}`)
      setConversation(res.data.conversation)
      setMessages(res.data.messages)
      setError('')
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to load this conversation.')
    } finally {
      setLoading(false)
    }
  }, [bookingId])

  useEffect(() => {
    if (bookingId) {
      const firstLoad = window.setTimeout(loadConversation, 0)
      const timer = window.setInterval(loadConversation, 15000)
      return () => {
        window.clearTimeout(firstLoad)
        window.clearInterval(timer)
      }
    }

    api.get('/messages')
      .then((res) => setConversations(res.data))
      .catch(() => setError('Unable to load conversations.'))
      .finally(() => setLoading(false))
  }, [bookingId, loadConversation])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (event) => {
    event.preventDefault()
    const body = draft.trim()
    if (!body || sending) return

    setSending(true)
    try {
      const res = await api.post(`/messages/bookings/${bookingId}`, { body })
      setMessages((current) => [...current, res.data.message])
      setDraft('')
      setError('')
      await loadConversation()
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to send your message.')
    } finally {
      setSending(false)
    }
  }

  const otherParty = conversation && (user?.role === 'mover' ? conversation.client_name : conversation.company_name)
  const otherPartyAvatar = conversation && (user?.role === 'mover' ? conversation.client_avatar_url : null)

  return (
    <div className="app-shell">
      <TopBar title="Messages" />
      <main className="page">
        <div className="page-inner" style={{ paddingBottom: bookingId ? 92 : 0 }}>
          {loading && <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>Loading messages…</p>}
          {error && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: 12 }}>{error}</p>}

          {!bookingId && !loading && !error && (
            <>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>Conversations</h1>
              <p style={{ color: 'var(--text-2)', fontSize: '0.9rem', marginBottom: 20 }}>Messages are kept private to each move.</p>
              {conversations.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', color: 'var(--text-2)' }}>
                  <Icon name="chat_bubble" style={{ color: 'var(--accent-dark)', fontSize: 28, marginBottom: 8 }} />
                  <p style={{ fontSize: '0.9rem' }}>Your move conversations will appear here.</p>
                </div>
              ) : conversations.map((item) => {
                const party = user?.role === 'mover' ? item.client_name : item.company_name
                const avatarUrl = user?.role === 'mover' ? item.client_avatar_url : null
                return (
                  <Link key={item.booking_id} to={`/messages/${item.booking_id}`} className="card" style={{ display: 'block', marginBottom: 12, border: '1px solid var(--border-soft)', padding: 16 }}>
                    <div className="flex items-center" style={{ gap: 12 }}>
                      <div className="mover-card__avatar" style={{ width: 42, height: 42, fontSize: '0.85rem', backgroundImage: avatarUrl ? `url(${avatarUrl})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
                        {!avatarUrl && party?.slice(0, 2).toUpperCase()}
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="flex items-center justify-between" style={{ gap: 8 }}>
                          <h2 style={{ color: 'var(--primary)', fontSize: '0.95rem', fontWeight: 700 }}>{party}</h2>
                          {item.unread_count > 0 && <span style={{ background: 'var(--accent)', color: 'var(--primary)', borderRadius: 9999, fontSize: '0.7rem', fontWeight: 700, minWidth: 20, padding: '2px 6px', textAlign: 'center' }}>{item.unread_count}</span>}
                        </div>
                        <p style={{ color: 'var(--text-3)', fontSize: '0.75rem', margin: '2px 0 4px' }}>Move #{item.booking_id} · {item.moving_date}</p>
                        <p style={{ color: 'var(--text-2)', fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.latest_message?.body || 'Start the conversation about this move.'}</p>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </>
          )}

          {bookingId && !loading && conversation && (
            <>
              <button onClick={() => navigate('/messages')} style={{ border: 0, background: 'none', color: 'var(--accent-dark)', fontWeight: 700, fontSize: '0.82rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Icon name="arrow_back" style={{ fontSize: 18 }} /> All conversations
              </button>
              <div className="card" style={{ padding: 14, border: '1px solid var(--border-soft)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="mover-card__avatar" style={{ width: 40, height: 40, fontSize: '0.85rem', backgroundImage: otherPartyAvatar ? `url(${otherPartyAvatar})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
                  {!otherPartyAvatar && otherParty?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h1 style={{ color: 'var(--primary)', fontSize: '1rem', fontWeight: 700 }}>{otherParty}</h1>
                  <p style={{ color: 'var(--text-2)', fontSize: '0.76rem', marginTop: 3 }}>Move #{conversation.booking_id} · {conversation.moving_date}</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {messages.length === 0 && <p style={{ color: 'var(--text-2)', fontSize: '0.86rem', textAlign: 'center', padding: 24 }}>Say hello and coordinate the details of your move.</p>}
                {messages.map((message) => {
                  const mine = message.sender_id === user?.id
                  const avatarUrl = mine ? null : message.sender_avatar_url
                  return (
                    <div key={message.id} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '82%' }}>
                      {!mine && <p style={{ color: 'var(--text-3)', fontSize: '0.7rem', marginBottom: 3 }}>{message.sender_name}</p>}
                      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexDirection: mine ? 'row-reverse' : 'row' }}>
                        {!mine && (
                          <div className="mover-card__avatar" style={{ width: 28, height: 28, fontSize: '0.65rem', flexShrink: 0, backgroundImage: avatarUrl ? `url(${avatarUrl})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
                            {!avatarUrl && message.sender_name?.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div style={{ background: mine ? 'var(--primary)' : 'var(--surface)', color: mine ? '#fff' : 'var(--text)', border: mine ? 'none' : '1px solid var(--border-soft)', borderRadius: mine ? '14px 14px 3px 14px' : '14px 14px 14px 3px', padding: '10px 12px', boxShadow: 'var(--shadow-sm)', fontSize: '0.88rem', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{message.body}</div>
                      </div>
                      <p style={{ color: 'var(--text-3)', fontSize: '0.68rem', textAlign: mine ? 'right' : 'left', marginTop: 3 }}>{timeLabel(message.created_at)}</p>
                    </div>
                  )
                })}
                <div ref={bottomRef} />
              </div>
            </>
          )}
        </div>
      </main>

      {bookingId && conversation && (
        <form onSubmit={sendMessage} style={{ position: 'fixed', bottom: 'var(--nav-h)', left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, background: 'var(--surface)', borderTop: '1px solid var(--border-soft)', padding: 10, display: 'flex', gap: 8, zIndex: 50 }}>
          <textarea value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} rows={1} placeholder="Write a message…" aria-label="Message" style={{ flex: 1, resize: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', fontSize: '0.88rem' }} />
          <button type="submit" disabled={!draft.trim() || sending} aria-label="Send message" style={{ border: 0, borderRadius: 8, background: 'var(--accent)', color: 'var(--primary)', width: 42, opacity: !draft.trim() || sending ? 0.55 : 1 }}><Icon name="send" style={{ fontSize: 20 }} /></button>
        </form>
      )}
      <BottomNav />
    </div>
  )
}
