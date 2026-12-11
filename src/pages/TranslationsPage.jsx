import React,{useCallback,useEffect,useMemo,useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Globe2,Save,RefreshCw,CheckCircle2,ExternalLink} from 'lucide-react';
import {supabase} from '../lib/supabaseClient';
const TYPES=[
 {id:'accommodations',table:'accommodations',label:'Alojamientos',route:'hotel',field:'name'},
 {id:'motorcycles',table:'motorcycles',label:'Motos',route:'moto',field:'name'},
 {id:'experiences',table:'experiences',label:'Experiencias',route:'experiencia',field:'name'},
 {id:'destinations',table:'destinations',label:'Destinos',route:'destino',field:'name'},
 {id:'travel_guides',table:'travel_guides',label:'Guías de viaje',route:'guia',field:'title'},
 {id:'blog_posts',table:'blog_posts',label:'Blog',route:'blog',field:'title'},
 {id:'events',table:'events',label:'Eventos',route:'evento',field:'title'}
];
const BLANK={title:'',description:'',body:'',active:false};
export default function TranslationsPage(){
 const [params]=useSearchParams();
 const initialType=TYPES.some(t=>t.id===params.get('type'))?params.get('type'):TYPES[0].id;
 const initialEntity=params.get('entity')||'';
 const initialLang=['en','de'].includes(params.get('lang'))?params.get('lang'):'en';
 const [type,setType]=useState(initialType);
 const [entity,setEntity]=useState(initialEntity);
 const [lang,setLang]=useState(initialLang);
 const [catalog,setCatalog]=useState({});
 const [translations,setTranslations]=useState([]);
 const [form,setForm]=useState(BLANK);
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [error,setError]=useState('');
 const [message,setMessage]=useState('');
 const selectedType=TYPES.find(x=>x.id===type)||TYPES[0];
 const options=catalog[type]||[];
 const selected=options.find(x=>x.id===entity);
 const matching=useMemo(()=>translations.find(t=>t.entity_type===type&&t.entity_id===entity&&t.lang===lang),[translations,type,entity,lang]);
 const reload=useCallback(async()=>{
  setLoading(true);setError('');
  try{
   const [{data:translationRows,error:translationError},...results]=await Promise.all([
    supabase.from('content_translations').select('*').order('updated_at',{ascending:false}).limit(2000),
    ...TYPES.map(t=>supabase.from(t.table).select('id,slug,'+t.field).order(t.field,{ascending:true}).limit(1000))
   ]);
   if(translationError)throw translationError;
   const next={};
   results.forEach((r,i)=>{if(r.error)throw r.error;next[TYPES[i].id]=(r.data||[]).map(row=>({id:row.id,slug:row.slug,name:row[TYPES[i].field]||row.slug||'Sin título'}));});
   setCatalog(next);setTranslations(translationRows||[]);
  }catch(e){setError(e.message||'Error al cargar el catálogo');}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{reload();},[reload]);
 useEffect(()=>{setEntity(prev=>(catalog[type]||[]).some(x=>x.id===prev)?prev:(catalog[type]||[])[0]?.id||'');},[type,catalog]);
 useEffect(()=>{setForm(matching?{title:matching.title||'',description:matching.description||'',body:matching.body||'',active:Boolean(matching.active)}:BLANK);setMessage('');},[matching,type,entity,lang]);
 const requireBody=type==='blog_posts'||type==='travel_guides';
 const preview=selected?('https://ometepetravel.com/'+lang+'/'+selectedType.route+'/'+encodeURIComponent(selected.slug)):'';
 async function save(){
  if(!entity||saving)return;
  setError('');setMessage('');
  if(form.active&&(form.title.trim().length<3||form.description.trim().length<20||(requireBody&&form.body.trim().length<40))){
   setError('Para publicar completa el título, una descripción de al menos 20 caracteres'+(requireBody?' y el artículo traducido (mínimo 40 caracteres)':'')+'.');
   return;
  }
  setSaving(true);
  const payload={
   entity_type:type,entity_id:entity,lang,title:form.title.trim(),
   description:form.description.trim(),body:form.body.trim(),
   active:Boolean(form.active),reviewed_at:form.active?new Date().toISOString():null
  };
  const {error}=await supabase.from('content_translations').upsert(payload,{onConflict:'entity_type,entity_id,lang'});
  setSaving(false);
  if(error){setError(error.message);return;}
  setMessage(payload.active?'Traducción publicada. IndexNow recibirá la notificación y el sitemap podrá incluir la nueva URL.':'Borrador de traducción guardado.');
  await reload();
 }
 async function unpublish(){
  if(!matching?.active||saving)return;
  setSaving(true);setError('');setMessage('');
  const {error}=await supabase.from('content_translations')
   .update({active:false}).eq('entity_type',type).eq('entity_id',entity).eq('lang',lang);
  setSaving(false);
  if(error)setError(error.message);else{setMessage('Traducción retirada del catálogo público.');await reload();}
 }
 return <section className="ro-panel">
  <div className="ro-panel-toolbar"><div><h2><Globe2 size={20} style={{verticalAlign:'middle'}}/> SEO internacional</h2><p>Traduce fichas y artículos antes de publicarlos en inglés o alemán. La versión española original se conserva.</p></div>
   <button className="ro-btn ro-btn-ghost" onClick={reload} disabled={loading}><RefreshCw size={15}/> Actualizar</button>
  </div>
  {error&&<p className="ro-alert" role="alert">{error}</p>}
  {message&&<p role="status" className="ro-alert">{message}</p>}
  {loading&&<p>Cargando traducciones…</p>}
  <div className="ro-panel ro-inline-card" style={{maxWidth:'920px',margin:'0 auto'}}>
   <div className="ro-modal-body">
    <div className="ro-field"><label htmlFor="translation-type">Categoría</label><select id="translation-type" className="ro-input" value={type} onChange={e=>{setType(e.target.value);setEntity('');}}>{TYPES.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select></div>
    <div className="ro-field"><label htmlFor="translation-record">Publicación</label><select id="translation-record" className="ro-input" value={entity} onChange={e=>setEntity(e.target.value)}>{options.map(o=><option key={o.id} value={o.id}>{o.name} · {o.slug}</option>)}</select></div>
    <div className="ro-field"><label htmlFor="translation-lang">Idioma de la traducción</label><select id="translation-lang" className="ro-input" value={lang} onChange={e=>setLang(e.target.value)}><option value="en">English · /en/</option><option value="de">Deutsch · /de/</option></select></div>
    <div className="ro-field"><label htmlFor="translation-title">Título traducido</label><input id="translation-title" className="ro-input" value={form.title} onChange={e=>setForm(x=>({...x,title:e.target.value}))} maxLength={240}/></div>
    <div className="ro-field"><label htmlFor="translation-description">Descripción traducida</label><textarea id="translation-description" className="ro-input" value={form.description} rows={4} onChange={e=>setForm(x=>({...x,description:e.target.value}))}/></div>
    {requireBody&&<div className="ro-field"><label htmlFor="translation-body">Contenido completo traducido</label><textarea id="translation-body" className="ro-input" value={form.body} rows={12} onChange={e=>setForm(x=>({...x,body:e.target.value}))}/><small>Texto plano; separa los párrafos con una línea vacía. No introduzcas código HTML.</small></div>}
    {!requireBody&&<div className="ro-field"><label htmlFor="translation-body">Información adicional traducida (opcional)</label><textarea id="translation-body" className="ro-input" value={form.body} rows={5} onChange={e=>setForm(x=>({...x,body:e.target.value}))}/></div>}
    <label style={{display:'flex',alignItems:'center',gap:10,marginTop:12}}><input type="checkbox" checked={form.active} onChange={e=>setForm(x=>({...x,active:e.target.checked}))}/> Publicar traducción verificada (activar SEO e IndexNow)</label>
    {matching?.active&&preview&&<p><a href={preview} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} style={{verticalAlign:'middle'}}/> Abrir traducción pública</a></p>}
   </div>
   <div className="ro-modal-footer" style={{display:'flex',flexWrap:'wrap',gap:12}}>
    <button type="button" className="ro-btn ro-btn-primary" disabled={!entity||saving||loading} onClick={save}><Save size={16}/>{saving?'Guardando…':'Guardar traducción'}</button>
    {matching?.active&&<button className="ro-btn ro-btn-ghost" disabled={saving} onClick={unpublish}>Retirar traducción</button>}
   </div>
  </div>
  <div className="ro-panel" style={{marginTop:20}}>
   <h3>Traducciones registradas ({translations.length})</h3>
   <div className="ro-table-wrap"><table className="ro-table"><thead><tr><th>Contenido</th><th>Idioma</th><th>Estado</th><th>Actualización</th><th>Acción</th></tr></thead>
   <tbody>{translations.map(row=><tr key={row.entity_type+'-'+row.entity_id+'-'+row.lang}>
    <td>{row.title||row.entity_id}</td><td>{row.lang.toUpperCase()}</td><td><span className={'ro-badge '+(row.active?'ro-badge-on':'ro-badge-off')}>{row.active?'Publicada':'Borrador'}</span></td>
    <td>{row.updated_at?new Date(row.updated_at).toLocaleDateString('es-NI'):'—'}</td>
    <td><button className="ro-btn ro-btn-ghost" onClick={()=>{setType(row.entity_type);setEntity(row.entity_id);setLang(row.lang);window.scrollTo({top:0,behavior:'smooth'});}}>Editar</button></td>
   </tr>)}</tbody></table></div>
   {!translations.length&&!loading&&<p>Sin traducciones. Comienza seleccionando un contenido y su idioma.</p>}
  </div>
 </section>;
}
