import React, { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) setError(error.code === 'invalid_credentials' ? 'Correo o contraseña incorrectos.' : 'No pudimos iniciar sesión. Intenta de nuevo en unos minutos.');
  }

  return (
    <div className="ro-login-screen">
      <form className="ro-login-card" onSubmit={handleLogin}>
        <div className="ro-brand-mark ro-brand-mark-lg">OT</div>
        <h1>Centro de Operaciones</h1>
        <p className="ro-login-sub">Inicia sesión para administrar Ometepe Travel.</p>
        {error && (
          <div className="ro-alert" role="alert">
            <AlertCircle size={15} /> {error}
          </div>
        )}
        <div className="ro-field">
          <label htmlFor="login-email">Correo</label>
          <input
            autoComplete="username" id="login-email"
            type="email"
            required
            className="ro-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tú@ometepetravel.com"
          />
        </div>
        <div className="ro-field">
          <label htmlFor="login-password">Contraseña</label>
          <input
            autoComplete="current-password" id="login-password"
            type="password"
            required
            className="ro-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>
        <button type="submit" className="ro-btn ro-btn-primary ro-btn-block" disabled={loading}>
          {loading ? <Loader2 size={16} className="ro-spin" /> : null}
          {loading ? 'Ingresando…' : 'Ingresar'}
        </button>
        <a href="mailto:soporte@ometepetravel.com">Solicitar ayuda para recuperar mi acceso</a>
      </form>
    </div>
  );
}
