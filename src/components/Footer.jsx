import { Facebook, Instagram, Mail, Phone, Youtube } from 'lucide-react';
import Logo from './Logo.jsx';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-about" id="about"><Logo light /><h4>About Dashora</h4><p>Freshness meets speed. Your everyday favorites, delivered before the kettle boils.</p><span className="footer-note">Made for your kind of everyday.</span></div>
        <div><h4>Explore</h4><a href="/#categories">Shop categories</a><a href="/#popular">Popular near you</a><a href="#about">Our story</a></div>
        <div><h4>For your shop</h4><Link to="/admin">Local admin dashboard</Link></div>
        <div><h4>Say hello</h4><a href="mailto:hello@dashora.demo"><Mail size={15} /> hello@dashora.demo</a><a href="tel:+918000000000"><Phone size={15} /> +91 80000 00000</a><a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={15} /> Instagram</a><a href="https://facebook.com" target="_blank" rel="noreferrer"><Facebook size={15} /> Facebook</a><a href="https://youtube.com" target="_blank" rel="noreferrer"><Youtube size={15} /> YouTube</a></div>
      </div>
      <div className="footer-bottom"><span>© 2026 DASHORA. All rights reserved.</span><span>Demo experience · No real orders or payments</span></div>
    </footer>
  );
}
