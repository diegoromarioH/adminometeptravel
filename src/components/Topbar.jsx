import React from 'react';
import { LogOut, Menu, UserCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function Topbar({ title, subtitle, userEmail, onOpenSidebar }) {
  return (
    <header className="ro-topbar">
      {onOpenSidebar && <button className="ro-icon-btn" onClick={onOpenSidebar} aria-label="Alternar menú lateral" title="Alternar menú lateral">
        <Menu size={20} />
      </button>}
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="ro-topbar-user">
        <span>{userEmail}</span>
        <details><summary className="ro-btn ro-btn-ghost" aria-label="Menú de cuenta"><UserCircle size={18}/> Cuenta</summary><div className="ro-account-menu"><Link className="ro-btn ro-btn-ghost" to="/cuenta" onClick={e=>e.currentTarget.closest("details").open=false}>Mi cuenta</Link>
        <button className="ro-btn ro-btn-ghost" onClick={() => supabase.auth.signOut()}>
          <LogOut size={15} /> Salir
        </button></div></details>
      </div>
    </header>
  );
}

