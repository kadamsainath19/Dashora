import { MapPin, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import Logo from './Logo.jsx';

export default function Header({ search, setSearch, onCartOpen }) {
  const { itemCount } = useCart();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [deliveryLocation, setDeliveryLocation] = useState('Indiranagar, Bengaluru');
  const [locationOpen, setLocationOpen] = useState(false);
  const locations = ['Indiranagar, Bengaluru', 'Koramangala, Bengaluru', 'HSR Layout, Bengaluru'];

  return (
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <button className="location-button" type="button" aria-expanded={locationOpen} onClick={() => setLocationOpen((open) => !open)} aria-label={`Delivery location: ${deliveryLocation}`}>
          <span className="location-icon"><MapPin size={17} /></span>
          <span className="location-copy"><small>Delivering to</small><strong>{deliveryLocation}</strong></span>
        </button>
        {locationOpen && <div className="location-menu"><span>Choose your area</span>{locations.map((area) => <button key={area} type="button" onClick={() => { setDeliveryLocation(area); setLocationOpen(false); }}><MapPin size={14} />{area}{area === deliveryLocation && <b>✓</b>}</button>)}</div>}
        <label className="search-box">
          <Search size={19} />
          <input
            type="search"
            placeholder="Search for fruits, milk, snacks..."
            aria-label="Search products"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              if (location.pathname !== '/') navigate(`/?q=${encodeURIComponent(event.target.value)}`);
            }}
          />
          {search && <button className="clear-search" type="button" aria-label="Clear search" onClick={() => setSearch('')}><X size={16} /></button>}
        </label>
        <div className="delivery-chip"><span className="delivery-pulse" /> <span><b>10 min</b><small>delivery</small></span></div>
        <Link className="account-button" to={user ? '/profile' : '/account/sign-in'} aria-label={user ? `Open profile for ${user.name}` : 'Sign in to Dashora'}>
          <UserRound size={18} /><span>{user ? user.name.split(' ')[0] : 'Sign in'}</span>
        </Link>
        <button className="cart-button" type="button" onClick={onCartOpen} aria-label={`Open cart, ${itemCount} items`}>
          <ShoppingBag size={19} /><span className="cart-button-text">Cart</span>
          {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
        </button>
      </div>
      <div className="mobile-location"><MapPin size={14} /><span>Delivering to <b>{deliveryLocation}</b></span><span className="mobile-time">10 min</span></div>
    </header>
  );
}
