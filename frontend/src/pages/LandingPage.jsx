import { Link } from 'react-router-dom'
import Icon from '../components/Icon'

const highlights = [
  { icon: 'route', title: 'A plan that moves with you', text: 'Compare options, build your inventory, and book in minutes.' },
  { icon: 'forum', title: 'One clear conversation', text: 'Keep every question and update with your moving team in one place.' },
  { icon: 'radar', title: 'Calm on move day', text: 'See live progress and know what happens next, without the chase.' },
]

export default function LandingPage() {
  return (
    <div className="new-landing">
      <header className="new-landing__nav">
        <Link to="/" className="new-brand" aria-label="SmartMove home"><span><Icon name="local_shipping" fill /></span>SmartMove</Link>
        <nav><a href="#how-it-works">How it works</a><a href="#why-smartmove">Why SmartMove</a><Link to="/login/partner">For movers</Link></nav>
        <Link className="new-nav-action" to="/welcome">Sign in <Icon name="arrow_outward" /></Link>
      </header>

      <main>
        <section className="new-hero">
          <div className="new-hero__copy">
            <p className="new-kicker"><i />The calmer way to relocate</p>
            <h1>Your next chapter<br /><em>starts smoothly.</em></h1>
            <p>From your first quote to the final box, SmartMove turns a thousand moving details into one clear, beautiful plan.</p>
            <div className="new-hero__actions"><Link to="/quote" className="new-button new-button--dark">Plan my move <Icon name="arrow_forward" /></Link><Link to="/marketplace" className="new-button new-button--light">Explore movers</Link></div>
            <div className="new-trust"><span><Icon name="verified" fill /></span><p><b>10,000+ moves made simpler</b><br />Rated 4.9 by people on the move</p></div>
          </div>
          <div className="new-hero__art" aria-label="SmartMove planning dashboard preview">
            <div className="new-sun" /><div className="new-route new-route--one" /><div className="new-route new-route--two" />
            <div className="new-dash">
              <div className="new-dash__top"><span className="new-dash__logo"><Icon name="local_shipping" fill /></span><span>Tuesday, June 24</span><b>AJ</b></div>
              <div className="new-dash__title"><small>Your move is on track</small><strong>18 days to go</strong><span>See your plan <Icon name="arrow_forward" /></span></div>
              <div className="new-dash__route"><i><Icon name="home" /></i><b /><i><Icon name="location_on" fill /></i><div><strong>Home to new home</strong><small>Jun 24 · 9:00 AM</small></div></div>
              <div className="new-dash__cards"><div><Icon name="inventory_2" /><span><small>Packing</small><b>72% complete</b></span></div><div><Icon name="forum" /><span><small>Messages</small><b>New update</b></span></div></div>
            </div>
            <div className="new-float new-float--truck"><Icon name="local_shipping" fill /><span>On schedule</span></div>
            <div className="new-float new-float--note"><Icon name="check_circle" fill /><span>Quote saved</span></div>
          </div>
        </section>

        <section className="new-proof"><div><b>4.9<span>/5</span></b><p>average mover rating</p></div><div><b>24<span>/7</span></b><p>move-day visibility</p></div><div><b>10k<span>+</span></b><p>moves coordinated</p></div><div><b>100<span>%</span></b><p>clearer next steps</p></div></section>

        <section className="new-story" id="how-it-works"><div className="new-story__intro"><p className="new-kicker"><i />Your move, in focus</p><h2>Good moves have<br />a little more <em>space.</em></h2></div><p className="new-story__body">Space to compare the right team. Space to organize every detail. Space to actually feel excited about where you’re headed.</p></section>
        <section className="new-features" id="why-smartmove">{highlights.map((item, index) => <article key={item.title}><span className="new-features__count">0{index + 1}</span><span className="new-features__icon"><Icon name={item.icon} /></span><h3>{item.title}</h3><p>{item.text}</p><Icon className="new-features__arrow" name="arrow_outward" /></article>)}</section>

        <section className="new-workspace"><div className="new-workspace__copy"><p className="new-kicker"><i />One home for every detail</p><h2>Less switching tabs.<br />More moving <em>forward.</em></h2><p>Your personalized workspace keeps your quote, checklist, move team, and updates right where they belong.</p><ul><li><Icon name="check" />Transparent quotes, no surprise math</li><li><Icon name="check" />A checklist built around your home</li><li><Icon name="check" />Direct access to your moving company</li></ul><Link to="/quote" className="new-text-link">Build my move plan <Icon name="arrow_forward" /></Link></div><div className="new-workspace__art"><div className="new-task-card"><span>Move checklist</span><b>6 of 8 tasks complete</b><div><i /><i /><i /><i /></div><p><Icon name="check_circle" fill /> Confirm move date</p><p><Icon name="check_circle" fill /> Save preferred mover</p><p><Icon name="circle" /> Finish kitchen inventory</p></div><div className="new-message-card"><Icon name="forum" /><p><b>Apex Logistics</b><br />We’ve confirmed your crew.</p><small>Now</small></div></div></section>

        <section className="new-cta"><p className="new-kicker"><i />Your fresh start is waiting</p><h2>Make room for<br /><em>what’s next.</em></h2><Link to="/quote" className="new-button new-button--gold">Get started free <Icon name="arrow_forward" /></Link></section>
      </main>
      <footer className="new-footer"><Link to="/" className="new-brand"><span><Icon name="local_shipping" fill /></span>SmartMove</Link><p>Moving with a little more ease.</p><div><Link to="/login/client">Client sign in</Link><Link to="/login/partner">Mover sign in</Link></div></footer>
    </div>
  )
}
