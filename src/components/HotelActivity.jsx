import React, { useEffect, useState } from 'react';
import { Loader2, Save, X } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { normalizeProposal, serializeProposal, proposalHasAmount } from '../utils/requestProposal';

const RESPONSE_STATUSES = [['reviewing', 'En revisión'], ['available', 'Disponible'], ['not_available', 'No disponible'], ['proposal_sent', 'Enviar propuesta']];

function HostResponse({ request, onClose, onSaved }) {
  const [status, setStatus] = useState(request.status === 'received' ? 'reviewing' : request.status);
  const [proposal, setProposal] = useState(() => normalizeProposal(request.proposal));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const update = (key, value) => setProposal((current) => ({ ...current, [key]: value }));
  async function save() {
    if (status === 'proposal_sent' && !proposalHasAmount(proposal)) { setError('Agrega un precio total antes de enviar una propuesta.'); return; }
    setBusy(true); setError('');
    const { error: saveError } = await supabase.from('requests').update({ status, proposal: serializeProposal(proposal) }).eq('id', request.id);
    setBusy(false);
    if (saveError) setError(saveError.message); else onSaved();
  }
  return <div className="ro-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><div className="ro-modal ro-req-detail">
    <div className="ro-modal-header"><div><h3>Responder {request.code}</h3><small className="ro-req-detail-date">{request.customer_name} · {request.service_name || 'Alojamiento'}</small></div><button className="ro-icon-btn" onClick={onClose}><X size={18} /></button></div>
    <div className="ro-modal-body"><section className="ro-req-section"><h4>Disponibilidad</h4><select className="ro-input" value={status} onChange={(e) => setStatus(e.target.value)}>{RESPONSE_STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><p className="ro-help-text">La confirmación final y cualquier cobro siguen bajo coordinación de Ometepe Travel.</p></section>
    {status !== 'not_available' && <section className="ro-req-section ro-proposal-editor"><h4>Condiciones para el huésped</h4><div className="ro-form-grid"><div className="ro-field"><label>Precio total</label><input className="ro-input" type="number" min="0" step="0.01" value={proposal.total_amount} onChange={(e) => update('total_amount', e.target.value)} placeholder="Ej. 120" /></div><div className="ro-field"><label>Moneda</label><select className="ro-input" value={proposal.currency} onChange={(e) => update('currency', e.target.value)}><option value="USD">USD</option><option value="NIO">NIO</option></select></div></div><label className="ro-check-row"><input type="checkbox" checked={Boolean(proposal.deposit_required)} onChange={(e) => update('deposit_required', e.target.checked)} /> Solicitar depósito o anticipo</label>{proposal.deposit_required && <div className="ro-form-grid"><div className="ro-field"><label>Tipo</label><select className="ro-input" value={proposal.deposit_type} onChange={(e) => update('deposit_type', e.target.value)}>{[['fixed', 'Monto fijo'], ['percentage', 'Porcentaje'], ['first_night', 'Primera noche'], ['full', 'Pago total'], ['custom', 'Según indicaciones']].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div className="ro-field"><label>Monto o porcentaje</label><input className="ro-input" type="number" min="0" step="0.01" value={proposal.deposit_amount} onChange={(e) => update('deposit_amount', e.target.value)} /></div></div>}<div className="ro-field"><label>Métodos de pago <small>(separa con comas)</small></label><input className="ro-input" value={(proposal.payment_methods || []).join(', ')} onChange={(e) => update('payment_methods', e.target.value.split(',').map((item) => item.trim()).filter(Boolean))} placeholder="Efectivo, transferencia…" /></div><div className="ro-field"><label>Instrucciones de pago</label><textarea className="ro-input" rows={2} value={proposal.payment_instructions} onChange={(e) => update('payment_instructions', e.target.value)} /></div><div className="ro-form-grid"><div className="ro-field"><label>Check-in</label><input className="ro-input" value={proposal.check_in_time} onChange={(e) => update('check_in_time', e.target.value)} placeholder="14:00" /></div><div className="ro-field"><label>Check-out</label><input className="ro-input" value={proposal.check_out_time} onChange={(e) => update('check_out_time', e.target.value)} placeholder="11:00" /></div></div><div className="ro-field"><label>Cancelación</label><textarea className="ro-input" rows={2} value={proposal.cancellation_policy} onChange={(e) => update('cancellation_policy', e.target.value)} /></div><div className="ro-field"><label>Devolución</label><textarea className="ro-input" rows={2} value={proposal.refund_policy} onChange={(e) => update('refund_policy', e.target.value)} /></div><div className="ro-field"><label>Mensaje</label><textarea className="ro-input" rows={3} value={proposal.message} onChange={(e) => update('message', e.target.value)} placeholder="Mensaje para el huésped" /></div></section>}{error && <div className="ro-alert" role="alert">{error}</div>}</div><div className="ro-modal-footer"><button className="ro-btn ro-btn-ghost" onClick={onClose}>Cancelar</button><button className="ro-btn ro-btn-primary" disabled={busy} onClick={save}>{busy ? <Loader2 size={16} className="ro-spin" /> : <Save size={16} />}{busy ? 'Guardando…' : 'Guardar respuesta'}</button></div>
  </div></div>;
}

export default function HotelActivity({ hotel }) {
  const [state, setState] = useState({ loading: true, error: null, requests: [], reservations: [] });
  const [responding, setResponding] = useState(null);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ loading: true, error: null, requests: [], reservations: [] });
      try {
        async function rows(table, fields) {
          const base = () => supabase.from(table).select(fields).eq('target_type', 'accommodation').order('created_at', { ascending: false }).limit(100);
          const results = await Promise.all([base().eq('target_id', hotel.id), base().is('target_id', null).eq('target_slug', hotel.slug)]);
          for (const r of results) if (r.error) throw r.error;
          return results.flatMap((r) => r.data || []).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 100);
        }
        const [requests, reservations] = await Promise.all([
          rows('requests', 'id,code,customer_name,customer_email,service_name,arrival_date,departure_date,status,proposal,created_at'),
          rows('reservations', 'id,reservation_code,customer_name,starts_on,ends_on,status,created_at'),
        ]);
        if (!cancelled) setState({ loading: false, error: null, requests, reservations });
      } catch (e) { if (!cancelled) setState({ loading: false, error: e.message, requests: [], reservations: [] }); }
    }
    load(); return () => { cancelled = true; };
  }, [hotel.id, hotel.slug, refresh]);
  function saved() { setResponding(null); setRefresh((value) => value + 1); }
  return <div className="ro-panel"><h3>Actividad del alojamiento</h3><p>Responde disponibilidad y condiciones de tus solicitudes. La confirmación final la gestiona Ometepe Travel.</p>{state.loading ? <div className="ro-empty">Cargando actividad…</div> : state.error ? <div className="ro-alert" role="alert">{state.error}</div> : ['requests', 'reservations'].map((key) => <section key={key}><h4>{key === 'requests' ? 'Solicitudes' : 'Reservas'}</h4>{!state[key].length ? <p>Sin registros para este alojamiento.</p> : <div className="ro-table-wrap"><table className="ro-table"><thead><tr><th>Código</th><th>Huésped</th><th>Llegada</th><th>Salida</th><th>Estado</th>{key === 'requests' && <th>Acción</th>}</tr></thead><tbody>{state[key].map((r) => <tr key={r.id}><td>{r.code || r.reservation_code}</td><td>{r.customer_name}</td><td>{r.arrival_date || r.starts_on || '—'}</td><td>{r.departure_date || r.ends_on || '—'}</td><td>{r.status}</td>{key === 'requests' && <td><button className="ro-btn ro-btn-ghost" onClick={() => setResponding(r)}>Responder</button></td>}</tr>)}</tbody></table></div>}</section>)}{responding && <HostResponse request={responding} onClose={() => setResponding(null)} onSaved={saved} />}</div>;
}
