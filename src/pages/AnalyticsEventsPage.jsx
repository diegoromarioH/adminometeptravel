import React,{useCallback,useEffect,useMemo,useState} from 'react';
import {Activity,CalendarDays,Download,Loader2,MousePointerClick,RefreshCw,Search,Users} from 'lucide-react';
import {supabase} from '../lib/supabaseClient';

const DAY=86400000;
function identifyDomain(r){
 const metadata=r.metadata&&typeof r.metadata==='object'?r.metadata:{};
 let host=String(metadata.hostname||'').toLowerCase();
 if(!host&&metadata.page_url){try{host=new URL(metadata.page_url).hostname.toLowerCase();}catch{/* unknown */}}
 if(!host)return 'unknown';
 if(host==='reservaometepe.com'||host==='www.reservaometepe.com')return 'legacy';
 if(host==='ometepetravel.com'||host==='www.ometepetravel.com')return 'current';
 return 'development';
}
const domainLabel=v=>({all:'Todos los entornos',current:'Ometepe Travel',legacy:'Reserva Ometepe (histórico)',development:'Pruebas y otros entornos',unknown:'Sin dominio identificado'})[v]||v;

const dateKey=(d)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>dateKey(new Date());
const daysAgo=(n)=>dateKey(new Date(Date.now()-n*DAY));
const startIso=(day)=>new Date(day+'T00:00:00').toISOString();
const endIso=(day)=>new Date(day+'T23:59:59.999').toISOString();
const groups=(rows,key,limit=10)=>Object.entries(rows.reduce((acc,r)=>{const v=String(r[key]||'Sin especificar');acc[v]=(acc[v]||0)+1;return acc;},{})).sort((a,b)=>b[1]-a[1]).slice(0,limit).map(([name,count])=>({name,count}));
const humanDate=(day)=>new Date(day+'T12:00:00').toLocaleDateString('es-NI',{month:'short',day:'numeric'});
const eventLabel=(v)=>({page_view:'Vista de página',ViewAccommodation:'Ver alojamiento',HomeSearch:'Búsqueda de alojamiento',newsletter_signup:'Suscripción al boletín',quote_request:'Solicitud de cotización',reservation_request:'Solicitud de reserva',contact_form_submitted:'Formulario enviado',AvailabilityRequestStart:'Inicio de solicitud',donate_click:'Clic en donación'})[v]||v;
function Stat({label,value,Icon}){return <div className="ro-stat-card"><div className="ro-stat-icon"><Icon size={18}/></div><div><b>{value}</b><span>{label}</span></div></div>}
function BarList({title,rows}){const max=Math.max(1,...rows.map(r=>r.count));return <section className="ro-panel ot-analytics-block"><h3>{title}</h3>{!rows.length?<p className="ro-req-empty">Sin datos en este período</p>:rows.map(r=><div key={r.name} className="ot-analytics-bar-row"><span title={r.name}>{r.name}</span><div className="ot-analytics-bar-track"><div style={{width:(r.count/max*100)+'%'}}/></div><b>{r.count.toLocaleString('es-NI')}</b></div>)}</section>}
function Trend({rows,start,end}){
 const days=[];let d=new Date(start+'T12:00:00'),last=new Date(end+'T12:00:00');
 for(let i=0;d<=last&&i<3660;i++,d=new Date(d.getTime()+DAY))days.push(dateKey(d));
 const chart=days.length>62?Object.entries(rows.reduce((acc,r)=>{const date=new Date(r.created_at);const key=date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0');acc[key]=(acc[key]||0)+1;return acc;},{})).sort(([a],[b])=>a.localeCompare(b)):days.map(key=>({key,count:0}));
 const points=days.length>62?chart.map(([key,count])=>({key,count})):chart;
 if(days.length<=62){const countMap=rows.reduce((o,r)=>{const key=dateKey(new Date(r.created_at));o[key]=(o[key]||0)+1;return o;},{});points.forEach(p=>p.count=countMap[p.key]||0);}
 if(!points.length)return <div className="ro-panel ot-analytics-block"><h3>Evolución de eventos</h3><p>No hay fechas para graficar.</p></div>;
 const max=Math.max(1,...points.map(p=>p.count)),w=740,h=225,left=48,right=18,top=22,bottom=38,iw=w-left-right,ih=h-top-bottom;
 const coords=points.map((p,i)=>[left+(points.length===1?iw/2:i*iw/(points.length-1)),top+ih-(p.count/max)*ih]);
 const line=coords.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
 const ticks=[0,.25,.5,.75,1];
 return <section className="ro-panel ot-analytics-block"><h3>Evolución de eventos {days.length>62?'(por mes)':'(por día)'}</h3><svg viewBox={'0 0 '+w+' '+h} role="img" aria-label="Gráfico de línea con eventos por fecha" style={{width:'100%',height:'auto',maxHeight:320}}>
 {ticks.map(t=><g key={t}><line x1={left} y1={top+ih-t*ih} x2={w-right} y2={top+ih-t*ih} stroke="#DCE5D9"/><text x={left-10} y={top+ih-t*ih+4} textAnchor="end" fontSize="11" fill="#52665A">{Math.round(t*max)}</text></g>)}
 <path d={line} fill="none" stroke="#0B480D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
 {coords.length<=40&&coords.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3.5" fill="#D5E89B" stroke="#0B480D"><title>{points[i].key}: {points[i].count} eventos</title></circle>)}
 <text x={left} y={h-9} fill="#52665A" fontSize="12">{days.length>62?points[0].key:humanDate(points[0].key)}</text>
 <text x={w-right} y={h-9} textAnchor="end" fill="#52665A" fontSize="12">{days.length>62?points.at(-1).key:humanDate(points.at(-1).key)}</text></svg></section>;
}
function exportCSV(rows){const cols=['created_at','domain','event_name','page','service','device','source','medium','campaign','language','country','session_id'];const value=v=>'"'+String(v??'').replace(/"/g,'""').replace(/^[=+@\-]/,"'$&")+'"';const text=[cols.join(','),...rows.map(r=>cols.map(k=>value(k==='domain'?domainLabel(identifyDomain(r)):r[k])).join(','))].join('\r\n');const blob=new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='analitica-ometepetravel-'+today()+'.csv';a.click();URL.revokeObjectURL(url);}
export default function AnalyticsEventsPage(){
 const [preset,setPreset]=useState('30');
 const [start,setStart]=useState(daysAgo(29));
 const [end,setEnd]=useState(today());
 const [eventFilter,setEventFilter]=useState('all');
 const [deviceFilter,setDeviceFilter]=useState('all');
 const [languageFilter,setLanguageFilter]=useState('all');
 const [countryFilter,setCountryFilter]=useState('all');
 const [search,setSearch]=useState('');
 const [rows,setRows]=useState([]);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState('');
 const [capped,setCapped]=useState(false);
 const [revision,setRevision]=useState(0);
 const valid=start&&end&&start<=end&&new Date(end+'T00:00:00')<=new Date(today()+'T00:00:00');
 const range=useCallback((v)=>{setPreset(v);if(v==='custom')return;const n=Number(v);setStart(daysAgo(n-1));setEnd(today());},[]);
 useEffect(()=>{
   if(!valid)return;
   let cancelled=false;
   (async()=>{
     setLoading(true);setError('');setCapped(false);
     const all=[];const pageSize=1000,maxRecords=20000;
     try{
       for(let from=0;from<maxRecords;from+=pageSize){
         const {data,error:queryError}=await supabase.from('analytics_events').select('id,created_at,event_name,page,service,device,source,medium,campaign,language,session_id,metadata,country').gte('created_at',startIso(start)).lte('created_at',endIso(end)).order('created_at',{ascending:false}).order('id',{ascending:false}).range(from,from+pageSize-1);
         if(queryError)throw queryError;
         all.push(...(data||[]));
         if((data||[]).length<pageSize)break;
         if(from+pageSize>=maxRecords)setCapped(true);
       }
       if(!cancelled)setRows(all);
     }catch(e){if(!cancelled){setError(e.message||'No se pudieron cargar eventos.');setRows([]);}}
     finally{if(!cancelled)setLoading(false);}
   })();
   return()=>{cancelled=true;};
 },[start,end,valid,revision]);
 const production=useMemo(()=>rows.filter(r=>identifyDomain(r)==='current'),[rows]);
 const filtered=useMemo(()=>production.filter(r=>(eventFilter==='all'||r.event_name===eventFilter)&&(deviceFilter==='all'||r.device===deviceFilter)&&(languageFilter==='all'||r.language===languageFilter)&&(countryFilter==='all'||(r.country||'')===countryFilter)&&(!search||[r.page,r.service,r.event_name,r.source,r.campaign].join(' ').toLowerCase().includes(search.toLowerCase()))),[production,eventFilter,deviceFilter,languageFilter,countryFilter,search]);
 const sessions=new Set(filtered.map(r=>r.session_id).filter(Boolean));
 const unassigned=rows.filter(r=>identifyDomain(r)==='unknown').length;
 const views=filtered.filter(r=>r.event_name==='page_view').length;
 const top=groups(filtered,'event_name',1)[0]?.name||'—';
 return <div className="ot-analytics-page">
   <div className="ro-panel-toolbar"><div><h2>Analítica de eventos</h2><p>Únicamente eventos identificados de ometepetravel.com. Filtra por idioma o país cuando exista información; los países sin identificar no se atribuyen automáticamente.</p></div><button type="button" className="ro-btn ro-btn-ghost" disabled={loading} onClick={()=>setRevision(x=>x+1)}><RefreshCw size={16}/>Actualizar</button></div>
   <div className="ro-panel ot-analytics-filters">
     <label>Período<select className="ro-input" value={preset} onChange={e=>range(e.target.value)}><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option><option value="90">Últimos 90 días</option><option value="365">Últimos 12 meses</option><option value="custom">Personalizado</option></select></label>
     <label>Desde<input aria-label="Fecha inicial" className="ro-input" type="date" max={end} value={start} onChange={e=>{setStart(e.target.value);setPreset('custom');}}/></label>
     <label>Hasta<input aria-label="Fecha final" className="ro-input" type="date" min={start} max={today()} value={end} onChange={e=>{setEnd(e.target.value);setPreset('custom');}}/></label>
     <label>Evento<select className="ro-input" value={eventFilter} onChange={e=>setEventFilter(e.target.value)}><option value="all">Todos</option>{[...new Set(rows.map(r=>r.event_name).filter(Boolean))].sort().map(x=><option key={x} value={x}>{eventLabel(x)}</option>)}</select></label>
     <label>Dispositivo<select className="ro-input" value={deviceFilter} onChange={e=>setDeviceFilter(e.target.value)}><option value="all">Todos</option>{[...new Set(rows.map(r=>r.device).filter(Boolean))].sort().map(x=><option key={x}>{x}</option>)}</select></label>
     <label>Idioma<select className="ro-input" value={languageFilter} onChange={e=>setLanguageFilter(e.target.value)}><option value="all">Todos</option>{[...new Set(production.map(r=>r.language).filter(Boolean))].sort().map(x=><option key={x} value={x}>{x}</option>)}</select></label>
     <label>País<select className="ro-input" value={countryFilter} onChange={e=>setCountryFilter(e.target.value)}><option value="all">Todos</option>{[...new Set(production.map(r=>r.country).filter(Boolean))].sort().map(x=><option key={x} value={x}>{x}</option>)}</select></label>
     <label>Buscar<input className="ro-input" type="search" placeholder="Página, evento, campaña..." value={search} onChange={e=>setSearch(e.target.value)}/></label>
   </div>
   {!valid&&<p className="ro-alert" role="alert">Selecciona un rango válido: la fecha inicial no debe ser posterior a la final ni la fecha final posterior a hoy.</p>}
   {error&&<p className="ro-alert" role="alert">{error}</p>}
   {unassigned>0&&!loading&&<p className="ro-panel" role="status">Hay {unassigned.toLocaleString("es-NI")} eventos del período sin dominio identificado; se excluyen para no mezclar estadísticas.</p>}
   {capped&&<p className="ro-alert" role="status">Se alcanzó el límite de 20.000 eventos. Reduce el intervalo para obtener resultados completos.</p>}
   {loading?<div className="ro-empty"><Loader2 className="ro-spin" size={20}/> Cargando datos del período…</div>:valid&&!error&&<>
     <div className="ro-stats-row"><Stat label="Eventos" value={filtered.length.toLocaleString('es-NI')} Icon={Activity}/><Stat label="Sesiones registradas" value={sessions.size.toLocaleString('es-NI')} Icon={Users}/><Stat label="Vistas de página" value={views.toLocaleString('es-NI')} Icon={Activity}/><Stat label="Evento más frecuente" value={eventLabel(top)} Icon={MousePointerClick}/></div>
     <Trend rows={filtered} start={start} end={end}/>
     <div className="ot-analytics-breakdowns"><BarList title="Tipos de eventos" rows={groups(filtered,'event_name').map(x=>({...x,name:eventLabel(x.name)}))}/><BarList title="Páginas" rows={groups(filtered,'page')}/><BarList title="Dispositivos" rows={groups(filtered,'device')}/><BarList title="Fuentes de tráfico" rows={groups(filtered,'source')}/><BarList title="Idiomas registrados" rows={groups(filtered,'language')}/><BarList title="Países registrados" rows={groups(filtered,'country')}/></div>
     <div className="ro-panel"><div className="ro-panel-toolbar"><div><h3>Detalle de eventos</h3><small>{filtered.length.toLocaleString('es-NI')} registros para el período y los filtros seleccionados</small></div><button className="ro-btn ro-btn-ghost" type="button" disabled={!filtered.length} onClick={()=>exportCSV(filtered)}><Download size={16}/> Exportar CSV</button></div>
       <div className="ro-table-wrap"><table className="ro-table"><thead><tr>{['Fecha','Dominio','Evento','Página','Servicio','Dispositivo','Idioma','País','Fuente','Campaña'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{filtered.slice(0,250).map(r=><tr key={r.id}><td>{new Date(r.created_at).toLocaleString('es-NI')}</td><td>{domainLabel(identifyDomain(r))}</td><td>{eventLabel(r.event_name)}</td><td>{r.page||'—'}</td><td>{r.service||'—'}</td><td>{r.device||'—'}</td><td>{r.language||'—'}</td><td>{r.country||'Sin identificar'}</td><td>{r.source||'—'}</td><td>{r.campaign||'—'}</td></tr>)}</tbody></table></div>
       {!filtered.length&&<div className="ro-empty">Sin eventos para esos filtros.</div>}{filtered.length>250&&<small>Se muestran 250 filas en pantalla; el CSV incluye todos los eventos filtrados.</small>}
     </div>
   </>}
 </div>;
}
