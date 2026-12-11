import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Check, Clock3, ExternalLink, Eye, FileText, Globe, Image as ImageIcon, Loader2, Save, Search, Star, Trash2, X } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import RichTextField from './RichTextField';
import ImageUploadField from './ImageUploadField';

const SITE = 'https://ometepetravel.com';
const STATUSES = { draft: 'Borrador', published: 'Publicado', archived: 'Archivado' };
const empty = () => ({ title:'', slug:'', excerpt:'', content_html:'', cover_image_url:'', category_id:null, author_name:'Ometepe Travel', status:'draft', published_at:null, reading_minutes:null, featured:false, metadata:{} });
const slugify = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const wordsIn = value => (String(value || '').replace(/<[^>]*>/g,' ').trim().match(/\S+/g) || []).length;
const safeMeta = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
function articleLink(slug,lang='es'){return SITE+'/'+(lang==='es'?'':lang+'/')+'blog/'+encodeURIComponent(slug || '');}
function makePreviewHtml(html) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  const allowed = new Set(['P','DIV','H2','H3','H4','UL','OL','LI','BLOCKQUOTE','STRONG','B','EM','I','BR','HR','A','IMG','FIGURE','FIGCAPTION','PRE','CODE']);
  const forbidden = new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH','FORM','TEMPLATE']);
  for(const el of Array.from(doc.body.querySelectorAll('*'))){
    if(forbidden.has(el.tagName)){el.remove();continue;}
    if(!allowed.has(el.tagName)){el.replaceWith(...el.childNodes);continue;}
    for(const attr of Array.from(el.attributes)){
      if(!((el.tagName==='A' && attr.name==='href') || (el.tagName==='IMG' && ['src','alt','data-ot-size','data-ot-align'].includes(attr.name))))el.removeAttribute(attr.name);
    }
    if(el.tagName==='IMG'){
      if(!['small','medium','wide','full'].includes(el.getAttribute('data-ot-size')))el.removeAttribute('data-ot-size');
      if(!['left','center','right'].includes(el.getAttribute('data-ot-align')))el.removeAttribute('data-ot-align');
    }
    const key=el.tagName==='IMG'?'src':el.tagName==='A'?'href':null;
    if(key && el.hasAttribute(key)){
      try{const url=new URL(el.getAttribute(key),location.origin);if(!(key==='src'?['https:']:['https:','http:','mailto:']).includes(url.protocol))el.removeAttribute(key);}
      catch{el.removeAttribute(key);}
    }
  }
  return doc.body.innerHTML;
}
export default function BlogEditor(){
  const navigate = useNavigate();
  const [translationStatus,setTranslationStatus]=useState({});
  const [rows,setRows]=useState([]);
  const [cats,setCats]=useState([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('all');
  const [editing,setEditing]=useState(null); // null = listing; record without id = new
  const [saved,setSaved]=useState('');
  const [dirty,setDirty]=useState(false);
  const [error,setError]=useState('');
  const [view,setView]=useState('write');
  const [seoOpen,setSeoOpen]=useState(false);
  const [deleteTarget,setDeleteTarget]=useState(null);
  async function load(){
    setLoading(true);setError('');
    const [posts,categories]=await Promise.all([
      supabase.from('blog_posts').select('*').order('created_at',{ascending:false}),
      supabase.from('blog_categories').select('id,name,active').order('sort_order',{ascending:true})
    ]);
    if(posts.error)setError('No se pudieron cargar los artículos: '+posts.error.message);
    else setRows(posts.data || []);
    if(categories.error)setError(prev=>prev || 'No se pudieron cargar las categorías: '+categories.error.message);
    else setCats(categories.data || []);
    setLoading(false);
  }
  useEffect(()=>{load()},[]);
  useEffect(()=>{
    if(!editing?.id){setTranslationStatus({});return;}
    let cancelled=false;
    supabase.from('content_translations').select('lang,active').eq('entity_type','blog_posts').eq('entity_id',editing.id).then(({data})=>{
      if(!cancelled)setTranslationStatus(Object.fromEntries((data||[]).map(x=>[x.lang,x.active?'published':'draft'])));
    });
    return ()=>{cancelled=true;};
  },[editing?.id]);
  const visible=useMemo(()=>rows.filter(p=>(filter==='all'||p.status===filter)&&[p.title,p.excerpt,p.slug].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[rows,filter,query]);
  const wordCount=editing?wordsIn(editing.content_html):0;
  const readingMinutes=Math.max(1,Math.ceil(wordCount/210));
  function update(key,value){setEditing(prev=>({...prev,[key]:value}));setDirty(true);setSaved('');}
  function metaUpdate(key,value){setEditing(prev=>({...prev,metadata:{...safeMeta(prev.metadata),[key]:value}}));setDirty(true);setSaved('');}
  function open(record){
    if(dirty&&!window.confirm('Hay cambios sin guardar. ¿Descartarlos?'))return;
    setEditing(record?{...record,metadata:safeMeta(record.metadata)}:empty());
    setDirty(false);setSaved('');setError('');setView('write');setSeoOpen(false);
  }
  function close(){if(dirty&&!window.confirm('Hay cambios sin guardar. ¿Salir sin guardar?'))return;setEditing(null);setDirty(false);setError('');}
  async function save(asStatus){
    if(!editing||busy)return;
    const title=editing.title?.trim();
    const slug=slugify(editing.slug||title);
    if(!title){setError('Escribe el título del artículo.');return;}
    if(!slug){setError('El artículo necesita una dirección URL válida.');return;}
    const status=asStatus || editing.status || 'draft';
    if(status==='published' && !String(editing.content_html||'').replace(/<[^>]*>/g,'').trim()){
      setError('Escribe el contenido antes de publicar.');return;
    }
    const duplicate=rows.find(p=>p.slug===slug && p.id!==editing.id);
    if(duplicate){setError('Ya existe un artículo con esa dirección URL. Cambia el slug.');return;}
    const payload={
      title,slug,excerpt:editing.excerpt||'',content_html:editing.content_html||'',
      cover_image_url:editing.cover_image_url||null,category_id:editing.category_id||null,
      author_name:editing.author_name||'Ometepe Travel',
      status,featured:!!editing.featured,
      reading_minutes:Number(editing.reading_minutes)||readingMinutes,
      published_at:status==='published'?(editing.published_at||new Date().toISOString()):(editing.published_at||null),
      metadata:safeMeta(editing.metadata)
    };
    setBusy(true);setError('');
    const result=editing.id
      ?await supabase.from('blog_posts').update(payload).eq('id',editing.id).select().single()
      :await supabase.from('blog_posts').insert(payload).select().single();
    setBusy(false);
    if(result.error){setError('No se pudo guardar: '+result.error.message);return;}
    setEditing({...result.data,metadata:safeMeta(result.data.metadata)});
    setRows(prev=>[result.data,...prev.filter(x=>x.id!==result.data.id)]);
    setDirty(false);setSaved(status==='published'?'Artículo publicado correctamente.':'Cambios guardados.');
  }
  async function remove(){
    if(!deleteTarget||busy)return;
    setBusy(true);setError('');
    const {error:deletionError}=await supabase.from('blog_posts').delete().eq('id',deleteTarget.id);
    setBusy(false);
    if(deletionError){setError('No se pudo eliminar: '+deletionError.message);setDeleteTarget(null);return;}
    setRows(prev=>prev.filter(p=>p.id!==deleteTarget.id));
    setDeleteTarget(null);setEditing(null);setDirty(false);
  }
  if(loading)return <div className="ro-panel" style={{padding:30}}><Loader2 size={19} className="ro-spin"/> Cargando artículos…</div>;
  if(!editing)return <div className="ot-editor-list">
    <div className="ot-editor-head"><div><p className="ot-editor-kicker">CENTRO EDITORIAL</p><h2>Artículos del blog</h2><p>Crea historias, consejos y guías para los viajeros de Ometepe.</p></div><button className="ro-btn ro-btn-primary" onClick={()=>open()}><FileText size={17}/> Nuevo artículo</button></div>
    {error&&<div className="ro-alert" role="alert">{error}</div>}
    <div className="ot-editor-search"><Search size={17}/><input aria-label="Buscar artículos" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar por título, resumen o URL…"/></div>
    <div className="ot-editor-filter" aria-label="Filtrar artículos">{[['all','Todos'],['draft','Borradores'],['published','Publicados'],['archived','Archivados']].map(([key,label])=><button key={key} className={'ro-btn '+(filter===key?'ro-btn-primary':'ro-btn-ghost')} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{label} ({key==='all'?rows.length:rows.filter(p=>p.status===key).length})</button>)}</div>
    {!visible.length?<div className="ot-editor-empty"><BookOpen size={35}/><h3>{rows.length?'No hay artículos con esos filtros':'Tu historia comienza aquí'}</h3><p>{rows.length?'Prueba otro filtro o búsqueda.':'Crea el primer artículo de Ometepe Travel.'}</p></div>:<div className="ot-editor-rows">{visible.map(p=><article key={p.id} className="ot-editor-row">
      {p.cover_image_url?<img src={p.cover_image_url} alt="" loading="lazy"/>:<div className="ot-editor-noimage"><ImageIcon/></div>}
      <div className="ot-editor-row-text"><span className={'ot-editor-status '+(p.status||'draft')}>{STATUSES[p.status]||p.status}</span>{p.featured&&<Star size={14} fill="currentColor" aria-label="Destacado"/>}<h3>{p.title||'Sin título'}</h3><p>{p.excerpt||'Sin resumen'}</p><small>{p.published_at?new Date(p.published_at).toLocaleDateString('es-NI'):'Sin fecha de publicación'}</small></div>
      <div className="ot-editor-row-actions"><button className="ro-btn ro-btn-primary" onClick={()=>open(p)}>Editar</button>{p.status==='published'&&<a className="ro-btn ro-btn-ghost" target="_blank" rel="noopener noreferrer" href={articleLink(p.slug)} aria-label={'Abrir '+p.title}><ExternalLink size={16}/></a>}<button className="ro-btn ro-btn-ghost" onClick={()=>setDeleteTarget(p)} title="Eliminar artículo" aria-label={'Eliminar '+p.title}><Trash2 size={16}/></button></div>
    </article>)}</div>}
    {deleteTarget&&<div className="ro-modal-overlay"><div className="ro-modal ro-modal-sm" role="dialog" aria-modal="true"><div className="ro-modal-header"><h3>Eliminar artículo</h3><button className="ro-icon-btn" onClick={()=>setDeleteTarget(null)} aria-label="Cerrar"><X/></button></div><div className="ro-modal-body"><p>¿Eliminar definitivamente «{deleteTarget.title}»? Esta acción no se puede deshacer. También puedes archivarlo desde el editor.</p></div><div className="ro-modal-footer"><button className="ro-btn ro-btn-ghost" onClick={()=>setDeleteTarget(null)}>Cancelar</button><button disabled={busy} className="ro-btn ro-btn-danger" onClick={remove}>{busy?'Eliminando…':'Eliminar'}</button></div></div></div>}
  </div>;
  const seo=safeMeta(editing.metadata);
  const seoTitle=seo.seo_title||editing.title||'';
  const seoDescription=seo.seo_description||editing.excerpt||'';
  return <div className="ot-editor">
    <div className="ot-editor-top"><button className="ro-btn ro-btn-ghost" onClick={close}><ArrowLeft size={17}/> Artículos</button><div className="ot-editor-top-actions"><span className="ot-editor-dirty">{busy?'Guardando…':dirty?'Cambios sin guardar':saved||STATUSES[editing.status]||'Nuevo artículo'}</span><button disabled={busy} className="ro-btn ro-btn-ghost" onClick={()=>save('draft')}><Save size={16}/> Guardar borrador</button><button disabled={busy} className="ro-btn ro-btn-primary" onClick={()=>save('published')}><Globe size={16}/> {editing.status==='published'?'Guardar publicación':'Publicar'}</button></div></div>
    {error&&<div className="ro-alert" role="alert">{error}</div>}
    <div className="ot-editor-layout"><main className="ot-editor-main">
      <p className="ot-editor-kicker">{editing.id?'EDITAR ARTÍCULO':'NUEVO ARTÍCULO'}</p>
      <label className="ot-editor-field">Título del artículo<input className="ot-editor-title" value={editing.title||''} onChange={e=>update('title',e.target.value)} placeholder="Ej. Qué hacer en Ometepe: guía completa"/></label>
      <label className="ot-editor-field">Resumen / introducción<textarea className="ro-input" rows={3} maxLength={500} value={editing.excerpt||''} onChange={e=>update('excerpt',e.target.value)} placeholder="Un resumen atractivo que aparecerá en las tarjetas del blog…"/></label>
      <div className="ot-editor-tabs"><button className={view==='write'?'active':''} onClick={()=>setView('write')}><FileText size={17}/> Escribir</button><button className={view==='preview'?'active':''} onClick={()=>setView('preview')}><Eye size={17}/> Vista previa</button></div>
      {view==='write'?<RichTextField field={{bucket:'blog'}} value={editing.content_html||''} onChange={value=>{if(value!==editing.content_html)update('content_html',value);}}/>:<article className="ot-editor-preview"><small>{cats.find(c=>c.id===editing.category_id)?.name||'Blog'} · {editing.author_name||'Ometepe Travel'}</small><h1>{editing.title||'Título del artículo'}</h1><p>{editing.excerpt}</p>{editing.cover_image_url&&<img className="ot-editor-preview-cover" src={editing.cover_image_url} alt={editing.title}/>}<div className="ot-editor-article-body" dangerouslySetInnerHTML={{__html:makePreviewHtml(editing.content_html)}}/></article>}
      <div className="ot-editor-stats"><Clock3 size={16}/> {wordCount} palabras · {readingMinutes} min de lectura</div>
      <section className="ot-editor-seo"><button className="ot-editor-section-toggle" onClick={()=>setSeoOpen(x=>!x)} aria-expanded={seoOpen}><span><Globe size={18}/> SEO y resultados de búsqueda</span><span>{seoOpen?'Ocultar':'Configurar'}</span></button>{seoOpen&&<div className="ot-editor-seo-body">
        <label className="ot-editor-field">Dirección URL<input className="ro-input" value={editing.slug||''} onChange={e=>update('slug',e.target.value)} placeholder={slugify(editing.title)||'mi-articulo'}/><small>{articleLink(slugify(editing.slug||editing.title))}</small></label>
        <label className="ot-editor-field">Título para buscadores<input className="ro-input" maxLength={100} value={seo.seo_title||''} onChange={e=>metaUpdate('seo_title',e.target.value)} placeholder={editing.title||'Título SEO'}/><small>{seoTitle.length} caracteres · recomendado alrededor de 50–60</small></label>
        <label className="ot-editor-field">Descripción para buscadores<textarea className="ro-input" rows={3} maxLength={320} value={seo.seo_description||''} onChange={e=>metaUpdate('seo_description',e.target.value)} placeholder={editing.excerpt||'Descripción para Google'}/><small>{seoDescription.length} caracteres · recomendado alrededor de 140–160</small></label>
        <div className="ot-editor-google"><small>ometepetravel.com › blog › {slugify(editing.slug||editing.title)}</small><strong>{seoTitle||'Título del artículo'}</strong><p>{seoDescription||'Aquí aparecerá el resumen del artículo.'}</p></div>
        <small>Estos campos se conservan en metadata. La conexión de metadatos específicos con la página pública requiere validación adicional.</small>
      </div>}</section>
    </main><aside className="ot-editor-sidebar">
      <section className="ot-editor-side-card"><h3>Publicación</h3><label className="ot-editor-field">Estado<select className="ro-input" value={editing.status||'draft'} onChange={e=>update('status',e.target.value)}><option value="draft">Borrador</option><option value="published">Publicado</option><option value="archived">Archivado</option></select></label><label className="ot-editor-check"><input type="checkbox" checked={!!editing.featured} onChange={e=>update('featured',e.target.checked)}/><Star size={16}/> Destacar en el blog</label>{editing.id&&editing.status==='published'&&<a className="ro-btn ro-btn-ghost" href={articleLink(editing.slug)} target="_blank" rel="noopener noreferrer"><ExternalLink size={15}/> Ver artículo publicado</a>}<button className="ro-btn ro-btn-primary" disabled={busy} onClick={()=>save(editing.status||'draft')}><Check size={15}/> Guardar cambios</button></section>
      <section className="ot-editor-side-card"><h3><Globe size={17} style={{verticalAlign:'middle'}}/> Idiomas del artículo</h3>
        <p style={{margin:0,fontSize:13,color:'var(--ro-text-dim)'}}>El español es el original. Las versiones en inglés y alemán se publican por separado después de revisarlas.</p>
        {[['es','Español (original)'],['en','English'],['de','Deutsch']].map(([lang,label])=><div key={lang} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}>
          <span style={{fontSize:13,fontWeight:700}}>{label}</span>
          <span className={'ot-editor-status '+(lang==='es'?'published':translationStatus[lang]||'draft')}>{lang==='es'?'Original':translationStatus[lang]==='published'?'Publicada':translationStatus[lang]==='draft'?'Borrador':'Pendiente'}</span>
        </div>)}
        <button type="button" className="ro-btn ro-btn-ghost" disabled={!editing.id || dirty} onClick={()=>navigate('/marketing/translations?type=blog_posts&entity='+encodeURIComponent(editing.id)+'&lang=en')}>Traducir al inglés</button>
        <button type="button" className="ro-btn ro-btn-ghost" disabled={!editing.id || dirty} onClick={()=>navigate('/marketing/translations?type=blog_posts&entity='+encodeURIComponent(editing.id)+'&lang=de')}>Traducir al alemán</button>
        {!editing.id&&<small>Guarda el artículo primero para habilitar sus traducciones.</small>}
        {dirty&&editing.id&&<small>Guarda los cambios antes de abrir el traductor.</small>}
      </section>
      <section className="ot-editor-side-card"><h3>Imagen de portada</h3><ImageUploadField bucket="blog" folder="blog_posts" value={editing.cover_image_url} onChange={value=>update('cover_image_url',value)}/></section>
      <section className="ot-editor-side-card"><h3>Detalles</h3><label className="ot-editor-field">Categoría<select className="ro-input" value={editing.category_id||''} onChange={e=>update('category_id',e.target.value||null)}><option value="">Sin categoría</option>{cats.filter(c=>c.active||c.id===editing.category_id).map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label><label className="ot-editor-field">Autor<input className="ro-input" value={editing.author_name||''} onChange={e=>update('author_name',e.target.value)} /></label><label className="ot-editor-field">Minutos de lectura<input className="ro-input" type="number" min="1" value={editing.reading_minutes??''} onChange={e=>update('reading_minutes',e.target.value===''?null:Number(e.target.value))} placeholder={'Automático: '+readingMinutes}/></label></section>
    </aside></div>
  </div>;
}
