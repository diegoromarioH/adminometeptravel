import React, {useState} from 'react';
import { FIELD } from '../lib/fieldTypes';
import JsonField from './JsonField';
import ImageUploadField from './ImageUploadField';
import GalleryUploadField from './GalleryUploadField';
import AmenitiesChecklistField from './AmenitiesChecklistField';
import PolicyField from './PolicyField';
import IconSelectField from './IconSelectField';
import RichTextField from './RichTextField';

const DAYS=[['lun','Lunes'],['mar','Martes'],['mie','Miércoles'],['jue','Jueves'],['vie','Viernes'],['sab','Sábado'],['dom','Domingo']];
function ArrayOptions({field,value,onChange}){
 const [draft,setDraft]=useState('');
 const selected=Array.isArray(value)?value:[];
 const isDays=field.key==='days';
 const options=isDays?DAYS: (field.options||[]).map(o=>typeof o==='object'?[o.value,o.label]:[o,o]);
 const known=new Set(options.map(o=>o[0]));
 const all=[...options,...selected.filter(v=>!known.has(v)).map(v=>[v,v])];
 function toggle(v){onChange(selected.includes(v)?selected.filter(x=>x!==v):[...selected,v])}
 function add(){const v=draft.trim();if(v&&!selected.includes(v))onChange([...selected,v]);setDraft('')}
 return <div style={{display:'grid',gap:10}}>{isDays&&<div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{[['Todos los días',DAYS],['Lunes a viernes',DAYS.slice(0,5)],['Fin de semana',DAYS.slice(5)],['Limpiar',[]]].map(([label,days])=><button key={label} type="button" className="ro-btn ro-btn-ghost" onClick={()=>onChange(days.map(d=>d[0]))}>{label}</button>)}</div>}<div style={{display:'flex',flexWrap:'wrap',gap:8}}>{all.map(([v,label])=><label key={v} style={{display:'inline-flex',alignItems:'center',gap:7,padding:'8px 12px',border:'1px solid var(--ro-border)',borderRadius:9,background:selected.includes(v)?'var(--ro-lake-dim)':'var(--ro-surface)'}}><input type="checkbox" checked={selected.includes(v)} onChange={()=>toggle(v)}/>{label}</label>)}</div>{!isDays&&!field.options&&<div style={{display:'flex',gap:8}}><input className="ro-input" value={draft} placeholder="Agregar una opción" onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();add()}}}/><button type="button" className="ro-btn ro-btn-ghost" onClick={add}>Agregar</button></div>}</div>
}
// Dibuja el control correcto según field.type. fkOptions trae las opciones
// ya cargadas para los campos FK (ver DataTable.jsx). tableKey se usa como
// carpeta dentro del bucket de Storage para los campos de imagen/galería.
function Time12({value,onChange}){const [h,m]=String(value||'').split(':');const hour=value?String(Number(h)%12||12):'';const period=Number(h)>=12?'PM':'AM';function change(a,b,p){if(!a){onChange(null);return}onChange(String(Number(a)%12+(p==='PM'?12:0)).padStart(2,'0')+':'+(b||'00'))}return <div style={{display:'flex',gap:8}}><select aria-label="Hora" className="ro-input" value={hour} onChange={e=>change(e.target.value,m,period)}><option value="">Hora</option>{Array.from({length:12},(_,i)=>i+1).map(i=><option key={i}>{i}</option>)}</select><select aria-label="Minutos" disabled={!hour} className="ro-input" value={m||'00'} onChange={e=>change(hour,e.target.value,period)}>{Array.from({length:60},(_,i)=>String(i).padStart(2,'0')).map(i=><option key={i}>{i}</option>)}</select><select aria-label="AM o PM" disabled={!hour} className="ro-input" value={period} onChange={e=>change(hour,m,e.target.value)}><option>AM</option><option>PM</option></select></div>}
export default function FieldInput({ field, value, onChange, fkOptions, tableKey }) {
  switch (field.type) {
    case FIELD.TEXTAREA:
      return (
        <textarea
          rows={field.rows || 3}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className="ro-input"
        />
      );
    case FIELD.NUMBER:
      return (
        <input
          type="number"
          step="any"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
          className="ro-input"
        />
      );
    case FIELD.BOOL:
      return (
        <label className="ro-switch">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          <span className="ro-switch-track">
            <span className="ro-switch-thumb" />
          </span>
          <span className="ro-switch-label">{value ? 'Sí' : 'No'}</span>
        </label>
      );
    case FIELD.DATE:
      return (
        <input
          type="date"
          value={value ? String(value).slice(0, 10) : ''}
          onChange={(e) => onChange(e.target.value || null)}
          className="ro-input"
        />
      );
    case FIELD.DATETIME:
      return (
        <input
          type="datetime-local"
          value={value ? String(value).slice(0, 16) : ''}
          onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)}
          className="ro-input"
        />
      );
    case FIELD.TIME:
      return (
        <Time12 value={value} onChange={onChange}/>
      );
    case FIELD.JSON:
      return <JsonField value={value} onChange={onChange} />;
    case FIELD.IMAGE:
      return (
        <ImageUploadField
          bucket={field.bucket || 'media'}
          folder={tableKey || 'general'}
          value={value}
          onChange={onChange}
        />
      );
    case FIELD.GALLERY:
      return (
        <GalleryUploadField
          bucket={field.bucket || 'media'}
          folder={tableKey || 'general'}
          value={value}
          onChange={onChange}
        />
      );
    case FIELD.CHECKLIST:
      return <AmenitiesChecklistField field={field} value={value} onChange={onChange} />;
    case FIELD.POLICY:
      return <PolicyField field={field} value={value} onChange={onChange} />;
    case FIELD.ICON_SELECT:
      return <IconSelectField value={value} onChange={onChange} />;
    case FIELD.RICHTEXT:
      return <RichTextField field={field} value={value} onChange={onChange} />;
    case FIELD.ARRAY:
      return <ArrayOptions field={field} value={value} onChange={onChange}/>;
    case FIELD.SELECT: {
      const options=field.options||[];
      const stored=String(value??'');
      const present=options.some(opt=>String(typeof opt==='object'?opt.value:opt)===stored);
      return (
        <select value={stored} onChange={e=>onChange(e.target.value)} className="ro-input">
          <option value="">Selecciona…</option>
          {stored&&!present&&<option value={stored}>{stored} (valor guardado)</option>}
          {options.map(opt=>{
            const optValue=typeof opt==='object'?opt.value:opt;
            const optLabel=typeof opt==='object'?opt.label:opt;
            return <option key={optValue} value={optValue}>{optLabel}</option>;
          })}
        </select>
      );
    }
    case FIELD.FK: {
      const opts = fkOptions?.[field.key] || [];
      return (
        <select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} className="ro-input">
          <option value="">— Ninguno —</option>
          {opts.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      );
    }
    default:
      return <input type="text" value={value ?? ''} onChange={(e) => onChange(e.target.value)} className="ro-input" />;
  }
}