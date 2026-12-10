import React from 'react';
import {useSearchParams} from 'react-router-dom';
import DataTable from '../components/DataTable';
import blogPosts from '../config/tables/blogPosts';
import blogCategories from '../config/tables/blogCategories';
export default function Workspace(){const [params,setParams]=useSearchParams();const tab=params.get('section')==='secondary'?1:0;const tables=[blogPosts,blogCategories];return <div className="ot-boats"><nav className="ot-boat-tabs" aria-label="Secciones">{["Artículos","Categorías"].map((label,i)=><button key={label} className={'ro-btn '+(tab===i?'ro-btn-primary':'ro-btn-ghost')} onClick={()=>setParams(i?{section:'secondary'}:{})}>{label}</button>)}</nav><DataTable key={tab} table={tables[tab]}/></div>}
