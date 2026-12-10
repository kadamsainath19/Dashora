import { ArrowLeft, ArrowUpRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';

export default function AccountShell({ children }) {
  return (
    <main className="account-page">
      <div className="account-layout">
        <section className="account-story">
          <Logo light />
          <div className="account-story-copy">
            <span className="account-kicker"><Zap size={13} fill="currentColor" /> A LITTLE MORE PERSONAL</span>
            <h1>Your good stuff,<br /><em>your way.</em></h1>
            <p>Save your details once, then get back to the good part — picking what’s fresh.</p>
            <div className="account-story-stamp"><span>⚡</span><div><strong>10-minute kind of days</strong><small>Made easier, one delivery at a time</small></div></div>
          </div>
          <div className="account-story-foot"><span>FRESHNESS MEETS SPEED</span><ArrowUpRight size={17} /></div>
          <span className="account-orbit orbit-one" /><span className="account-orbit orbit-two" />
        </section>
        <section className="account-main">
          <Link to="/" className="account-back"><ArrowLeft size={15} /> Back to Dashora</Link>
          <div className="account-content">{children}</div>
          <p className="account-privacy">Browser demo · No passwords or payment details are collected.</p>
        </section>
      </div>
    </main>
  );
}
