import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Loader2, Plus, Search, Trash2, X } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import accommodationsTable from '../config/tables/accommodations';
import AccommodationForm from '../components/AccommodationForm';
import AccommodationRoomsPanel from '../components/AccommodationRoomsPanel';
import HotelActivity from '../components/HotelActivity';
import ListingSubmissions from '../components/ListingSubmissions';
import HostAccountsPage from './HostAccountsPage';
import CommissionCollectionsPage from './CommissionCollectionsPage';
import DataTable from '../components/DataTable';
import benefits from '../config/tables/benefits';
import EditForm from '../components/EditForm';
import hostsTable from '../config/tables/hosts';
import Toast from '../components/Toast';
import { useSearchParams } from 'react-router-dom';

function AccommodationDetail({ accommodation, saving, onBack, onSave, onDelete }) {
  const [section, setSection] = useState("info");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const benefitTable = useMemo(()=>({...benefits,scope:{target_type:"accommodation",target_id:accommodation.id},columns:benefits.columns.filter(c=>!["target_type","target_id","target_slug"].includes(c.key))}),[accommodation.id]);
  const isNew = !accommodation.id;

  return (
    <div className="ro-detail">
      <div className="ro-detail-header">
        <button className="ro-btn ro-btn-ghost" onClick={onBack}>
          <ArrowLeft size={15} /> Volver a alojamientos
        </button>
        {!isNew && (
          <button className="ro-btn ro-btn-ghost ro-icon-btn-danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={15} /> Archivar alojamiento
          </button>
        )}
      </div>

      {!isNew && <nav className="ro-panel-toolbar" aria-label="Ficha del alojamiento">{[["info","Información y políticas"],["rooms","Habitaciones"],["benefits","Beneficios"],["host","Anfitrión"],["activity","Solicitudes y reservas"],["finance","Cobros"]].map(([key,label])=><button key={key} className={"ro-btn "+(section===key?"ro-btn-primary":"ro-btn-ghost")} onClick={()=>setSection(key)}>{label}</button>)}</nav>}
      {(isNew || section === "info") && <AccommodationForm
        key={accommodation.id || 'new-accommodation'}
        table={accommodationsTable}
        record={isNew ? null : accommodation}
        saving={saving}
        onSave={onSave}
      />}

      {!isNew && (
        <>{section === "benefits" && <DataTable key={accommodation.id} table={benefitTable} />}{section === "rooms" && <AccommodationRoomsPanel accommodationId={accommodation.id} accommodationName={accommodation.name} />}{section === "activity" && <HotelActivity hotel={accommodation} />}{section === "host" && <HostAccountsPage accommodationId={accommodation.id} />}{section === "finance" && <CommissionCollectionsPage accommodationId={accommodation.id} />}</>
      )}

      {confirmDelete && (
        <div className="ro-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setConfirmDelete(false); }}>
          <div className="ro-modal ro-modal-sm">
            <div className="ro-modal-header">
              <h3>Archivar alojamiento</h3>
              <button className="ro-icon-btn" onClick={() => setConfirmDelete(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="ro-modal-body">
              <p>
                ¿Archivar <strong>{accommodation.name}</strong>? Se retirará del listado de alojamientos y del catálogo público. Conservará sus habitaciones, reservas e historial.
              </p>
            </div>
            <div className="ro-modal-footer">
              <button className="ro-btn ro-btn-ghost" onClick={() => setConfirmDelete(false)}>
                Cancelar
              </button>
              <button className="ro-btn ro-btn-danger" onClick={onDelete}>
                <Trash2 size={15} /> Archivar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AccommodationsPage() {
  const [params, setParams] = useSearchParams();
  const hotelId = params.get('hotel');
  const hubSection = params.get('section') || 'list';
  const [loadError, setLoadError] = useState(null);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [active, setActive] = useState(null); // null = lista, {} = nuevo, fila = ficha
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [hosts,setHosts]=useState([]),[hostId,setHostId]=useState(''),[choosing,setChoosing]=useState(false),[newHost,setNewHost]=useState(false);
  async function chooseHost(){const {data,error}=await supabase.from('hosts').select('id,display_name,email').eq('active',true).order('display_name');if(error){setToast({type:'error',msg:error.message});return}setHosts(data||[]);setHostId('');setChoosing(true)}
  async function saveHost(payload){setSaving(true);const {data,error}=await supabase.from('hosts').insert({...payload,active:true}).select('id,display_name,email').single();setSaving(false);if(error){setToast({type:'error',msg:error.message});return}setHosts(old=>[...old,data]);setHostId(data.id);setNewHost(false)}

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    const { data, error } = await supabase.from('accommodations').select('*').is('archived_at', null).order('name', { ascending: true });
    if (error) setLoadError(error.message);
    setList(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => { if (hotelId) { const row = list.find(h => h.id === hotelId); if (row) setActive(row); } }, [hotelId, list]);

  const filtered = useMemo(() => {
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter((r) => (r.name || '').toLowerCase().includes(q) || (r.zone || '').toLowerCase().includes(q));
  }, [list, search]);

  async function handleSaveAccommodation(payload) {
    setSaving(true);
    const isNew = !active?.id;
    const query = isNew
      ? supabase.from('accommodations').insert({...payload,active:false}).select().single()
      : supabase.from('accommodations').update(payload).eq('id', active.id).select().single();
    const { data, error } = await query;
    if (!error && isNew) { const link=await supabase.from('accommodation_hosts').insert({accommodation_id:data.id,host_id:hostId,is_primary:true}); if(link.error){setSaving(false);setActive(data);setParams({hotel:data.id});setToast({type:'error',msg:'Ficha guardada como borrador, pero falta vincular anfitrión: '+link.error.message});reload();return} }
    setSaving(false);
    if (error) {
      setToast({ type: 'error', msg: error.message });
      return;
    }
    setToast({
      type: 'success',
      msg: isNew ? 'Ficha creada con anfitrión. Agrega habitaciones y publica cuando esté completa.' : 'Cambios guardados.',
    });
    setActive(data);
    setParams({hotel:data.id});
    reload();
  }

  async function handleDeleteAccommodation() {
    const { error } = await supabase.from('accommodations').update({active:false, archived_at:new Date().toISOString()}).eq('id', active.id).select('id').single();
    if (error) {
      setToast({ type: 'error', msg: error.message });
      return;
    }
    setToast({ type: 'success', msg: 'Alojamiento archivado. Se retiró del listado y se conservó su historial.' });
    setParams({}, { replace: true });
    setActive(null);
    reload();
  }

  if (active) {
    return (
      <>
        <AccommodationDetail
          accommodation={active}
          saving={saving}
          onBack={() => {
            setParams({});
            setActive(null);
            reload();
          }}
          onSave={handleSaveAccommodation}
          onDelete={handleDeleteAccommodation}
        />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="ro-panel">
      <div className="ro-panel-toolbar"><h2>Alojamientos</h2><button className="ro-btn ro-btn-ghost" onClick={()=>setParams({})}>Listado</button><button className="ro-btn ro-btn-ghost" onClick={()=>setParams({section:'review'})}>Pendientes de revisión</button></div>
      {hubSection === 'hosts' && <HostAccountsPage />}
      {hubSection === 'review' && <ListingSubmissions admin onApproved={reload} />}
      {hubSection === 'list' && <>
      <div className="ro-panel-toolbar">
        <div className="ro-search-box">
          <Search size={16} />
          <input placeholder="Buscar alojamientos…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button className="ro-btn ro-btn-primary" onClick={chooseHost}>
          <Plus size={16} /> Nuevo alojamiento
        </button>
      </div>

      {loadError ? <div className="ro-alert" role="alert">{loadError}<button className="ro-btn ro-btn-ghost" onClick={reload}>Reintentar</button></div> : loading ? (
        <div className="ro-empty">
          <Loader2 size={18} className="ro-spin" /> Cargando…
        </div>
      ) : filtered.length === 0 ? (
        <div className="ro-empty">Sin alojamientos todavía. Crea el primero con "Nuevo alojamiento".</div>
      ) : (
        <div className="ro-table-wrap">
          <table className="ro-table">
            <thead>
              <tr>
                <th className="ro-thumb-col"></th>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Zona</th>
                <th>Precio desde</th>
                <th>Publicación</th>
                <th>Destacado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="ro-row-clickable" onClick={() => {setParams({hotel:row.id});setActive(row);}}>
                  <td className="ro-thumb-col">
                    {row.main_image_url ? (
                      <img className="ro-thumb" src={row.main_image_url} alt="" />
                    ) : (
                      <div className="ro-thumb ro-thumb-empty" />
                    )}
                  </td>
                  <td>{row.name}</td>
                  <td>{row.accommodation_type || '—'}</td>
                  <td>{row.zone || '—'}</td>
                  <td>{row.price_from ? `$${row.price_from}` : '—'}</td>
                  <td>
                    <span className={`ro-badge ${row.active ? 'ro-badge-on' : 'ro-badge-off'}`}>
                      {row.active ? 'Publicado' : 'Oculto'}
                    </span>
                  </td>
                  <td>
                    <span className={`ro-badge ${row.featured ? 'ro-badge-on' : 'ro-badge-off'}`}>
                      {row.featured ? 'Sí' : 'No'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      </>}
      {choosing&&<div className="ro-modal-overlay"><div className="ro-modal ro-modal-sm"><div className="ro-modal-header"><h3>1. Seleccionar anfitrión</h3></div><div className="ro-modal-body"><label>Anfitrión existente<select className="ro-input" value={hostId} onChange={e=>setHostId(e.target.value)}><option value="">Seleccionar</option>{hosts.map(h=><option key={h.id} value={h.id}>{h.display_name} {h.email||''}</option>)}</select></label><button className="ro-btn ro-btn-ghost" onClick={()=>setNewHost(true)}>Crear anfitrión</button></div><div className="ro-modal-footer"><button className="ro-btn ro-btn-ghost" onClick={()=>setChoosing(false)}>Cancelar</button><button className="ro-btn ro-btn-primary" disabled={!hostId} onClick={()=>{setChoosing(false);setActive({})}}>Continuar a alojamiento</button></div></div></div>}{newHost&&<EditForm table={{...hostsTable,columns:hostsTable.columns.filter(c=>!['bank_accounts','active'].includes(c.key))}} record={null} fkOptions={{}} saving={saving} onSave={saveHost} onCancel={()=>setNewHost(false)}/>}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
