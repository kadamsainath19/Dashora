import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const PROFILES_KEY = 'dashora-demo-profiles-v1';
const ACTIVE_PROFILE_KEY = 'dashora-demo-active-profile-v1';

function readProfiles() {
  try {
    const stored = JSON.parse(localStorage.getItem(PROFILES_KEY) || '[]');
    return Array.isArray(stored)
      ? stored.filter((profile) => profile && typeof profile.email === 'string' && typeof profile.name === 'string')
      : [];
  } catch (error) {
    console.warn('Could not restore saved Dashora demo profiles.', error);
    return [];
  }
}

function readActiveEmail() {
  return localStorage.getItem(ACTIVE_PROFILE_KEY);
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export function AuthProvider({ children }) {
  const [profiles, setProfiles] = useState(readProfiles);
  const [activeEmail, setActiveEmail] = useState(readActiveEmail);
  const user = profiles.find((profile) => profile.email === activeEmail) || null;

  useEffect(() => {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    if (activeEmail) localStorage.setItem(ACTIVE_PROFILE_KEY, activeEmail);
    else localStorage.removeItem(ACTIVE_PROFILE_KEY);
  }, [activeEmail]);

  const register = (details) => {
    const email = normalizeEmail(details.email);
    if (profiles.some((profile) => profile.email === email)) {
      throw new Error('A profile with this email already exists on this device. Sign in instead.');
    }

    const profile = {
      name: details.name.trim(),
      email,
      phone: details.phone.trim(),
      address: '',
    };
    setProfiles((current) => [...current, profile]);
    setActiveEmail(email);
    return profile;
  };

  const signIn = (emailInput) => {
    const email = normalizeEmail(emailInput);
    const profile = profiles.find((entry) => entry.email === email);
    if (!profile) {
      throw new Error('No profile for that email was found in this browser. Create a profile to continue.');
    }
    setActiveEmail(email);
    return profile;
  };

  const updateProfile = (details) => {
    if (!user) throw new Error('Sign in before updating your profile.');
    const updatedProfile = {
      ...user,
      name: details.name.trim(),
      phone: details.phone.trim(),
      address: details.address.trim(),
    };
    setProfiles((current) => current.map((profile) =>
      profile.email === user.email ? updatedProfile : profile,
    ));
    return updatedProfile;
  };

  const signOut = () => setActiveEmail(null);

  const value = useMemo(() => ({
    user,
    register,
    signIn,
    updateProfile,
    signOut,
  }), [user, profiles]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider.');
  return context;
}
