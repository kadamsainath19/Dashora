import { ArrowRight, Mail, Phone, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AccountShell from '../components/AccountShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    setError('');
    if (form.name.trim().length < 2) return setError('Enter your name so we know what to call you.');
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) return setError('Enter a valid 10-digit Indian mobile number.');
    try {
      register(form);
      navigate('/profile');
    } catch (registrationError) {
      setError(registrationError.message);
    }
  };

  return (
    <AccountShell>
      <span className="eyebrow">YOUR DASHORA PROFILE</span>
      <h2>Let’s get to <em>know you.</em></h2>
      <p className="account-subtitle">Just the basics. You can update these anytime.</p>
      <form className="account-form" onSubmit={submit}>
        <label htmlFor="register-name">Full name</label>
        <div className="account-input"><UserRound size={17} /><input id="register-name" name="name" autoComplete="name" placeholder="e.g. Aanya Sharma" value={form.name} onChange={update} required minLength={2} /></div>
        <label htmlFor="register-email">Email address</label>
        <div className="account-input"><Mail size={17} /><input id="register-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={update} required /></div>
        <label htmlFor="register-phone">Mobile number</label>
        <div className="account-input"><Phone size={17} /><span className="phone-prefix">+91</span><input id="register-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" value={form.phone} onChange={update} maxLength={10} required /></div>
        {error && <p className="account-error" role="alert">{error}</p>}
        <button className="button button-lime account-submit" type="submit">Create profile <ArrowRight size={17} /></button>
      </form>
      <p className="account-switch">Already have a profile? <Link to="/account/sign-in">Sign in</Link></p>
      <div className="account-demo-note">Demo only: profile details stay in local browser storage on this device.</div>
    </AccountShell>
  );
}
