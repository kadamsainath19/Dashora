import { ArrowLeft, LogOut, MapPin, Pencil, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AccountShell from '../components/AccountShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const { user, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  }));
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  if (!user) return <Navigate to="/account/sign-in" replace />;

  const update = (event) => {
    setSaved(false);
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = (event) => {
    event.preventDefault();
    setError('');
    setSaved(false);
    if (form.name.trim().length < 2) return setError('Enter a name with at least two characters.');
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) return setError('Enter a valid 10-digit Indian mobile number.');
    try {
      updateProfile(form);
      setSaved(true);
    } catch (profileError) {
      setError(profileError.message);
    }
  };

  const leaveAccount = () => {
    signOut();
    navigate('/account/sign-in', { replace: true });
  };

  return (
    <AccountShell>
      <Link to="/" className="profile-back"><ArrowLeft size={14} /> Back to shopping</Link>
      <div className="profile-title">
        <span className="profile-avatar"><UserRound size={23} /></span>
        <div><span className="eyebrow">YOUR DASHORA ACCOUNT</span><h2>Hi, {user.name.split(' ')[0]}.</h2></div>
        <span className="profile-demo-badge"><ShieldCheck size={13} /> DEMO</span>
      </div>
      <p className="account-subtitle">Your details are saved on this browser for your next visit.</p>
      <form className="account-form profile-form" onSubmit={submit}>
        <label htmlFor="profile-name">Full name</label>
        <div className="account-input"><UserRound size={17} /><input id="profile-name" name="name" autoComplete="name" value={form.name} onChange={update} required minLength={2} /></div>
        <label htmlFor="profile-email">Email address</label>
        <div className="account-input account-input-readonly"><span className="email-symbol">@</span><input id="profile-email" type="email" value={user.email} readOnly aria-describedby="email-note" /></div>
        <small id="email-note" className="profile-field-note">Email is the local demo sign-in identifier.</small>
        <label htmlFor="profile-phone">Mobile number</label>
        <div className="account-input"><span className="phone-prefix">+91</span><input id="profile-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={form.phone} onChange={update} maxLength={10} required /></div>
        <label htmlFor="profile-address">Delivery address <span className="optional-label">OPTIONAL</span></label>
        <div className="account-input account-address-input"><MapPin size={17} /><textarea id="profile-address" name="address" autoComplete="street-address" rows="2" placeholder="Flat, street, landmark, area..." value={form.address} onChange={update} /></div>
        {error && <p className="account-error" role="alert">{error}</p>}
        {saved && <p className="account-success" role="status">Your profile details are saved on this device.</p>}
        <button className="button button-lime account-submit" type="submit"><Pencil size={15} /> Save changes</button>
      </form>
      <button className="sign-out-button" type="button" onClick={leaveAccount}><LogOut size={15} /> Sign out</button>
      <div className="account-demo-note">This local demo has no password, server verification, or secure cross-device account.</div>
    </AccountShell>
  );
}
