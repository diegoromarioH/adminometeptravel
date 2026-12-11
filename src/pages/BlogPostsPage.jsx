import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, ExternalLink, Image as ImageIcon, ListChecks, PenLine } from 'lucide-react';
import DataTable from '../components/DataTable';
import blogPosts from '../config/tables/blogPosts';
import blogCategories from '../config/tables/blogCategories';

export default function BlogWorkspace() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('section') === 'secondary' ? 1 : 0;
  return (
    <div className="ot-boats" style={{display:'grid',gap:20}}>
      <header style={{display:'flex',gap:16,alignItems:'flex-start',justifyContent:'space-between',flexWrap:'wrap'}}>
        <div>
          <h2 style={{margin:'0 0 6px'}}>Blog y publicaciones</h2>
          <p style={{margin:0,opacity:.75}}>Crea historias y guías de Ometepe. Los artículos publicados aparecen automáticamente en el sitio web.</p>
        </div>
        <a className="ro-btn ro-btn-ghost" href="https://ometepetravel.com/es/blog" target="_blank" rel="noopener noreferrer">
          <ExternalLink size={16} /> Ver blog público
        </a>
      </header>
      <nav className="ot-boat-tabs" aria-label="Secciones del blog">
        {['Artículos','Categorías'].map((label,i)=>
          <button type="button" key={label} className={'ro-btn '+(tab===i?'ro-btn-primary':'ro-btn-ghost')} aria-current={tab===i?'page':undefined} onClick={()=>setParams(i?{section:'secondary'}:{})}>{label}</button>
        )}
      </nav>
      <div className="ro-panel" style={{padding:20}}>
        <h3 style={{margin:'0 0 14px',display:'flex',alignItems:'center',gap:8}}><BookOpen size={19}/> {tab===0?'Cómo crear y publicar un artículo':'Organiza las categorías del blog'}</h3>
        {tab===0 ? (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:16}}>
            <div><PenLine size={18}/><strong style={{display:'block',marginTop:6}}>1. Crear borrador</strong><p style={{margin:'6px 0 0'}}>Pulsa «Nuevo artículo», agrega título y escribe el contenido. La URL se genera si la dejas vacía.</p></div>
            <div><ImageIcon size={18}/><strong style={{display:'block',marginTop:6}}>2. Agregar portada</strong><p style={{margin:'6px 0 0'}}>Sube una fotografía, escribe el resumen y elige una categoría.</p></div>
            <div><ListChecks size={18}/><strong style={{display:'block',marginTop:6}}>3. Publicar</strong><p style={{margin:'6px 0 0'}}>Elige «published» y guarda. «draft» conserva un borrador y «archived» retira el artículo del sitio.</p></div>
          </div>
        ) : <p style={{margin:0}}>Crea categorías como Naturaleza, Gastronomía, Aventura y Consejos de viaje. Después podrás asignarlas al editar cada artículo.</p>}
      </div>
      <DataTable key={tab} table={tab ? blogCategories : blogPosts} newLabel={tab?'Nueva categoría':'Nuevo artículo'}/>
    </div>
  );
}
