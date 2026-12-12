import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';

export const AuthScreen: React.FC = () => {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (!isSupabaseConfigured) {
    return (
      <main style={pageStyle}>
        <div style={cardStyle}>
          <h1 style={{ margin: '0 0 12px' }}>Supabase setup needed</h1>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Create a <code>.env.local</code> file in the project root with your Supabase project URL
            and anon key, then restart the dev server.
          </p>
          <pre style={codeStyle}>
            {`VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY`}
          </pre>
        </div>
      </main>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      if (mode === 'signin') {
        await signIn(email.trim(), password);
      } else {
        const result = await signUp(email.trim(), password);
        setMessage(
          result.needsConfirmation
            ? 'Check your email to confirm your account, then sign in.'
            : 'Account created. You are signed in.'
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main style={pageStyle}>
      <form onSubmit={submit} style={cardStyle}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>New HSK 4 Practice</h1>
        <p style={{ margin: '6px 0 20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Sign in to save your progress to your own account.
        </p>

        <label style={labelStyle}>Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <label style={{ ...labelStyle, marginTop: '14px' }}>Password</label>
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
          placeholder="at least 6 characters"
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
        />

        {error && <p style={{ color: 'var(--wrong)', fontSize: '0.85rem' }}>{error}</p>}
        {message && <p style={{ color: 'var(--correct)', fontSize: '0.85rem' }}>{message}</p>}

        <button type="submit" disabled={busy} style={{ ...buttonStyle, marginTop: '20px' }}>
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>

        <button
          type="button"
          onClick={() => {
            setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
            setError(null);
            setMessage(null);
          }}
          style={{ ...buttonStyle, marginTop: '10px', background: 'var(--surface-muted)' }}
        >
          {mode === 'signin' ? 'Need an account? Sign up' : 'Have an account? Sign in'}
        </button>
      </form>
    </main>
  );
};

const pageStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px',
};

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '420px',
  background: 'var(--surface)',
  border: '1.5px solid var(--border)',
  borderRadius: '18px',
  padding: '28px',
  boxShadow: '0 8px 30px rgba(0,0,0,0.05)',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: 600,
  marginBottom: '6px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 12px',
  borderRadius: '10px',
  border: '1.5px solid var(--border-strong)',
  background: 'var(--surface)',
  color: 'var(--text)',
  fontSize: '1rem',
  outline: 'none',
};

const buttonStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: '10px',
  border: 'none',
  background: 'var(--accent)',
  color: '#fff',
  fontWeight: 700,
  cursor: 'pointer',
};

const codeStyle: React.CSSProperties = {
  background: 'var(--surface-muted)',
  padding: '12px',
  borderRadius: '10px',
  overflowX: 'auto',
  fontSize: '0.82rem',
};
