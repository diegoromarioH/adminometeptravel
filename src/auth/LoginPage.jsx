import React, { useState, useEffect } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export default function LoginPage({ recovery = false, onRecovery = () => {} }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const [step, setStep] = useState('email');
  const [token, setToken] = useState('');
  const [confirm, setConfirm] = useState('');
  const [until, setUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const remaining = Math.max(0, Math.ceil((until - now) / 1000));
  async function recover(e, resend = false) {
    e.preventDefault();
    if (loading || (resend && remaining)) return;
    setLoading(true); setError(null);
    try {
      if (step === 'email' || resend) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
        if (error) throw error;
        setToken(''); setUntil(Date.now() + 60000); setNow(Date.now()); setStep('code');
      } else if (step === 'code') {
        const { data, error } = await supabase.auth.verifyOtp({ email: email.trim(), token, type: 'recovery' });
        if (error || !data.session) throw error || new Error('No session');
        setPassword(''); setConfirm(''); setStep('password');
      } else if (step === 'password') {
        if (password.length < 8 || password !== confirm) { setError('Usa al menos 8 caracteres y confirma la misma contraseña.'); return; }
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setPassword(''); setConfirm(''); setToken(''); setStep('logout');
        const result = await supabase.auth.signOut();
        if (result.error) throw result.error;
        setStep('success');
      } else if (step === 'logout') {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        setStep('success');
      }
    } catch (err) {
      setError(step === 'code' && !resend ? 'Ese código no funcionó. Revisa los dígitos o solicita otro.' : step === 'password' ? 'No pudimos completar el cambio. Revisa los requisitos de contraseña e intenta otra vez.' : 'No pudimos completar la solicitud. Intenta nuevamente en unos minutos.');
    } finally { setLoading(false); }
  }
  function leave() { setError(null); setPassword(''); setToken(''); setConfirm(''); setStep('email'); onRecovery(false); }
  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) setError(error.code === 'invalid_credentials' ? 'Correo o contraseña incorrectos.' : 'No pudimos iniciar sesión. Intenta de nuevo en unos minutos.');
  }

  if (recovery) return <div className="ro-login-screen"><form className="ro-login-card" onSubmit={recover}>
    <div className="ro-brand-mark ro-brand-mark-lg">OT</div>
    <h1>{({email:'¿Olvidaste tu contraseña?',code:'¡Revisa tu correo!',password:'Una nueva contraseña',logout:'Contraseña actualizada',success:'¡De vuelta al camino!'})[step]}</h1>
    <p className="ro-login-sub">{({email:'Hasta los mejores exploradores olvidan alguna contraseña.',code:'Si existe una cuenta con ese correo, recibirás un código de recuperación.',password:'Elige una contraseña segura para continuar.',logout:'Cierra la sesión de recuperación para continuar.',success:'¡Todo listo! Ya puedes ingresar con tu nueva contraseña.'})[step]}</p>
    {error && <div className="ro-alert" role="alert"><AlertCircle size={15}/>{error}</div>}
    {step === 'email' && <div className="ro-field"><label htmlFor="recovery-email">Correo electrónico</label><input id="recovery-email" className="ro-input" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div>}
    {step === 'code' && <div className="ro-field"><label htmlFor="recovery-code">Código de ocho dígitos</label><input id="recovery-code" className="ro-input" style={{letterSpacing:'0.22em',textAlign:'center',fontSize:24}} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{8}" maxLength={8} required value={token} onChange={e=>setToken(e.target.value.replace(/[^0-9]/g,'').slice(0,8))}/><button type="button" className="ro-btn ro-btn-ghost" disabled={loading || remaining>0} onClick={e=>recover(e,true)}>{remaining ? 'Reenviar en '+remaining+' s' : 'Reenviar código'}</button></div>}
    {step === 'password' && <><div className="ro-field"><label htmlFor="new-password">Nueva contraseña</label><input id="new-password" className="ro-input" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></div><div className="ro-field"><label htmlFor="confirm-password">Confirma tu contraseña</label><input id="confirm-password" className="ro-input" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={e=>setConfirm(e.target.value)}/></div></>}
    {step !== 'success' && <button type="submit" className="ro-btn ro-btn-primary ro-btn-block" disabled={loading}>{loading ? 'Un momento…' : ({email:'Enviar código',code:'Verificar código',password:'Guardar contraseña',logout:'Cerrar sesión'})[step]}</button>}
    {['email','code','success'].includes(step) && <button type="button" className="ro-btn ro-btn-ghost" disabled={loading} onClick={leave}>Volver al inicio de sesión</button>}
    <a href="mailto:soporte@ometepetravel.com">¿Necesitas una mano?</a>
  </form></div>;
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
        <button type="button" className="ro-login-recovery-link" style={{display:"block",margin:"20px auto 0",padding:"8px 4px",border:0,background:"transparent",color:"#0B480D",font:"inherit",fontSize:14,fontWeight:600,cursor:"pointer",textDecoration:"underline",textUnderlineOffset:4}} disabled={loading} onClick={()=>{setError(null);setPassword("");onRecovery(true);}}>¿Olvidaste tu contraseña?</button>
      </form>
    </div>
  );
}
