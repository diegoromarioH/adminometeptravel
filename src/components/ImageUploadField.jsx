import React, { useCallback, useRef, useState, useId } from 'react';
import { ImageOff, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { resizeImageFile } from '../utils/resizeImage';
import { uploadPath } from '../lib/uploadPath';
import { normalizeExternalImageUrl,publicImagePreview } from '../utils/externalImageUrl';

const MAX_MB = 8;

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

// Campo de imagen: arrastra o selecciona un archivo, lo sube al bucket de
// Supabase Storage que le corresponde a la tabla, y guarda la URL pública
// resultante como valor del campo. bucket y folder vienen de la config de
// la tabla (field.bucket / table.key).
export default function ImageUploadField({ bucket, folder, value, onChange, allowUrlImport = true, onUploadingChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);
  const importId=useId();
  const [remoteUrl,setRemoteUrl]=useState('');
  const [importing,setImporting]=useState(false);

  const handleFile = useCallback(
    async (file) => {
      if (!file) return false;
      if (!file.type.startsWith('image/')) {
        setError('Solo se permiten imágenes.');
        return false;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        setError(`La imagen pesa más de ${MAX_MB}MB.`);
        return false;
      }
      setError(null);
      setUploading(true);
      onUploadingChange?.(true);
      try {
      const resized = await resizeImageFile(file);
      const path = await uploadPath(folder, slugifyFilename(resized.name));
      const { error: uploadError } = await supabase.storage.from(bucket).upload(path, resized, {
        cacheControl: '604800',
        upsert: false,
      });
      setUploading(false);
      if (uploadError) {
        setError(uploadError.message);
        return false;
      }
      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      onChange(data.publicUrl);
      return true;
      } catch (e) { setError(e.message || 'No se pudo subir la imagen.'); return false; }
      finally { setUploading(false); onUploadingChange?.(false); if (inputRef.current) inputRef.current.value = ''; }
    },
    [bucket, folder, onChange, onUploadingChange]
  );

  async function importUrl(){
    const normalized=normalizeExternalImageUrl(remoteUrl);
    if(normalized.error){setError(normalized.error);return;}
    setError(null);setImporting(true);
    try{
      let blob;
      if(normalized.google){
        const {data,error:remoteError}=await supabase.functions.invoke('import-external-image',{body:{url:normalized.url}});
        if(remoteError){
          let detail=remoteError.message;
          try{const payload=await remoteError.context?.json();detail=payload?.error||detail}catch{}
          throw Error(detail||'No fue posible importar la fotografía.');
        }
        blob=data;
      }else{
        const response=await fetch(normalized.url,{mode:'cors',credentials:'omit'});
        if(!response.ok)throw Error('La URL devolvió un error HTTP '+response.status);
        blob=await response.blob();
      }
      if(!blob?.type?.startsWith('image/'))throw Error('El enlace no contiene una imagen.');
      if(blob.size>MAX_MB*1024*1024)throw Error('La imagen supera el límite de '+MAX_MB+' MB.');
      const ext=blob.type==='image/png'?'png':blob.type==='image/webp'?'webp':'jpg';
      const file=new File([blob],'imagen-importada-'+Date.now()+'.'+ext,{type:blob.type});
      if(await handleFile(file))setRemoteUrl('');
    }catch(e){setError(e?.message||'No se pudo importar la imagen.');}
    finally{setImporting(false);}
  }
  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  }

  return (
    <div>
      {value ? (
        <div className="ro-image-preview">
          <img src={publicImagePreview(value)} alt="Vista previa del archivo" onError={e=>{e.currentTarget.style.display='none'}} />
          <div className="ro-image-preview-actions">
            <button type="button" className="ro-btn ro-btn-ghost" onClick={() => inputRef.current?.click()}>
              <UploadCloud size={14} /> Cambiar
            </button>
            <button type="button" className="ro-btn ro-btn-ghost ro-icon-btn-danger" onClick={() => onChange(null)}>
              <Trash2 size={14} /> Quitar
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`ro-dropzone ${dragOver ? 'ro-dropzone-active' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          {uploading ? (
            <>
              <Loader2 size={22} className="ro-spin" />
              <span>Subiendo…</span>
            </>
          ) : (
            <>
              <UploadCloud size={22} />
              <span>Arrastra una imagen o haz clic para elegirla</span>
              <span className="ro-dropzone-hint">JPG, PNG o WEBP · hasta {MAX_MB}MB</span>
            </>
          )}
        </div>
      )}
      {allowUrlImport && <div className="ro-image-import">
        <label htmlFor={importId}>Importar desde URL de imagen</label>
        <div className="ro-image-import-controls">
          <input id={importId} type="text" className="ro-input" value={remoteUrl}
            placeholder="https://... o enlace directo lh3.googleusercontent.com"
            onChange={e=>setRemoteUrl(e.target.value)}
            onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();void importUrl()}}}
            disabled={uploading||importing}/>
          <button type="button" className="ro-btn ro-btn-ghost" onClick={()=>void importUrl()}
            disabled={uploading||importing||!remoteUrl.trim()}>
            {importing?<Loader2 size={15} className="ro-spin"/>:<UploadCloud size={15}/>}
            {importing?'Importando…':'Importar'}
          </button>
        </div>
        <small>Pega una URL directa o una foto codificada de Google Maps. Solo importa imágenes propias o con permiso. Se guardará en nuestro Storage.</small>
      </div>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="ro-hidden-input"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {error && (
        <div className="ro-field-error">
          <ImageOff size={13} /> {error}
        </div>
      )}
    </div>
  );
}
