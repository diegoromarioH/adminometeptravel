import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, RotateCcw } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import DataTable from '../components/DataTable';
import seoEntries from '../config/tables/seoEntries';
import SeoWorkspace from './SeoWorkspace';
import CoreWebVitalsPage from './CoreWebVitalsPage';
import SeoCrawlPage from './SeoCrawlPage';

const LABELS = {
 pending: 'Pendiente', key_fetch: 'Verificando clave', submitting: 'Enviando',
 retry: 'Reintento programado', sent: 'Enviado', failed: 'Fallido'
};
const formatDate = (date) => date ? new Date(date).toLocaleString('es-NI') : '—';

function IndexNowHistory() {
 const [rows,setRows]=useState([]);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState('');
 const [message,setMessage]=useState('');
 const [retrying,setRetrying]=useState(false);
 const reload=useCallback(async()=>{
  setLoading(true);setError('');
  const {data,error}=await supabase.from('indexnow_jobs')
   .select('id,url,reason,status,attempts,next_attempt_at,last_http_status,last_error,created_at,sent_at')
   .order('created_at',{ascending:false}).limit(100);
  if(error)setError(error.message); else setRows(data||[]);
  setLoading(false);
 },[]);
 useEffect(()=>{reload();},[reload]);
 const counts=useMemo(()=>rows.reduce((r,row)=>({...r,[row.status]:(r[row.status]||0)+1}),{}),[rows]);
 async function retryFailed(){
  if(retrying)return;
  setRetrying(true);setError('');setMessage('');
  const {data,error}=await supabase.rpc('indexnow_retry_failed',{p_limit:30});
  if(error)setError(error.message);
  else setMessage(`${data||0} notificaciones enviadas a la cola de reintentos.`);
  setRetrying(false);await reload();
 }
 return <section className="ro-panel">
  <div className="ro-panel-toolbar">
   <div><h3>Notificaciones IndexNow</h3><p>Las publicaciones y cambios del catálogo generan avisos automáticos. Los envíos se procesan en segundo plano desde Supabase.</p></div>
   <div className="ro-toolbar-actions">
    <button type="button" className="ro-btn ro-btn-ghost" disabled={loading} onClick={reload}><RefreshCw size={15}/> Actualizar</button>
    <button type="button" className="ro-btn ro-btn-primary" disabled={retrying||!counts.failed} onClick={retryFailed}><RotateCcw size={15}/> Reintentar fallidos</button>
   </div>
  </div>
  <p role="status">{Object.entries(LABELS).map(([status,label])=>`${label}: ${counts[status]||0}`).join(' · ')} (últimos 100)</p>
  {error&&<p className="ro-alert" role="alert">{error}</p>}
  {message&&<p role="status">{message}</p>}
  <div className="ro-table-wrap"><table className="ro-table">
   <thead><tr><th>URL</th><th>Estado</th><th>Intentos</th><th>HTTP</th><th>Fecha</th><th>Detalle / siguiente intento</th></tr></thead>
   <tbody>{rows.map(row=><tr key={row.id}>
    <td style={{overflowWrap:'anywhere'}}><a href={row.url} target="_blank" rel="noopener noreferrer">{row.url}</a></td>
    <td><span className={`ro-badge ${row.status==='sent'?'ro-badge-on':'ro-badge-off'}`}>{LABELS[row.status]||row.status}</span></td>
    <td>{row.attempts}</td><td>{row.last_http_status??'—'}</td>
    <td>{formatDate(row.created_at)}</td>
    <td>{row.last_error||((row.status==='retry')?formatDate(row.next_attempt_at):(row.sent_at?formatDate(row.sent_at):'—'))}</td>
   </tr>)}</tbody>
  </table>{!loading&&!rows.length&&<p className="ro-empty">No hay notificaciones todavía. Aparecerán al publicar, editar o retirar contenido.</p>}</div>
 </section>;
}

export default function SeoEntriesPage() {
 const [tab,setTab]=useState('center');
 return <div className="ro-panel">
  <nav className="ro-panel-toolbar" aria-label="SEO e indexación" style={{gap:12,padding:16}}>
   <button className={`ro-btn ${tab==='center'?'ro-btn-primary':'ro-btn-ghost'}`} onClick={()=>setTab('center')}>Centro SEO</button>
   <button className={`ro-btn ${tab==='vitals'?'ro-btn-primary':'ro-btn-ghost'}`} onClick={()=>setTab('vitals')}>Velocidad</button>
   <button className={`ro-btn ${tab==='crawl'?'ro-btn-primary':'ro-btn-ghost'}`} onClick={()=>setTab('crawl')}>Rastreo</button>
   <button className={`ro-btn ${tab==='indexnow'?'ro-btn-primary':'ro-btn-ghost'}`} onClick={()=>setTab('indexnow')}>IndexNow</button>
   <button className={`ro-btn ${tab==='advanced'?'ro-btn-primary':'ro-btn-ghost'}`} onClick={()=>setTab('advanced')}>Configuración avanzada</button>
  </nav>
  {tab==='center'?<SeoWorkspace/>:tab==='vitals'?<CoreWebVitalsPage/>:tab==='crawl'?<SeoCrawlPage/>:tab==='indexnow'?<IndexNowHistory/>:<DataTable table={seoEntries}/>}
 </div>;
}
