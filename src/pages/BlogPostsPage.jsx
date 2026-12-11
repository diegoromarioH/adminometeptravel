import React from 'react';
import { useSearchParams } from 'react-router-dom';
import BlogEditor from '../components/BlogEditor';
import DataTable from '../components/DataTable';
import blogCategories from '../config/tables/blogCategories';

export default function BlogWorkspace() {
  const [params,setParams]=useSearchParams();
  const categories=params.get('section')==='secondary';
  return <div className="ot-blog-workspace">
    <nav className="ot-boat-tabs" aria-label="Secciones del blog" style={{marginBottom:20}}>
      <button className={'ro-btn '+(!categories?'ro-btn-primary':'ro-btn-ghost')} onClick={()=>setParams({})}>Artículos</button>
      <button className={'ro-btn '+(categories?'ro-btn-primary':'ro-btn-ghost')} onClick={()=>setParams({section:'secondary'})}>Categorías</button>
    </nav>
    {categories?<><h2>Categorías del blog</h2><p>Organiza tus publicaciones por tema. Las categorías aparecerán como filtros en el blog público.</p><DataTable table={blogCategories} newLabel="Nueva categoría"/></>:<BlogEditor/>}
  </div>;
}
