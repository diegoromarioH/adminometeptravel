import React, {useState} from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutGrid, KeyRound, Building2, DollarSign, ChevronDown } from 'lucide-react';
import { TABLES, GROUPS } from '../config/tables';

// Páginas que no están ligadas a una sola tabla de Supabase (por ejemplo,
// HostAccountsPage llama a una Edge Function), así que no aparecen solas en
// TABLES. Se agregan aquí a mano para que sí salgan en el menú, agrupadas
// igual que el resto.
const NAV_GROUPS = [
 {label:'Operaciones',keys:['requests','reservations','contact_messages']},
 {label:'Alianzas y catálogo',keys:['accommodations','host-accounts','experiences','tour_guides']},
 {label:'Comunidad',keys:['profiles','newsletters']},
 {label:'Destino y movilidad',keys:['destinations','travel_guides','events','boat_operators','land_transport_routes','motorcycles']},
 {label:'Sitio y marketing',keys:['homepage_banners','pages','blog_posts','media_assets','campaigns','ads','benefits','seo_entries']},
 {label:'Finanzas',keys:['finance-dashboard','commission-collections','finance_transactions']},
 {label:'Estadísticas',keys:['analytics_events','conversion_funnel_events']},
 {label:'Configuración',keys:['site_settings','automation_rules','automation_logs','audit_logs']},
];
const EXTRA_PAGES = [
 {key:'finance-dashboard',label:'Dashboard de finanzas',icon:DollarSign,path:'/finanzas'},
 {key:'commission-collections',label:'Comisiones y cobros',icon:DollarSign,path:'/finanzas/collections'},
 {key:'host-accounts',label:'Anfitriones e invitaciones',icon:KeyRound,path:'/alojamiento/host-accounts'},
];

export default function Sidebar({ open, onClose }) {
  const location=useLocation();
  const [expanded,setExpanded]=useState({});
  return (
    <>
      <aside className={`ro-sidebar ${open ? 'ro-sidebar-open' : ''}`}>
        <div className="ro-sidebar-brand">
          <span className="ro-brand-mark">OT</span>
          <div>
            <div className="ro-brand-title">Centro de operaciones</div>
            <div className="ro-brand-sub">Ometepe Travel</div>
          </div>
        </div>
        <nav className="ro-nav">
          <div className="ro-nav-group">
            <NavLink
              to="/"
              end
              onClick={onClose}
              className={({ isActive }) => `ro-nav-item ${isActive ? 'ro-nav-item-active' : ''}`}
            >
              <LayoutGrid size={16} />
              <span>Resumen general</span>
            </NavLink>
          </div>
          {NAV_GROUPS.map((group) => { const items=group.keys.map(key=>[...TABLES,...EXTRA_PAGES].find(t=>t.key===key)).filter(Boolean); const active=items.some(t=>location.pathname===t.path); const shown=expanded[group.label]??(active || group.label==='Operaciones'); return (
            <div className="ro-nav-group" key={group.label}>
              <button type="button" className="ro-nav-toggle" aria-expanded={shown} onClick={()=>setExpanded(old=>({...old,[group.label]:!shown}))}>{group.label}<ChevronDown size={15} className={shown?"ro-chevron-open":""}/></button>
              {shown && items.map((t) => {
                const Icon = t.icon;
                return (
                  <NavLink
                    key={t.key}
                    to={t.path}
                    onClick={onClose}
                    className={({ isActive }) => `ro-nav-item ${isActive ? 'ro-nav-item-active' : ''}`}
                  >
                    <Icon size={16} />
                    <span>{t.key==='profiles'?'Usuarios y roles':t.label}</span>
                  </NavLink>
                );
              })}
            </div>
          )})}
        </nav>
        <NavLink to="/cuenta" onClick={onClose} className="ro-nav-item" style={{margin:'auto 12px 16px',padding:12}}><KeyRound size={16}/><span>Mi cuenta</span></NavLink>
      </aside>
      {open && <div className="ro-sidebar-backdrop" onClick={onClose} />}
    </>
  );
}
