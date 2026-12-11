import React,{useCallback,useEffect,useMemo,useState} from 'react';
import {AlertTriangle,CheckCircle2,ExternalLink,Eye,FileText,Filter,Globe2,Image as ImageIcon,RefreshCw,Save,Search,SearchCheck} from 'lucide-react';
import {supabase} from '../lib/supabaseClient';
import './SeoWorkspace.css';
import {PAGE_DEFAULTS} from './seoPageDefaults';

const HOST='https://ometepetravel.com';
const LANGS=[{value:'es',label:'Español'},{value:'en',label:'English'},{value:'de',label:'Deutsch'}];
const TYPES=[
 {type:'hotel',table:'accommodations',label:'Alojamientos',name:'name',desc:'description',image:'main_image_url',extra:'archived_at'},
 {type:'moto',table:'motorcycles',label:'Motos',name:'name',desc:'description',image:'main_image_url'},
 {type:'experiencia',table:'experiences',label:'Experiencias',name:'name',desc:'description',image:'main_image_url'},
 {type:'destino',table:'destinations',label:'Destinos',name:'name',desc:'description',image:'main_image_url'},
 {type:'guia',table:'travel_guides',label:'Guías',name:'title',desc:'description',image:'main_image_url',extra:'body'},
 {type:'blog',table:'blog_posts',label:'Artículos',name:'title',desc:'excerpt',image:'cover_image_url',extra:'content_html,content'},
 {type:'evento',table:'events',label:'Eventos',name:'title',desc:'description',image:'main_image_url',extra:'ends_at,starts_at'}
];
const PAGES=[
 ['','Inicio'],['hoteles','Alojamientos'],['horario-barcos','Horarios de barcos'],['motos','Motos'],
 ['transporte-terrestre','Transporte'],['actividades','Experiencias'],['guias','Guías'],['destinos','Destinos'],
 ['eventos-y-promociones','Eventos y promociones'],['blog','Blog'],['contacto','Contacto']
];
const clean=v=>String(v??'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const safeImage=value=>{try{const u=new URL(value,HOST);return u.protocol==='https:'?u.href:null;}catch{return null;}};
const routeFor=(row,lang)=>{
 const prefix=lang==='es'?'':'/'+lang;
 const route=row.type==='page'?row.slug.slice(1):row.type+'/'+encodeURIComponent(row.slug);
 return HOST+prefix+(route?'/'+route:'');
};
const keyword=(row)=>[row.type,row.slug,row.title,row.label].join(' ').toLowerCase();
function quality(item,entry,language){
 const title=(entry?.active?entry.title:null)||item.title;
 const description=(entry?.active?entry.description:null)||item.description;
 const issues=[];
 if(!title||title.trim().length<20)issues.push('Título breve');
 if(title.length>72)issues.push('Título extenso');
 if(!description||description.trim().length<70)issues.push('Descripción insuficiente');
 if(description.length>175)issues.push('Descripción extensa');
 if(!item.image&&!entry?.og_image)issues.push('Sin imagen propia');
 if(item.type==='blog'&&!item.hasBody)issues.push('Artículo sin contenido completo');
 if(entry?.active&&/noindex/i.test(entry.robots||''))issues.push('Excluido de buscadores');
 return issues;
}
function useSeoCatalog(){
 const [items,setItems]=useState([]);
 const [entries,setEntries]=useState([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const reload=useCallback(async()=>{
  setLoading(true);setError('');
  try{
   const results=await Promise.all([
    supabase.from('seo_entries').select('id,target_type,target_slug,language,title,description,og_title,og_description,og_image,robots,active,updated_at').order('updated_at',{ascending:false}).limit(2000),
    supabase.from('content_translations').select('entity_type,entity_id,lang,title,description').eq('active',true).limit(2000),
    ...TYPES.map(config=>{
     const fields=['id','slug',config.name,config.desc,config.image,...(config.extra?config.extra.split(','):[])].filter(Boolean);
     let q=supabase.from(config.table).select([...new Set(fields)].join(',')).limit(1000);
     if(config.type==='blog')q=q.eq('status','published');else q=q.eq('active',true);
     if(config.type==='hotel')q=q.is('archived_at',null);
     return q;
    })
   ]);
   for(const result of results)if(result.error)throw result.error;
   const translations=results[1].data||[];
   const list=PAGES.map(([slug,label])=>({
    key:'page:'+slug,type:'page',slug:'/'+slug,label,
    title:PAGE_DEFAULTS[slug]?.es?.title||label+' | Ometepe Travel',
    description:PAGE_DEFAULTS[slug]?.es?.description||'',
    image:HOST+'/RO.png',langs:['es','en','de'],hasBody:true,
    variants:{en:PAGE_DEFAULTS[slug]?.en,de:PAGE_DEFAULTS[slug]?.de}
   }));
   TYPES.forEach((config,i)=>{
    for(const row of results[i+2].data||[]){
     if(!row.slug)continue;
     if(config.type==='evento'){
      const end=row.ends_at||row.starts_at;
      if(end&&new Date(end).getTime()<Date.now()-86400000)continue;
     }
     const locales=translations.filter(t=>t.entity_type===config.table&&t.entity_id===row.id);
     const variants={};
     for(const tr of locales)variants[tr.lang]={title:tr.title,description:tr.description};
     list.push({
      key:config.type+':'+row.slug,type:config.type,slug:row.slug,id:row.id,label:config.label,
      title:clean(row[config.name]),description:clean(row[config.desc]),
      image:safeImage(row[config.image]),hasBody:config.type==='blog'?Boolean(row.content_html||row.content?.length):config.type==='guia'?Boolean(row.body):true,
      langs:['es',...Object.keys(variants)],variants
     });
    }
   });
   setItems(list);setEntries(results[0].data||[]);
  }catch(e){setError(e.message||'No se pudo cargar la información SEO.');}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{reload();},[reload]);
 return {items,entries,setEntries,loading,error,setError,reload};
}
const activeEntry=(entries,row,lang)=>entries.find(e=>e.target_type===row.type&&e.target_slug===row.slug&&e.language===lang);
const fallback=(row,lang)=>{
 const variant=row.variants?.[lang];
 return {
  title:variant?.title?variant.title+' | Ometepe Travel':row.title,
  description:variant?.description||row.description,
  og_title:'',og_description:'',og_image:'',robots:'index,follow',active:true
 };
};
function SeoPreview({title,description,url,ogTitle,ogDescription,image}){
 return <div className="ro-seo-previews">
  <div className="ro-seo-preview"><small>Vista previa aproximada · Google</small>
   <div className="ro-seo-result-source"><span className="ro-seo-favicon">O</span><span>Ometepe Travel<br/><small>{url}</small></span></div>
   <div className="ro-seo-result-title">{title||'Título de tu página'}</div>
   <p>{description||'Aquí aparecerá una descripción de la página.'}</p>
  </div>
  <div className="ro-seo-preview ro-seo-social"><small>Vista previa · Al compartir</small>
   {image?<img src={image} loading="lazy" alt="Vista previa de imagen social" onError={e=>{e.currentTarget.style.display='none';}}/>:<div className="ro-seo-no-image"><ImageIcon size={26}/> Sin imagen</div>}
   <div className="ro-seo-social-copy"><small>ometepetravel.com</small><b>{ogTitle||title||'Ometepe Travel'}</b><p>{ogDescription||description||''}</p></div>
  </div>
 </div>;
}
export default function SeoWorkspace(){
 const {items,entries,loading,error,setError,reload}=useSeoCatalog();
 const [language,setLanguage]=useState('es');
 const [type,setType]=useState('all');
 const [onlyIssues,setOnlyIssues]=useState(false);
 const [search,setSearch]=useState('');
 const [selected,setSelected]=useState('');
 const [form,setForm]=useState(null);
 const [saving,setSaving]=useState(false);
 const [notice,setNotice]=useState('');
 const [editorOpen,setEditorOpen]=useState(false);
 const available=useMemo(()=>items.filter(row=>row.langs.includes(language)),[items,language]);
 const candidates=useMemo(()=>available.filter(row=>(type==='all'||row.type===type)&&keyword(row).includes(search.toLowerCase().trim())).map(row=>{
  const entry=activeEntry(entries,row,language),variant=row.variants?.[language];
  const base={...row,title:variant?.title||row.title,description:variant?.description||row.description};
  return {...row,quality:quality(base,entry,language),entry};
 }).filter(row=>!onlyIssues||row.quality.length),[available,entries,language,type,search,onlyIssues]);
 const selectedRow=items.find(row=>row.key===selected&&row.langs.includes(language));
 const selectedEntry=selectedRow?activeEntry(entries,selectedRow,language):null;
 useEffect(()=>{setSelected('');setEditorOpen(false);},[language]);
 function edit(row){
  const base=fallback(row,language),entry=activeEntry(entries,row,language);
  setSelected(row.key);setForm({
   title:entry?.title||base.title,description:entry?.description||base.description,
   og_title:entry?.og_title||'',og_description:entry?.og_description||'',
   og_image:entry?.og_image||'',robots:entry?.robots||'index,follow',active:entry?entry.active:true
  });
  setNotice('');setError('');setEditorOpen(true);
 }
 const activeTitle=selectedRow?(selectedRow.variants?.[language]?.title||selectedRow.title):'';
 const activeDescription=selectedRow?(selectedRow.variants?.[language]?.description||selectedRow.description):'';
 const effectivePreview={title:form?.title||activeTitle,description:form?.description||activeDescription,
  ogTitle:form?.og_title,ogDescription:form?.og_description,
  image:safeImage(form?.og_image)||selectedRow?.image};
 async function save(){
  if(!selectedRow||!form||saving)return;
  const title=form.title.trim(),description=form.description.trim();
  if(title.length<10||title.length>170||description.length<40||description.length>500){
   setError('Revisa las longitudes: título de 10–170 caracteres y descripción de 40–500 caracteres.');return;
  }
  if(form.og_image.trim()&&!safeImage(form.og_image)){setError('La imagen para compartir debe tener una URL HTTPS válida.');return;}
  setSaving(true);setError('');setNotice('');
  const payload={
   target_type:selectedRow.type,target_slug:selectedRow.slug,language,
   title,description,og_title:form.og_title.trim()||null,
   og_description:form.og_description.trim()||null,
   og_image:form.og_image.trim()||null,
   robots:form.robots==='noindex,follow'?'noindex,follow':'index,follow',
   active:Boolean(form.active)
  };
  const result=await supabase.from('seo_entries').upsert(payload,{onConflict:'target_type,target_slug,language'}).select('id,target_type,target_slug,language,title,description,og_title,og_description,og_image,robots,active,updated_at').single();
  setSaving(false);
  if(result.error){setError(result.error.message);return;}
  setNotice(payload.active?'Metadatos publicados. La landing aplicará este cambio y IndexNow notificará la URL.':'Borrador guardado. El sitio seguirá utilizando sus metadatos automáticos.');
  await reload();
 }
 const metrics=useMemo(()=>{
  const withProblems=available.filter(row=>{
   const e=activeEntry(entries,row,language);
   const v=row.variants?.[language];
   return quality({...row,title:v?.title||row.title,description:v?.description||row.description},e,language).length>0;
  });
  return {total:available.length,issues:withProblems.length,custom:available.filter(row=>activeEntry(entries,row,language)?.active).length};
 },[available,entries,language]);
 return <section className="ro-seo-workspace">
  <div className="ro-seo-intro">
   <div><h2><SearchCheck size={21}/> Centro SEO</h2><p>Audita el contenido publicado, ajusta sus metadatos y revisa cómo puede verse en los buscadores y redes sociales.</p></div>
   <button className="ro-btn ro-btn-ghost" disabled={loading} onClick={reload}><RefreshCw size={16}/> Actualizar</button>
  </div>
  {error&&<div role="alert" className="ro-seo-alert">{error}</div>}
  {notice&&<div role="status" className="ro-seo-notice"><CheckCircle2 size={17}/>{notice}</div>}
  <div className="ro-seo-stats">
   <div><small>Versiones publicadas</small><strong>{metrics.total}</strong></div>
   <div><small>Con metadatos personalizados</small><strong>{metrics.custom}</strong></div>
   <div><small>Con recomendaciones</small><strong>{metrics.issues}</strong></div>
  </div>
  <div className="ro-seo-toolbar">
   <label>Idioma<select value={language} onChange={e=>setLanguage(e.target.value)}>{LANGS.map(l=><option value={l.value} key={l.value}>{l.label}</option>)}</select></label>
   <label>Contenido<select value={type} onChange={e=>setType(e.target.value)}><option value="all">Todo el contenido</option><option value="page">Páginas generales</option>{TYPES.map(t=><option key={t.type} value={t.type}>{t.label}</option>)}</select></label>
   <label className="ro-seo-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar página o ficha..." aria-label="Buscar publicación"/></label>
   <label className="ro-seo-check"><input type="checkbox" checked={onlyIssues} onChange={e=>setOnlyIssues(e.target.checked)}/> Solo con alertas</label>
  </div>
  {loading?<p className="ro-seo-empty">Revisando el catálogo publicado...</p>:<div className="ro-seo-tablewrap"><table className="ro-table ro-seo-table">
   <thead><tr><th>Publicación</th><th>Metadatos</th><th>Alertas</th><th>Acción</th></tr></thead>
   <tbody>{candidates.map(row=><tr key={row.key}>
    <td><strong>{row.variants?.[language]?.title||row.title}</strong><small>{row.label} · {row.slug}</small></td>
    <td><span className={'ro-seo-pill '+(row.entry?.active?'ro-seo-pill-success':'')}>{row.entry?.active?'Personalizados':'Automáticos'}</span></td>
    <td>{row.quality.length?<span className="ro-seo-pill ro-seo-pill-warning"><AlertTriangle size={13}/>{row.quality.length} recomendaciones</span>:<span className="ro-seo-pill ro-seo-pill-success"><CheckCircle2 size={13}/>Completo</span>}</td>
    <td><div className="ro-seo-actions"><button className="ro-btn ro-btn-primary" onClick={()=>edit(row)}>Editar SEO</button><a href={routeFor(row,language)} target="_blank" rel="noopener noreferrer" aria-label={'Ver '+row.title}><ExternalLink size={16}/></a></div></td>
   </tr>)}</tbody>
  </table>{!candidates.length&&<p className="ro-seo-empty">Sin publicaciones que coincidan con los filtros.</p>}</div>}
  {editorOpen&&selectedRow&&form&&<div className="ro-seo-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setEditorOpen(false);}} role="presentation">
   <section className="ro-seo-dialog" role="dialog" aria-modal="true" aria-labelledby="seo-editor-heading">
    <div className="ro-seo-dialog-header"><div><small>{selectedRow.label} · {language.toUpperCase()}</small><h2 id="seo-editor-heading">Editar SEO</h2><p>{activeTitle}</p></div><button className="ro-btn ro-btn-ghost" aria-label="Cerrar editor" onClick={()=>setEditorOpen(false)}>Cerrar</button></div>
    <div className="ro-seo-dialog-body">
     <div className="ro-seo-form">
      <label>Título SEO <span>{form.title.length}/70 recomendado</span><input maxLength={170} value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></label>
      <label>Descripción SEO <span>{form.description.length}/160 recomendado</span><textarea rows={4} maxLength={500} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></label>
      <label>Título al compartir (opcional)<input maxLength={170} value={form.og_title} onChange={e=>setForm(f=>({...f,og_title:e.target.value}))}/></label>
      <label>Descripción al compartir (opcional)<textarea rows={3} maxLength={500} value={form.og_description} onChange={e=>setForm(f=>({...f,og_description:e.target.value}))}/></label>
      <label>Imagen al compartir (HTTPS)<input type="url" value={form.og_image} placeholder="https://..." onChange={e=>setForm(f=>({...f,og_image:e.target.value}))}/></label>
      <label>Visibilidad en buscadores<select value={form.robots} onChange={e=>setForm(f=>({...f,robots:e.target.value}))}><option value="index,follow">Permitir indexación</option><option value="noindex,follow">No indexar esta URL</option></select></label>
      <label className="ro-seo-switch"><input type="checkbox" checked={form.active} onChange={e=>setForm(f=>({...f,active:e.target.checked}))}/> Publicar metadatos personalizados</label>
      <p className="ro-seo-help">La URL canónica se genera automáticamente y no se modifica desde aquí. Los cambios no alteran el título visible de la ficha ni su traducción.</p>
      {form.robots==='noindex,follow'&&<div className="ro-seo-alert"><AlertTriangle size={16}/> Esta página se marcará como noindex y puede desaparecer de los resultados de búsqueda.</div>}
      {error&&<div role="alert" className="ro-seo-alert">{error}</div>}
     </div>
     <SeoPreview {...effectivePreview} url={routeFor(selectedRow,language)}/>
    </div>
    <div className="ro-seo-dialog-footer"><a href={routeFor(selectedRow,language)} target="_blank" rel="noopener noreferrer"><ExternalLink size={15}/> Ver página pública</a><button className="ro-btn ro-btn-primary" disabled={saving} onClick={save}><Save size={16}/>{saving?'Guardando...':'Guardar cambios'}</button></div>
   </section>
  </div>}
 </section>;
}
