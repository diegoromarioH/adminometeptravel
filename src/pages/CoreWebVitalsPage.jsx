import React,{useCallback,useEffect,useMemo,useState} from 'react';
import {Activity,RefreshCw,ExternalLink,Smartphone,Monitor,Info} from 'lucide-react';
import {supabase} from '../lib/supabaseClient';
import './CoreWebVitalsPage.css';

const SITE='https://ometepetravel.com';
const METRICS=[
 {key:'LCP',label:'Carga del contenido principal',abbr:'LCP',unit:'s',good:2500,poor:4000,
  detail:'La imagen o el bloque más grande debe aparecer en 2,5 s o menos.'},
 {key:'INP',label:'Respuesta a interacciones',abbr:'INP',unit:'ms',good:200,poor:500,
  detail:'Al tocar un botón o interactuar, la respuesta debe tardar 200 ms o menos.'},
 {key:'CLS',label:'Estabilidad visual',abbr:'CLS',unit:'',good:0.1,poor:0.25,
  detail:'Los elementos no deben moverse inesperadamente durante la navegación.'}
];
const formatted=(metric,value)=>{
 if(value==null||!Number.isFinite(Number(value)))return '—';
 const n=Number(value);
 return metric==='LCP'?(n/1000).toFixed(2)+' s':metric==='INP'?Math.round(n)+' ms':n.toFixed(3);
};
const grade=(metric,value)=>{
 if(value==null)return {name:'Sin datos',kind:'empty'};
 if(value<=metric.good)return {name:'Bueno',kind:'good'};
 if(value<=metric.poor)return {name:'Mejorable',kind:'mid'};
 return {name:'Deficiente',kind:'poor'};
};
export default function CoreWebVitalsPage(){
 const [days,setDays]=useState(28);
 const [device,setDevice]=useState('mobile');
 const [data,setData]=useState([]);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState('');
 const reload=useCallback(async()=>{
  setLoading(true);setError('');
  const {data:rows,error}=await supabase.rpc('core_web_vitals_summary',{p_days:days});
  if(error)setError(error.message);else setData(Array.isArray(rows)?rows:[]);
  setLoading(false);
 },[days]);
 useEffect(()=>{reload();},[reload]);
 const overall=useMemo(()=>data.filter(r=>r.page==='__ALL__'&&r.device===device),[data,device]);
 const pages=useMemo(()=>{
  const rows=data.filter(r=>r.page!=='__ALL__'&&r.device===device);
  const all=new Map();
  for(const r of rows){
   const key=r.page||'/';
   if(!all.has(key))all.set(key,{page:key});
   all.get(key)[r.metric]=r;
  }
  return [...all.values()].sort((a,b)=>{
   const max=x=>Math.max(...['LCP','INP','CLS'].map(k=>Number(x[k]?.samples||0)));
   return max(b)-max(a);
  });
 },[data,device]);
 const active=METRICS.map(m=>({metric:m,row:overall.find(r=>r.metric===m.key)}));
 return <div className="ro-vitals">
  <div className="ro-vitals-header">
   <div><h2><Activity size={21}/> Velocidad y Core Web Vitals</h2>
    <p>Datos reales de personas que aceptaron la analítica. Se muestran el percentil 75 (p75) y la proporción de muestras con buen rendimiento.</p>
   </div>
   <button className="ro-btn ro-btn-ghost" onClick={reload} disabled={loading}><RefreshCw size={16}/> Actualizar</button>
  </div>
  <div className="ro-vitals-controls">
   <label>Período
    <select value={days} onChange={e=>setDays(Number(e.target.value))}>
     <option value={7}>Últimos 7 días</option><option value={28}>Últimos 28 días</option><option value={90}>Últimos 90 días</option>
    </select>
   </label>
   <label>Dispositivo
    <select value={device} onChange={e=>setDevice(e.target.value)}>
     <option value="mobile">Móvil</option><option value="desktop">Computadora</option><option value="tablet">Tableta</option>
    </select>
   </label>
  </div>
  {error&&<p className="ro-vitals-error" role="alert">{error}</p>}
  {loading&&<p role="status" className="ro-vitals-muted">Calculando estadísticas…</p>}
  <div className="ro-vitals-metrics">
   {active.map(({metric,row})=>{
    const p75=row?.p75==null?null:Number(row.p75);
    const rating=grade(metric,p75);
    return <article className="ro-vitals-card" key={metric.key}>
     <div className="ro-vitals-card-top"><span>{metric.abbr}</span><span className={'ro-vitals-status '+rating.kind}>{rating.name}</span></div>
     <h3>{metric.label}</h3><strong>{formatted(metric.key,p75)}</strong>
     <p>{metric.detail}</p>
     {row?<small>{Number(row.samples)} muestras · {row.good_percent}% buenas
      {Number(row.samples)<25?' · Muestra preliminar':''}</small>:<small>Aún no hay muestras de este dispositivo.</small>}
    </article>;
   })}
  </div>
  <div className="ro-vitals-note"><Info size={17}/>
   <p>Los datos proceden de visitas con consentimiento. No se guardan nombres, correos, identificadores de sesión ni parámetros de URL. Los resultados pueden tardar en aparecer y no equivalen a una puntuación de Lighthouse o PageSpeed. Una cantidad reducida de muestras no representa necesariamente el rendimiento general.</p>
  </div>
  <div className="ro-vitals-table-section">
   <h3>Rendimiento por página</h3>
   <div className="ro-table-wrap"><table className="ro-table ro-vitals-table">
    <thead><tr><th>Página</th><th>LCP p75</th><th>INP p75</th><th>CLS p75</th><th>Muestras</th></tr></thead>
    <tbody>{pages.map(row=>{
     const url=row.page.startsWith('/')&&!row.page.startsWith('//')?SITE+row.page:null;
     return <tr key={row.page}>
      <td><div className="ro-vitals-page">
       <span>{row.page}</span>{url&&<a href={url} target="_blank" rel="noopener noreferrer" aria-label={'Abrir '+row.page}><ExternalLink size={15}/></a>}
      </div></td>
      {METRICS.map(metric=><td key={metric.key}>
       <span className={'ro-vitals-value '+grade(metric,row[metric.key]?.p75==null?null:Number(row[metric.key].p75)).kind}>
        {formatted(metric.key,row[metric.key]?.p75)}
       </span>
      </td>)}
      <td>{Math.max(...METRICS.map(m=>Number(row[m.key]?.samples||0)))}</td>
     </tr>;
    })}</tbody>
   </table></div>
   {!pages.length&&!loading&&<p className="ro-vitals-muted">No hay datos de este período y dispositivo. Las métricas aparecerán a medida que haya visitas con consentimiento de analítica.</p>}
  </div>
 </div>;
}
