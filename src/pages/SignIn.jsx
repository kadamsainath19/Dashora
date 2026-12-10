import { ArrowRight, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AccountShell from '../components/AccountShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const submit = (event) => {
    event.preventDefault();
    setError('');
    try {
      signIn(email);
      navigate('/profile');
    } catch (signInError) {
      setError(signInError.message);
    }
  };

  return (
    <AccountShell>
      <span className="eyebrow">WELCOME BACK</span>
      <h2>Sign in to <em>Dashora.</em></h2>
      <p className="account-subtitle">Enter the email you used for your demo profile.</p>
      <form className="account-form" onSubmit={submit}>
        <label htmlFor="signin-email">Email address</label>
        <div className="account-input"><Mail size={17} /><input id="signin-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
        {error && <p className="account-error" role="alert">{error}</p>}
        <button className="button button-lime account-submit" type="submit">Continue <ArrowRight size={17} /></button>
      </form>
      <p className="account-switch">New around here? <Link to="/account/register">Create your profile</Link></p>
      <div className="account-demo-note">Demo sign-in recognizes profiles saved in this browser only. It is not a secure account system.</div>
    </AccountShell>
  );
}
