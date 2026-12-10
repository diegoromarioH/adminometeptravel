import React from 'react';
import {useSearchParams} from 'react-router-dom';
import DataTable from '../components/DataTable';
import landTransportRoutes from '../config/tables/landTransportRoutes';
import landTransportSchedules from '../config/tables/landTransportSchedules';
export default function Workspace(){const [params,setParams]=useSearchParams();const tab=params.get('section')==='secondary'?1:0;const tables=[landTransportRoutes,landTransportSchedules];return <div className="ot-boats"><nav className="ot-boat-tabs" aria-label="Secciones">{["Rutas","Horarios"].map((label,i)=><button key={label} className={'ro-btn '+(tab===i?'ro-btn-primary':'ro-btn-ghost')} onClick={()=>setParams(i?{section:'secondary'}:{})}>{label}</button>)}</nav><DataTable key={tab} table={tables[tab]}/></div>}
