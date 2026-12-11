import React,{useEffect,useState} from 'react';
import {Activity,CheckCircle2,AlertCircle,ExternalLink,RefreshCw,Search} from 'lucide-react';
import './SeoCrawlPage.css';

const CHECK_URL='https://ometepetravel.com/api/seo-diagnostics';
const EXTERNAL=[
 {title:'Google Search Console',url:'https://search.google.com/search-console',description:'Verifica la propiedad, envía el sitemap y consulta cobertura, impresiones y URLs indexadas.'},
 {title:'Bing Webmaster Tools',url:'https://www.bing.com/webmasters/',description:'Consulta el sitemap, IndexNow, los errores de rastreo y el estado de indexación en Bing.'}
];
function Status({status}){
 if(status==='ok')return <span className="ro-crawl-status"><CheckCircle2 size={16}/> Correcto</span>;
 return <span className={'ro-crawl-status '+(status==='error'?'ro-crawl-error':'ro-crawl-warning')}><AlertCircle size={16}/> {status==='error'?'Error':'Revisar'}</span>;
}
export default function SeoCrawlPage(){
 const [data,setData]=useState(null);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState('');
 async function check(){
  setLoading(true);setError('');
  try{
   const response=await fetch(CHECK_URL,{cache:'no-store',credentials:'omit'});
   if(!response.ok)throw Error('No se pudo consultar el diagnóstico público (HTTP '+response.status+').');
   const payload=await response.json();
   if(!Array.isArray(payload.checks))throw Error('La respuesta del diagnóstico no es válida.');
   setData(payload);
  }catch(err){setError(err?.message||'Error al consultar las pruebas de rastreo.');}
  finally{setLoading(false);}
 }
 useEffect(()=>{check();},[]);
 return <section className="ro-crawl">
  <div className="ro-crawl-head"><div><h2><Search size={22}/> Estado de rastreo</h2>
   <p>Pruebas técnicas en tiempo real del sitio público. No indican cuántas páginas están indexadas en Google o Bing.</p></div>
   <button type="button" className="ro-btn ro-btn-ghost" onClick={check} disabled={loading}><RefreshCw size={16}/> {loading?'Comprobando…':'Comprobar ahora'}</button>
  </div>
  {error&&<div className="ro-alert" role="alert">{error}</div>}
  {data&&<><div className="ro-crawl-stats">
   <div><small>URLs en sitemap</small><strong>{data.counts?.urls??'—'}</strong></div>
   <div><small>Referencias hreflang</small><strong>{data.counts?.alternate??'—'}</strong></div>
   <div><small>URLs con fecha lastmod</small><strong>{data.counts?.lastmod??'—'}</strong></div>
  </div>
  <div className="ro-crawl-list">{data.checks.map(check=><article key={check.id} className="ro-crawl-check">
   <div><h3>{check.label}</h3><p>{check.description}</p></div><Status status={check.status}/>
  </article>)}</div>
  <p className="ro-crawl-foot"><Activity size={16}/> Comprobación HTTP: {data.checkedAt?new Date(data.checkedAt).toLocaleString('es-NI'):'—'}. Los resultados confirman acceso y estructura, no posición ni indexación en buscadores.</p></>}
  <h3 className="ro-crawl-subhead">Verificación en motores de búsqueda</h3>
  <div className="ro-crawl-portals">{EXTERNAL.map(item=><article key={item.title}>
   <h3>{item.title}</h3><p>{item.description}</p>
   <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title} <ExternalLink size={15}/></a>
  </article>)}</div>
  <p className="ro-crawl-foot">Para consultar datos reales de cobertura, las propiedades deben estar verificadas en cada plataforma. El Centro SEO no tiene acceso automático a estos datos hasta que exista una integración autorizada.</p>
 </section>;
}