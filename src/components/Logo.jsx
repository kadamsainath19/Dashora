import { Zap } from 'lucide-react';

export default function Logo({ light = false }) {
  return (
    <a className={`brand ${light ? 'brand-light' : ''}`} href="/" aria-label="Dashora home">
      <span className="brand-mark"><Zap size={19} fill="currentColor" strokeWidth={2.6} /></span>
      <span>DASHORA<span className="brand-dot">.</span></span>
    </a>
  );
}
