import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bold, Italic, Heading2, Heading3, List, ListOrdered, Quote, Eye, Undo2, Redo2, Link2, Image as ImageIcon, Loader2, Eraser } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { resizeImageFile } from '../utils/resizeImage';

function cleanHtml(value) {
  const doc = new DOMParser().parseFromString(String(value || ''), 'text/html');
  const allowed = new Set(['P','DIV','H2','H3','H4','UL','OL','LI','BLOCKQUOTE','STRONG','B','EM','I','BR','HR','A','IMG','FIGURE','FIGCAPTION','PRE','CODE','TABLE','THEAD','TBODY','TR','TH','TD']);
  const blocked = new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH','FORM','TEMPLATE']);
  for (const el of Array.from(doc.body.querySelectorAll('*'))) {
    if (blocked.has(el.tagName)) { el.remove(); continue; }
    if (!allowed.has(el.tagName)) { el.replaceWith(...el.childNodes); continue; }
    for (const attr of Array.from(el.attributes)) {
      if (!((el.tagName==='A' && attr.name==='href') || (el.tagName==='IMG' && ['src','alt','data-ot-size','data-ot-align'].includes(attr.name)))) el.removeAttribute(attr.name);
    }
    if (el.tagName==='IMG') {
      if (!['small','medium','wide','full'].includes(el.getAttribute('data-ot-size'))) el.removeAttribute('data-ot-size');
      if (!['left','center','right'].includes(el.getAttribute('data-ot-align'))) el.removeAttribute('data-ot-align');
    }
    for (const key of ['href','src']) if (el.hasAttribute(key)) {
      try { const u = new URL(el.getAttribute(key), location.origin); if (!(key==='src'?['https:']:['https:','http:','mailto:']).includes(u.protocol)) el.removeAttribute(key); }
      catch { el.removeAttribute(key); }
    }
  }
  return doc.body.innerHTML;
}

function slugifyFilename(name) {
  const dot = name.lastIndexOf('.');
  const base = dot > -1 ? name.slice(0, dot) : name;
  const ext = dot > -1 ? name.slice(dot + 1).toLowerCase() : 'jpg';
  const clean = base
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);
  return `${clean || 'imagen'}.${ext}`;
}

