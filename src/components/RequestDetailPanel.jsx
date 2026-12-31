import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, MessageCircle, Mail, Loader2, Save, Trash2, Send } from 'lucide-react';
import { STAGES, STATUS_LABELS, REQUEST_TYPE_LABELS, whatsappLink } from '../config/requestStages';
import { normalizeProposal, serializeProposal, proposalHasAmount } from '../utils/requestProposal';

const RESERVABLE_TYPES = new Set(['accommodation', 'motorcycle', 'experience']);

export default function RequestDetailPanel({ request, saving, onClose, onSave, onDelete }) {
  const [status, setStatus] = useState(request.status);
  const [notes, setNotes] = useState(request.notes || '');
  const [proposal, setProposal] = useState(() => normalizeProposal(request.proposal));
  const requestType = request.target_type || request.request_type;
  const canRegisterOperation = RESERVABLE_TYPES.has(requestType);

  const waMsg = `Hola ${request.customer_name}, te escribimos de Ometepe Travel sobre tu solicitud ${request.code} (${request.service_name || REQUEST_TYPE_LABELS[request.request_type] || 'servicio'}).`;
  const wa = whatsappLink(request.customer_whatsapp, waMsg);
  const dirty = status !== request.status || notes !== (request.notes || '') || JSON.stringify(serializeProposal(proposal)) !== JSON.stringify(serializeProposal(request.proposal));
  const canSendProposal = !['confirmed', 'completed', 'cancelled'].includes(request.status);
  const updateProposal = (key, value) => setProposal((current) => ({ ...current, [key]: value }));
  const savePayload = (nextStatus = status) => ({ status: nextStatus, notes, proposal: serializeProposal(proposal) });
  const sendProposal = () => {
    if (!proposalHasAmount(proposal)) {
      window.alert('Agrega un precio total antes de enviar la propuesta.');
      return;
    }
    onSave(request.id, savePayload('proposal_sent'));
  };

  return (
    <div className="ro-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ro-modal ro-req-detail">
        <div className="ro-modal-header">
          <div>
            <h3>{request.code}</h3>
            <small className="ro-req-detail-date">Recibida el {new Date(request.created_at).toLocaleString('es-NI')}</small>
          </div>
          <button className="ro-icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="ro-modal-body">
          <section className="ro-req-section">
            <h4>Cliente</h4>
            <div className="ro-req-row"><span>Nombre</span><b>{request.customer_name}</b></div>
            <div className="ro-req-row">
              <span>Correo</span>
              <a href={`mailto:${request.customer_email}`}><Mail size={13} /> {request.customer_email}</a>
            </div>
            <div className="ro-req-row">
              <span>WhatsApp</span>
              <b>{request.customer_whatsapp}</b>
            </div>
            {request.customer_country && <div className="ro-req-row"><span>País</span><b>{request.customer_country}</b></div>}
            {wa && (
              <a className="ro-btn ro-btn-whatsapp" href={wa} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={16} /> Contactar por WhatsApp
              </a>
            )}
          </section>

          <section className="ro-req-section">
            <h4>Servicio solicitado</h4>
            {canRegisterOperation && <Link className="ro-btn ro-btn-primary" to={`/ventas/reservations?request=${request.id}`}>Registrar reserva/servicio</Link>}
            <div className="ro-req-row"><span>Tipo</span><b>{REQUEST_TYPE_LABELS[request.request_type] || request.request_type}</b></div>
            <div className="ro-req-row"><span>Servicio</span><b>{request.service_name || '—'}</b></div>
            {request.target_slug && <div className="ro-req-row"><span>Slug</span><b>{request.target_slug}</b></div>}
          </section>

          <section className="ro-req-section">
            <h4>Fechas y viajeros</h4>
            <div className="ro-req-row"><span>Llegada</span><b>{request.arrival_date || '—'}</b></div>
            <div className="ro-req-row"><span>Salida</span><b>{request.departure_date || '—'}</b></div>
            <div className="ro-req-row"><span>Viajeros</span><b>{request.adults || 0} adulto(s){request.children ? `, ${request.children} niño(s)` : ''}</b></div>
          </section>

          {request.payment_proof_url && (
            <section className="ro-req-section">
              <h4>Comprobante de pago</h4>
              <a href={request.payment_proof_url} target="_blank" rel="noopener noreferrer">
                <img className="ro-req-proof" src={request.payment_proof_url} alt="Comprobante de pago" />
              </a>
            </section>
          )}

          <section className="ro-req-section">
            <h4>Notas</h4>
            <textarea rows={4} className="ro-input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notas internas sobre esta solicitud" />
          </section>

          <section className="ro-req-section ro-proposal-editor">
            <div className="ro-proposal-heading">
              <div>
                <h4>Propuesta para el huésped</h4>
                <p>El huésped verá estos datos en “Mis viajes”. El pago se coordina directamente con el alojamiento según sus políticas.</p>
              </div>
            </div>
            <div className="ro-form-grid">
              <div className="ro-field">
                <label>Precio total</label>
                <input className="ro-input" type="number" min="0" step="0.01" value={proposal.total_amount} onChange={(e) => updateProposal('total_amount', e.target.value)} placeholder="Ej. 120" />
              </div>
              <div className="ro-field">
                <label>Moneda</label>
                <select className="ro-input" value={proposal.currency} onChange={(e) => updateProposal('currency', e.target.value)}><option value="USD">USD</option><option value="NIO">NIO</option></select>
              </div>
            </div>
            <label className="ro-check-row"><input type="checkbox" checked={Boolean(proposal.deposit_required)} onChange={(e) => updateProposal('deposit_required', e.target.checked)} /> Solicitar depósito o anticipo</label>
            {proposal.deposit_required && <div className="ro-form-grid">
              <div className="ro-field"><label>Tipo de depósito</label><select className="ro-input" value={proposal.deposit_type} onChange={(e) => updateProposal('deposit_type', e.target.value)}>{[['fixed','Monto fijo'],['percentage','Porcentaje'],['first_night','Primera noche'],['full','Pago total'],['custom','Según indicaciones']].map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div>
              <div className="ro-field"><label>Monto o porcentaje</label><input className="ro-input" type="number" min="0" step="0.01" value={proposal.deposit_amount} onChange={(e) => updateProposal('deposit_amount', e.target.value)} placeholder={proposal.deposit_type === 'percentage' ? 'Ej. 30' : 'Ej. 40'} /></div>
            </div>}
            <div className="ro-field"><label>Métodos de pago aceptados <small>(separa con comas)</small></label><input className="ro-input" value={(proposal.payment_methods || []).join(', ')} onChange={(e) => updateProposal('payment_methods', e.target.value.split(',').map((item) => item.trim()).filter(Boolean))} placeholder="Efectivo, transferencia, PayPal del alojamiento" /></div>
            <div className="ro-form-grid">
              <div className="ro-field"><label>Plazo para pagar (horas)</label><input className="ro-input" type="number" min="1" value={proposal.payment_due_hours} onChange={(e) => updateProposal('payment_due_hours', e.target.value)} /></div>
              <div className="ro-field"><label>Propuesta válida hasta</label><input className="ro-input" type="datetime-local" value={proposal.expires_at ? String(proposal.expires_at).slice(0, 16) : ''} onChange={(e) => updateProposal('expires_at', e.target.value ? new Date(e.target.value).toISOString() : '')} /></div>
            </div>
            <div className="ro-field"><label>Instrucciones de pago</label><textarea className="ro-input" rows={2} value={proposal.payment_instructions} onChange={(e) => updateProposal('payment_instructions', e.target.value)} placeholder="Indica cómo y a quién debe pagar el huésped." /></div>
            <div className="ro-form-grid">
              <div className="ro-field"><label>Check-in</label><input className="ro-input" value={proposal.check_in_time} onChange={(e) => updateProposal('check_in_time', e.target.value)} placeholder="Ej. 14:00" /></div>
              <div className="ro-field"><label>Check-out</label><input className="ro-input" value={proposal.check_out_time} onChange={(e) => updateProposal('check_out_time', e.target.value)} placeholder="Ej. 11:00" /></div>
            </div>
            <div className="ro-field"><label>Política de cancelación</label><textarea className="ro-input" rows={2} value={proposal.cancellation_policy} onChange={(e) => updateProposal('cancellation_policy', e.target.value)} placeholder="Qué ocurre si el huésped cancela." /></div>
            <div className="ro-field"><label>Política de devolución</label><textarea className="ro-input" rows={2} value={proposal.refund_policy} onChange={(e) => updateProposal('refund_policy', e.target.value)} placeholder="Cómo se manejan los reembolsos." /></div>
            <div className="ro-field"><label>Mensaje para el huésped</label><textarea className="ro-input" rows={3} value={proposal.message} onChange={(e) => updateProposal('message', e.target.value)} placeholder="Un mensaje cercano sobre la disponibilidad o la estadía." /></div>
          </section>

          <section className="ro-req-section">
            <h4>Estado</h4>
            <select className="ro-input" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STAGES.map((stage) => (
                <optgroup key={stage.key} label={stage.label}>
                  {stage.statuses.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </section>
        </div>

        <div className="ro-modal-footer ro-req-footer">
          <button className="ro-btn ro-btn-danger-ghost" onClick={() => onDelete(request)}>
            <Trash2 size={15} /> Eliminar
          </button>
          <button className="ro-btn ro-btn-primary" disabled={!dirty || saving} onClick={() => onSave(request.id, savePayload())}>
            {saving ? <Loader2 size={16} className="ro-spin" /> : <Save size={16} />}
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
          <button className="ro-btn ro-btn-primary" disabled={saving || !canSendProposal || !proposalHasAmount(proposal)} onClick={sendProposal}>
            {saving ? <Loader2 size={16} className="ro-spin" /> : <Send size={16} />}
            Enviar propuesta
          </button>
        </div>
      </div>
    </div>
  );
}
