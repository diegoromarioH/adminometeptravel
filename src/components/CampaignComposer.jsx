import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send, X, Eye } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { defaultNewsletter, newsletterPresets, renderNewsletterEmail } from './newsletterTemplate';
import ImageUploadField from './ImageUploadField';

export default function CampaignComposer({ segment, segmentLabel, onClose, onToast }) {
  const [mode,setMode]=useState('editorial');
  const [draft,setDraft]=useState({...defaultNewsletter,cards:defaultNewsletter.cards.map(x=>({...x}))});
  const [presetKey,setPresetKey]=useState('editorial');
  const [plain,setPlain]=useState('');
  const [preview,setPreview]=useState(true);
  const [sending,setSending]=useState(false);
  const [testRecipient,setTestRecipient]=useState('');
  const [uploadStates,setUploadStates]=useState({});
  const uploading=Object.values(uploadStates).some(Boolean);
  const setUpload=(key,status)=>setUploadStates(prev=>({...prev,[key]:status}));
  const [result,setResult]=useState(null);
  const recipients=segment.filter(r=>r.active!==false&&r.email);
  const set=(key,value)=>setDraft(prev=>({...prev,[key]:value}));
  const setCard=(i,key,value)=>setDraft(prev=>({...prev,cards:prev.cards.map((c,j)=>j===i?{...c,[key]:value}:c)}));
  function applyPreset(key){
    const preset=newsletterPresets[key]||defaultNewsletter;
    setPresetKey(key);
    setMode('editorial');
    setDraft({...preset,cards:(preset.cards||[]).map(card=>({...card}))});
    setResult(null);
  }
  const html=mode==='editorial'?renderNewsletterEmail(draft):('<div style="font-family:Arial,sans-serif;background:#FFFFFF;color:#062C20;padding:24px;line-height:1.7">'+plain.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])).replace(/\n/g,'<br>')+'</div>');
  async function send(){
    if(uploading)return;
    if(!window.confirm('¿Enviar esta campaña a '+recipients.length+' suscriptores activos?'))return;
    setSending(true);setResult(null);
    try{
      const {data,error}=await supabase.functions.invoke('send-campaign',{body:{subject:draft.subject,html,recipients:recipients.map(r=>({email:r.email,name:r.name||''}))}});
      if(error)throw error;
      if(data?.error)throw new Error(data.error);
      const sent=Number(data?.sent||0),failed=Number(data?.failed||0);
      const ok=sent>0&&failed===0;
      setResult({ok,message:failed?('Aceptados: '+sent+'. Fallidos: '+failed+'. '+(data?.errors||[]).join('; ')):'Resend aceptó '+sent+' correos. La entrega final depende de cada proveedor.'});
      onToast?.({type:ok?'success':'error',msg:ok?'Campaña aceptada por Resend.':'Revisa los resultados de la campaña.'});
    }catch(err){setResult({ok:false,message:err.message||'No se pudo enviar la campaña.'});}
    finally{setSending(false);}
  }
  async function sendTest(){
    const recipient=testRecipient.trim();
    if(!/^\S+@\S+\.\S+$/.test(recipient)){setResult({ok:false,message:'Escribe un correo válido para enviar la prueba.'});return;}
    if(!window.confirm('¿Enviar una prueba de este correo a '+recipient+'?'))return;
    setSending(true);setResult(null);
    try{
      const {data,error}=await supabase.functions.invoke('send-manual-email',{body:{kind:'test',id:crypto.randomUUID(),recipient,subject:draft.subject,body:draft.heroText||'Vista previa del correo especial de Ometepe Travel.',html}});
      if(error||!data?.accepted)throw error||new Error(data?.error||'No se confirmó el envío de la prueba.');
      setResult({ok:true,message:'Prueba aceptada por Resend para '+recipient+'. Revisa también Promociones o Spam.'});
    }catch(err){setResult({ok:false,message:err.message||'No se pudo enviar la prueba.'});}
    finally{setSending(false);}
  }
  const field=(label,key,placeholder='',rows=0)=><label className="ro-field" key={key}><span>{label}</span>{rows?<textarea className="ro-input" rows={rows} value={draft[key]||''} onChange={e=>set(key,e.target.value)} placeholder={placeholder}/>:<input className="ro-input" value={draft[key]||''} onChange={e=>set(key,e.target.value)} placeholder={placeholder}/>}</label>;
  return <div className="ro-modal-overlay" onMouseDown={e=>{if(e.target===e.currentTarget&&!sending)onClose()}}>
    <div className="ro-modal ro-campaign-modal" style={{width:'min(1200px,96vw)',maxWidth:'1200px',maxHeight:'94vh'}} role="dialog" aria-modal="true" aria-label="Redactar correo">
      <div className="ro-modal-header"><div><h3 style={{margin:0}}>Crear correo especial</h3><small>Mensaje visual · Ometepe Travel</small></div><button className="ro-icon-btn" onClick={onClose} disabled={sending} aria-label="Cerrar"><X size={18}/></button></div>
      <div className="ro-modal-body" style={{overflow:'auto'}}>
        <div className="ro-campaign-target">Destinatarios activos: <b>{recipients.length}</b> · {segmentLabel}</div>
        <div className="ro-field"><label>Asunto</label><input className="ro-input" maxLength={160} value={draft.subject} onChange={e=>set('subject',e.target.value)}/></div>
        <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',margin:'14px 0'}}>
          <label className="ro-field" style={{margin:0,minWidth:'min(330px,100%)'}}>
            <span>Usar plantilla base</span>
            <select className="ro-input" value={presetKey} onChange={e=>applyPreset(e.target.value)} disabled={sending}>
              <option value="editorial">Correo editorial</option>
              <option value="newYear">Año Nuevo</option>
              <option value="specialBoatSchedule">Horario especial de embarcaciones</option>
              <option value="departuresSuspended">Zarpes suspendidos</option>
              <option value="departuresResumed">Reanudación de zarpes</option>
            </select>
          </label>
          <button className={'ro-btn '+(mode==='editorial'?'ro-btn-primary':'ro-btn-ghost')} onClick={()=>setMode('editorial')}>Editar diseño</button>
          <button className={'ro-btn '+(mode==='plain'?'ro-btn-primary':'ro-btn-ghost')} onClick={()=>setMode('plain')}>Texto sencillo</button>
          <button className="ro-btn ro-btn-ghost" onClick={()=>setPreview(v=>!v)}><Eye size={15}/>{preview?'Ocultar vista previa':'Ver vista previa'}</button>
        </div>
        <div className="ot-campaign-composer">
          <div style={{display:'grid',gap:16,minWidth:0}}>
          {mode==='editorial'?<>
            {field('Texto de vista previa del correo','preheader')}
            <h4 style={{margin:'8px 0 0'}}>Portada</h4>
            <div className="ro-field"><span>Imagen de portada</span><ImageUploadField bucket="media" folder="newsletters" value={draft.heroImage} onChange={url=>set('heroImage',url||'')} allowUrlImport={false} onUploadingChange={status=>setUpload('hero',status)}/></div>
            {field('Título principal','heroTitle')}
            {field('Mensaje de bienvenida / introducción','heroText','',4)}
            {field('Texto del botón','heroButton')}
            {field('Enlace del botón','heroUrl')}
            <h4 style={{margin:'8px 0 0'}}>Recomendaciones</h4>
            {field('Título de la sección','sectionTitle')}
            {draft.cards.map((card,i)=><fieldset key={i} style={{border:'1px solid var(--ro-border)',borderRadius:12,display:'grid',gap:10,padding:14,minWidth:0}}><legend>Tarjeta {i+1}</legend>{[['Título','title'],['Descripción','text']].map(([label,key])=><label className="ro-field" key={key}><span>{label}</span><input className="ro-input" value={card[key]||''} onChange={e=>setCard(i,key,e.target.value)}/></label>)}<div className="ro-field"><span>Fotografía de la tarjeta</span><ImageUploadField bucket="media" folder="newsletters" value={card.image} onChange={url=>setCard(i,'image',url||'')} allowUrlImport={false} onUploadingChange={status=>setUpload('card-'+i,status)}/></div><label className="ro-field"><span>Enlace de la tarjeta</span><input className="ro-input" value={card.url||''} onChange={e=>setCard(i,'url',e.target.value)}/></label></fieldset>)}
            <h4 style={{margin:'8px 0 0'}}>{presetKey==='newYear'?'Cierre del año':'Blog y cierre'}</h4>
            {field(presetKey==='newYear'?'Título del cierre':'Título del blog','blogTitle')}
            {field(presetKey==='newYear'?'Mensaje de cierre':'Descripción del blog','blogText','',3)}
            {presetKey!=='newYear'&&field('Enlace al blog','blogUrl')}
            {field('Mensaje final','footerText')}
          </>:<label className="ro-field"><span>Mensaje</span><textarea className="ro-input" value={plain} onChange={e=>setPlain(e.target.value)} rows={14} placeholder="¡Hola, viajero! 🌿"/></label>}
          </div>
          {preview&&<div className="ot-campaign-preview-wrap"><div style={{fontWeight:800,marginBottom:12}}>Vista previa del correo</div><iframe title="Vista previa del correo" srcDoc={html} sandbox="" style={{width:'100%',height:700,border:'1px solid var(--ro-border)',borderRadius:15,background:'#F8F7F2'}}/></div>}
        </div>
        {result&&<div className={result.ok?'ro-campaign-ok':'ro-alert'} role="status">{result.ok?<CheckCircle2 size={16}/>:<AlertCircle size={16}/>} {result.message}</div>}
      </div>
      <div className="ro-modal-footer" style={{flexWrap:'wrap'}}><div style={{display:'flex',gap:8,alignItems:'center',flex:'1 1 360px',minWidth:260}}><input className="ro-input" type="email" value={testRecipient} onChange={e=>setTestRecipient(e.target.value)} placeholder="correo para prueba" aria-label="Correo destinatario de la prueba"/><button className="ro-btn ro-btn-ghost" disabled={sending||uploading||!draft.subject.trim()||!testRecipient.trim()||(mode==='plain'&&!plain.trim())} onClick={sendTest}>Enviar prueba</button></div><button className="ro-btn ro-btn-ghost" disabled={sending} onClick={onClose}>Cerrar</button><button className="ro-btn ro-btn-primary" disabled={sending||uploading||!draft.subject.trim()||!recipients.length||(mode==='plain'&&!plain.trim())} onClick={send}>{sending?<Loader2 size={16} className="ro-spin"/>:<Send size={16}/>} {sending?'Enviando…':uploading?'Subiendo imágenes…':'Enviar campaña'}</button></div>
    </div>
  </div>;
}