// Editor de texto enriquecido basado en contentEditable + document.execCommand.
// No depende de ninguna librería externa (nada que instalar). Guarda y
// recibe HTML directamente — coincide con lo que espera la columna
// content_html en blog_posts. El botón de imagen sube el archivo al mismo
// bucket de Storage que usa el resto del panel (bucket "blog") e inserta la
// imagen en el punto del cursor.
export default function RichTextField({ field, value, onChange }) {
  const ref = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [preview,setPreview]=useState(false);
  const [selectedImage,setSelectedImage]=useState(null);
  const [imageSettings,setImageSettings]=useState({size:'wide',align:'center',alt:''});
  const [snapshot,setSnapshot]=useState(value||'');
  const selection=useRef(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== (value || '')) {
      ref.current.innerHTML = cleanHtml(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sync = useCallback(() => {
    if (ref.current) { const html=cleanHtml(ref.current.innerHTML); setSnapshot(html); onChange(html); }
  }, [onChange]);

  function chooseImage(img) {
    if (!img || !ref.current?.contains(img)) return;
    setSelectedImage(img);
    setImageSettings({
      size: img.getAttribute('data-ot-size') || 'wide',
      align: img.getAttribute('data-ot-align') || 'center',
      alt: img.getAttribute('alt') || '',
    });
  }
  function changeImage(key,value) {
    if (!selectedImage || !ref.current?.contains(selectedImage)) return;
    if(key==='size') selectedImage.setAttribute('data-ot-size',value);
    if(key==='align') selectedImage.setAttribute('data-ot-align',value);
    if(key==='alt') selectedImage.setAttribute('alt',value);
    setImageSettings(prev=>({...prev,[key]:value}));
    sync();
  }

  function exec(cmd, arg) {
    ref.current?.focus();
    if(selection.current && ref.current?.contains(selection.current.commonAncestorContainer)){const s=window.getSelection();s.removeAllRanges();s.addRange(selection.current);}
    document.execCommand(cmd, false, arg);
    sync();
  }

  function addLink() {
    const url = window.prompt('Enlace (https://...)');
    if (!url) return;
    try { if(!['https:','http:','mailto:'].includes(new URL(url).protocol)) throw Error(); } catch { window.alert('Introduce un enlace válido.'); return; }
    exec('createLink', url);
  }

  async function addImage(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    setUploading(true);
    const bucket = field.bucket || 'blog';
    try {
    const resized = await resizeImageFile(file);
    const path = `content/${Date.now()}-${slugifyFilename(resized.name)}`;
    const { error } = await supabase.storage.from(bucket).upload(path, resized, { cacheControl: '604800', upsert: false });
    setUploading(false);
    if (error) {
      window.alert('No se pudo subir la imagen: ' + error.message);
      return;
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    exec('insertImage', data.publicUrl);
    const uploaded=[...ref.current.querySelectorAll('img')].find(img=>img.src===data.publicUrl && !img.hasAttribute('data-ot-size'));
    if(uploaded){uploaded.setAttribute('data-ot-size','wide');uploaded.setAttribute('data-ot-align','center');chooseImage(uploaded);sync();}
    } catch(error) { window.alert('No se pudo subir la imagen: '+error.message); } finally { setUploading(false); }
  }

  return (
    <div className="ro-richtext">
      <div className="ro-richtext-toolbar" onMouseDown={e=>{if(e.target.closest("button"))e.preventDefault()}}>
        <button type="button" onClick={() => exec('bold')} title="Negrita"><Bold size={15} /></button>
        <button type="button" onClick={() => exec('italic')} title="Cursiva"><Italic size={15} /></button>
        <button type="button" onClick={() => exec('formatBlock', 'H2')} title="Título grande"><Heading2 size={15} /></button>
        <button type="button" onClick={() => exec('formatBlock', 'H3')} title="Título mediano"><Heading3 size={15} /></button>
        <button type="button" onClick={() => exec('insertUnorderedList')} title="Lista"><List size={15} /></button>
        <button type="button" onClick={()=>exec('insertOrderedList')} title="Lista numerada" aria-label="Lista numerada"><ListOrdered size={15}/></button>
        <button type="button" onClick={()=>exec('formatBlock','BLOCKQUOTE')} title="Cita" aria-label="Cita"><Quote size={15}/></button>
        <button type="button" onClick={()=>exec('undo')} title="Deshacer" aria-label="Deshacer"><Undo2 size={15}/></button>
        <button type="button" onClick={()=>exec('redo')} title="Rehacer" aria-label="Rehacer"><Redo2 size={15}/></button>
        <button type="button" onClick={addLink} title="Insertar enlace"><Link2 size={15} /></button>
        <label className="ro-richtext-imgbtn" title="Insertar imagen">
          {uploading ? <Loader2 size={15} className="ro-spin" /> : <ImageIcon size={15} />}
          <input type="file" accept="image/*" className="ro-hidden-input" onChange={addImage} disabled={uploading} />
        </label>
        <button type="button" onClick={() => exec('removeFormat')} title="Quitar formato"><Eraser size={15} /></button>
      </div>
      {selectedImage&&<div className="ro-article-image-tools" role="group" aria-label="Opciones de imagen seleccionada">
        <div className="ro-article-image-tools-head"><strong>Imagen seleccionada</strong><button type="button" className="ro-btn ro-btn-ghost" onClick={()=>setSelectedImage(null)}>Cerrar</button></div>
        <div className="ro-article-image-tools-row"><span>Tamaño</span>{[['small','Pequeña'],['medium','Mediana'],['wide','Grande'],['full','Ancho completo']].map(([key,label])=><button type="button" key={key} className={'ro-btn '+(imageSettings.size===key?'ro-btn-primary':'ro-btn-ghost')} aria-pressed={imageSettings.size===key} onClick={()=>changeImage('size',key)}>{label}</button>)}</div>
        <div className="ro-article-image-tools-row"><span>Posición</span>{[['left','Izquierda'],['center','Centro'],['right','Derecha']].map(([key,label])=><button type="button" key={key} className={'ro-btn '+(imageSettings.align===key?'ro-btn-primary':'ro-btn-ghost')} aria-pressed={imageSettings.align===key} onClick={()=>changeImage('align',key)}>{label}</button>)}</div>
        <label className="ro-article-image-alt">Descripción accesible (texto alternativo)<input className="ro-input" value={imageSettings.alt} maxLength={250} onChange={e=>changeImage('alt',e.target.value)} placeholder="Describe lo que aparece en la fotografía"/></label>
        <small>Haz clic sobre cualquier imagen del artículo para editar sus opciones. En celulares las imágenes nunca se salen de la pantalla.</small>
      </div>}
      <div
        ref={ref}
        className="ro-richtext-body"
        role="textbox"
        aria-label="Contenido del artículo"
        aria-multiline="true"
        onClick={e=>{if(e.target.tagName==='IMG')chooseImage(e.target);else if(selectedImage)setSelectedImage(null)}}
        onMouseUp={()=>{const s=window.getSelection();if(s.rangeCount)selection.current=s.getRangeAt(0).cloneRange()}}
        onKeyUp={()=>{const s=window.getSelection();if(s.rangeCount)selection.current=s.getRangeAt(0).cloneRange()}}
        onPaste={e=>{e.preventDefault();document.execCommand("insertText",false,e.clipboardData.getData("text/plain"));sync();}}
        contentEditable
        suppressContentEditableWarning
        onInput={sync}
        onBlur={sync}
        data-placeholder="Escribe el contenido del artículo…"
      />
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:10,gap:8}}><small>{new DOMParser().parseFromString(snapshot,"text/html").body.textContent.trim().split(/\s+/).filter(Boolean).length} palabras</small><button type="button" className="ro-btn ro-btn-ghost" onClick={()=>{sync();setPreview(v=>!v)}}><Eye size={15}/> {preview?"Cerrar vista previa":"Vista previa"}</button></div>
      {preview&&<div className="ro-richtext-body" style={{background:"#F8F7F2",color:"#062C20",overflowWrap:"anywhere"}} dangerouslySetInnerHTML={{__html:cleanHtml(snapshot)}}/>}
    </div>
  );
}