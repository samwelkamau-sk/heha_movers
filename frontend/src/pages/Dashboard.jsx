import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Icon from '../components/Icon'
import api from '../api/client'
import { useAuth } from '../context/auth'

const stats = [
  { label: 'Move Progress', value: '74%', icon: 'trending_up', tone: 'green' },
  { label: 'Quote Range', value: '$1.8k', icon: 'request_quote', tone: 'gold' },
  { label: 'Packed Rooms', value: '6/8', icon: 'inventory_2', tone: 'blue' },
]

const tasks = [
  { label: 'Confirm elevator access', done: true },
  { label: 'Finish kitchen inventory', done: true },
  { label: 'Choose coverage level', done: false },
  { label: 'Message your mover', done: false },
]

export default function Dashboard() {
  const { role, user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [conversations, setConversations] = useState([])

  useEffect(() => {
    if (role === 'mover') {
      api.get(`/movers/${user?.mover_id || 1}/jobs`)
        .then((res) => setJobs(res.data))
        .catch(() => setJobs([]))
    }
    api.get('/messages')
      .then((res) => setConversations(res.data))
      .catch(() => setConversations([]))
  }, [role, user?.mover_id])

  const pendingJobs = jobs.filter((job) => job.status === 'pending')
  const activeJobs = jobs.filter((job) => ['pending', 'confirmed', 'in_progress'].includes(job.status))
  const latestConversation = conversations[0]
  const latestParty = latestConversation
    ? (role === 'mover' ? latestConversation.client_name : latestConversation.company_name) || 'SmartMove'
    : 'SmartMove'
  const dashboardStats = role === 'mover'
    ? [
        { label: 'Quote Requests', value: String(pendingJobs.length), icon: 'request_quote', tone: 'gold' },
        { label: 'Active Jobs', value: String(activeJobs.length), icon: 'local_shipping', tone: 'green' },
        { label: 'Unread Messages', value: String(conversations.reduce((sum, item) => sum + item.unread_count, 0)), icon: 'forum', tone: 'blue' },
      ]
    : stats

  return (
    <div className="app-shell dashboard-page">
      <TopBar title="Dashboard" />
      <main className="page">
        <div className="page-inner dashboard-page__inner">
          <section className="dashboard-hero">
            <div>
              <p className="dashboard-kicker">Today&apos;s move plan</p>
              <h1>{role === 'mover' ? 'New requests are ready.' : 'Everything is lining up.'}</h1>
              <p>{role === 'mover' ? 'Review quote requests, keep client messages moving, and turn pending jobs into confirmed moves.' : 'Your quote, inventory, moving team, and live updates are collected here so the next step is always obvious.'}</p>
            </div>
            <Link to={role === 'mover' ? '/mover/jobs' : '/quote'} className="dashboard-hero__action">
              <Icon name={role === 'mover' ? 'assignment' : 'add'} />
              {role === 'mover' ? 'View Jobs' : 'New Quote'}
            </Link>
          </section>

          <section className="dashboard-stats" aria-label="Move stats">
            {dashboardStats.map((stat) => (
              <article key={stat.label} className={`dashboard-stat dashboard-stat--${stat.tone}`}>
                <span><Icon name={stat.icon} /></span>
                <div>
                  <strong>{stat.value}</strong>
                  <small>{stat.label}</small>
                </div>
              </article>
            ))}
          </section>

          <section className="dashboard-grid">
            <article className="dashboard-panel dashboard-panel--wide">
              <div className="dashboard-panel__head">
                <div>
                  <h2>Active Move</h2>
                  <p>{role === 'mover' ? `${activeJobs.length} active client moves` : 'Brooklyn apartment to Austin townhome'}</p>
                </div>
                <span className="dashboard-badge">{role === 'mover' ? `${pendingJobs.length} pending` : 'In progress'}</span>
              </div>
              {role === 'mover' && activeJobs.length > 0 ? (
                <div className="dashboard-job-stack">
                  {activeJobs.slice(0, 3).map((job) => (
                    <Link key={job.id} to={`/messages/${job.id}`} className="dashboard-job-row">
                      <span><Icon name="request_quote" /></span>
                      <div>
                        <strong>Move to {job.destination_address.split(',')[0]}</strong>
                        <small>{job.pickup_address} • {job.moving_date}</small>
                      </div>
                      <b>{job.quote_total ? `$${job.quote_total.toLocaleString()}` : 'Review'}</b>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="dashboard-route-card">
                <div className="dashboard-route-card__map">
                  <span className="dashboard-route-card__pin dashboard-route-card__pin--start"><Icon name="home" /></span>
                  <i />
                  <span className="dashboard-route-card__pin dashboard-route-card__pin--end"><Icon name="flag" /></span>
                  <b><Icon name="local_shipping" fill /></b>
                </div>
                <div className="dashboard-route-card__details">
                  <strong>Arrival estimate: 12:45 PM</strong>
                  <span>15 miles away • Crew lead Marcus Johnson</span>
                  <Link to="/tracking">Track move <Icon name="arrow_forward" /></Link>
                </div>
              </div>
              )}
            </article>

            <article className="dashboard-panel">
              <div className="dashboard-panel__head">
                <div>
                  <h2>Checklist</h2>
                  <p>Two items need attention.</p>
                </div>
                <Link to="/inventory"><Icon name="arrow_forward" /></Link>
              </div>
              <div className="dashboard-task-list">
                {tasks.map((task) => (
                  <div key={task.label} className={task.done ? 'is-done' : ''}>
                    <Icon name={task.done ? 'check_circle' : 'radio_button_unchecked'} fill={task.done} />
                    <span>{task.label}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="dashboard-panel">
              <div className="dashboard-panel__head">
                <div>
                  <h2>Messages</h2>
                  <p>{latestConversation ? 'Latest conversation update.' : 'No conversations yet.'}</p>
                </div>
                <Link to="/messages"><Icon name="arrow_forward" /></Link>
              </div>
              <div className="dashboard-message">
                <span>{latestParty.slice(0, 2).toUpperCase()}</span>
                <p><strong>{latestParty}</strong> {latestConversation?.latest_message?.body || 'New quote conversations will appear here.'}</p>
              </div>
            </article>
          </section>
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
