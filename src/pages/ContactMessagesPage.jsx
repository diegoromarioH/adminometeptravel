import React, { useEffect, useState } from 'react';
import { KeyRound, Loader2, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const statuses = { received: 'Recibida', reviewing: 'En revisión', contacted: 'Contactada', approved: 'Aprobada', invited: 'Invitación enviada', in_progress: 'En configuración', submitted: 'Enviada a revisión', changes_requested: 'Cambios solicitados', published: 'Publicada', rejected: 'Rechazada' };
const tabs = [['alianza', 'Alianzas comerciales'], ['accommodation', 'Registros de alojamientos'], ['contact', 'Consultas y soporte']];
const isAccommodation = row => row.type === 'alianza' && row.business_type === 'Alojamiento';

export default function ContactMessagesPage() {
  const [tab, setTab] = useState('accommodation');
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [inviteResult, setInviteResult] = useState(null);

  async function load() { setBusy(true); setError(''); const { data, error: loadError } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false }); if (loadError) setError(loadError.message); else setRows(data || []); setBusy(false); }
  useEffect(() => { load(); }, []);

  async function save(event) { event.preventDefault(); setBusy(true); setError(''); const { data, error: saveError } = await supabase.from('contact_messages').update({ alliance_status: selected.alliance_status, internal_notes: selected.internal_notes }).eq('id', selected.id).eq('type', 'alianza').select('id'); if (saveError || !data?.length) { setError(saveError?.message || 'No se guardó la solicitud.'); setBusy(false); return; } setSelected(null); await load(); }

  async function inviteHost() {
    if (!selected) return; setBusy(true); setError(''); setInviteResult(null);
    try {
      const { data, error: functionError } = await supabase.functions.invoke('create-host-account', { body: { display_name: selected.name, email: selected.email, phone: selected.phone || '', whatsapp: selected.phone || '', accommodation_id: '' } });
      if (functionError) throw functionError; if (data?.error) throw new Error(data.error);
      const note = [`Cuenta de anfitrión creada el ${new Date().toLocaleString('es-NI')}.`, data.host_id ? `host_id: ${data.host_id}` : ''].filter(Boolean).join(' ');
      const { error: updateError } = await supabase.from('contact_messages').update({ alliance_status: 'invited', internal_notes: [selected.internal_notes, note].filter(Boolean).join('\n') }).eq('id', selected.id).eq('type', 'alianza');
      if (updateError) throw updateError;
      setInviteResult({ email: selected.email, tempPassword: data.temp_password, existingAccount: data.existing_account }); setSelected(prev => ({ ...prev, alliance_status: 'invited', internal_notes: [prev.internal_notes, note].filter(Boolean).join('\n') })); await load();
    } catch (err) { setError(err.message || 'No se pudo crear el acceso.'); } finally { setBusy(false); }
  }

  const items = rows.filter(row => { if (tab === 'accommodation') return isAccommodation(row) && (filter === 'all' || row.alliance_status === filter); if (tab === 'alianza') return row.type === 'alianza' && !isAccommodation(row) && (filter === 'all' || row.alliance_status === filter); return row.type !== 'alianza'; });

  return <div className="ot-boats">
    <nav className="ot-boat-tabs">{tabs.map(([key, label]) => <button key={key} className={'ro-btn ' + (tab === key ? 'ro-btn-primary' : 'ro-btn-ghost')} onClick={() => { setTab(key); setSelected(null); setInviteResult(null); }}>{label}</button>)}</nav>
    <section className="ro-panel"><div className="ro-panel-toolbar"><h2>{tab === 'accommodation' ? 'Registros de alojamientos' : tab === 'alianza' ? 'Solicitudes de alianzas' : 'Consultas y soporte'}</h2>{tab !== 'contact' && <select className="ro-input" aria-label="Filtrar estado" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">Todos los estados</option>{Object.entries(statuses).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select>}<button className="ro-btn ro-btn-ghost" disabled={busy} onClick={load}>Actualizar</button></div>{error && <p className="ro-alert" role="alert">{error}</p>}<div className="ro-table-wrap"><table className="ro-table"><thead><tr><th>Nombre</th><th>Correo</th><th>{tab === 'accommodation' ? 'Tipo' : 'Negocio'}</th><th>Estado</th><th>Acción</th></tr></thead><tbody>{items.map(row => <tr key={row.id}><td>{row.name}</td><td>{row.email}</td><td>{row.business_type || '—'}</td><td>{tab === 'contact' ? '—' : statuses[row.alliance_status] || row.alliance_status}</td><td><button className="ro-btn ro-btn-ghost" onClick={() => { setSelected({ ...row }); setInviteResult(null); setError(''); }}>Ver detalle</button></td></tr>)}</tbody></table></div>{!items.length && <p style={{ padding: 20 }}>{busy ? 'Cargando…' : 'No hay solicitudes en esta sección.'}</p>}</section>
    {selected && <div className="ro-modal-overlay"><form className="ro-modal" onSubmit={save}><div className="ro-modal-header"><h3>{selected.name}</h3></div><div className="ro-modal-body"><p><b>Correo:</b> {selected.email}</p><p><b>WhatsApp:</b> {selected.phone || '—'}</p><p><b>Tipo:</b> {selected.business_type || '—'}</p>{selected.latitude && selected.longitude && <p><a href={`https://www.openstreetmap.org/?mlat=${selected.latitude}&mlon=${selected.longitude}#map=16/${selected.latitude}/${selected.longitude}`} target="_blank" rel="noreferrer"><MapPin size={15}/> Ver ubicación en el mapa</a></p>}<p style={{ whiteSpace: 'pre-wrap' }}>{selected.message}</p>{selected.type === 'alianza' && <><div className="ro-field"><label>Estado</label><select className="ro-input" value={selected.alliance_status} onChange={e => setSelected({ ...selected, alliance_status: e.target.value })}>{Object.entries(statuses).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></div><div className="ro-field"><label>Notas internas</label><textarea className="ro-input" value={selected.internal_notes || ''} onChange={e => setSelected({ ...selected, internal_notes: e.target.value })}/></div></>}{inviteResult && <div className="ro-host-result ok">{inviteResult.existingAccount ? <p>La cuenta ya existía para <b>{inviteResult.email}</b>. Puede usar su contraseña actual.</p> : <><p>Cuenta creada para <b>{inviteResult.email}</b>. Comparte esta contraseña temporal:</p><code>{inviteResult.tempPassword}</code></>}</div>}{error && <p role="alert">{error}</p>}</div><div className="ro-modal-footer"><button type="button" className="ro-btn ro-btn-ghost" disabled={busy} onClick={() => setSelected(null)}>Cerrar</button>{isAccommodation(selected) && selected.alliance_status !== 'invited' && <button type="button" className="ro-btn ro-btn-primary" disabled={busy} onClick={inviteHost}>{busy ? <Loader2 size={15} className="ro-spin"/> : <KeyRound size={15}/>} Crear acceso de anfitrión</button>}{selected.type === 'alianza' && <button type="submit" className="ro-btn ro-btn-primary" disabled={busy}>Guardar cambios</button>}</div></form></div>}
  </div>;
}
