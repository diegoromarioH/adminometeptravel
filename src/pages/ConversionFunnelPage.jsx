import React, { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export default function ConversionFunnelPage() {
  const [rows, setRows] = useState([]);
  const date=(days)=>{const d=new Date(Date.now()-days*86400000);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
  const [from,setFrom]=useState(()=>date(29));
  const [to,setTo]=useState(()=>date(0));
  const [refresh,setRefresh]=useState(0);
  const [loading, setLoading] = useState(true);

  const [error,setError]=useState(false);
  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(false);
      const since=new Date(from+'T00:00:00').toISOString();
      const until=new Date(to+'T23:59:59.999').toISOString();
      const all=[];
      for(let start=0;;start+=500){
        const {data,error}=await supabase.from('conversion_funnel_events')
          .select('id,created_at,funnel_name,step_name,session_id,metadata').in('metadata->>hostname',['ometepetravel.com','www.ometepetravel.com']).gte('created_at',since).lte('created_at',until)
          .order('created_at').order('id').range(start,start+499);
        if(error){setError(true);break}
        all.push(...data);
        if(data.length<500){setRows(all);break}
      }
      setLoading(false);
    })();
  }, [from,to,refresh]);

  const funnels = useMemo(() => {
    const byFunnel = {};
    rows.forEach((r) => {
      const name = r.funnel_name || 'Sin nombre';
      if (!byFunnel[name]) byFunnel[name] = { order: [], sessionsByStep: {} };
      if (!byFunnel[name].order.includes(r.step_name)) byFunnel[name].order.push(r.step_name);
      if (!byFunnel[name].sessionsByStep[r.step_name]) byFunnel[name].sessionsByStep[r.step_name] = new Set();
      if (r.session_id) byFunnel[name].sessionsByStep[r.step_name].add(r.session_id);
    });
    return Object.entries(byFunnel).map(([name, data]) => {
      // Independent step counts are not a validated chronological funnel.
      const steps = data.order.map((step) => ({ step, count: data.sessionsByStep[step]?.size || 0 }));
      const max = steps.length ? steps[0].count : 1;
      return {
        name,
        steps: steps.map((s, i) => ({
          ...s,
          pct: max ? Math.round((s.count / max) * 100) : 0,
          dropFromPrev: null,
        })),
      };
    });
  }, [rows]);

  return (
    <div className="ro-panel">
      <h2>Eventos del recorrido de conversión</h2>
      <p>Solo eventos del dominio ometepetravel.com identificados en Supabase. Los pasos no representan necesariamente un recorrido secuencial ni una tasa real de abandono; los eventos anteriores sin dominio se excluyen.</p>
      <div className="ot-analytics-filters" style={{marginBottom:16}}><label>Desde<input className="ro-input" type="date" value={from} max={to} onChange={e=>setFrom(e.target.value)}/></label><label>Hasta<input className="ro-input" type="date" value={to} min={from} onChange={e=>setTo(e.target.value)}/></label><button type="button" className="ro-btn ro-btn-ghost" onClick={()=>setRefresh(x=>x+1)}>Actualizar</button></div>
      {error ? <p role="alert">No se pudieron cargar las conversiones. <button onClick={()=>location.reload()}>Reintentar</button></p> : loading ? (
        <div className="ro-empty">
          <Loader2 size={18} className="ro-spin" /> Cargando…
        </div>
      ) : funnels.length === 0 ? (
        <div className="ro-empty">Todavía no hay datos de embudo registrados.</div>
      ) : (
        funnels.map((f) => (
          <div className="ro-funnel" key={f.name}>
            <h3>{f.name}</h3>
            <div className="ro-funnel-steps">
              {f.steps.map((s) => (
                <div className="ro-funnel-step" key={s.step}>
                  <div className="ro-funnel-bar-wrap">
                    <div className="ro-funnel-bar" style={{ width: `${Math.max(s.pct, 6)}%` }}>
                      <span>{s.count}</span>
                    </div>
                  </div>
                  <div className="ro-funnel-label">
                    <b>{s.step}</b>
                    {s.dropFromPrev !== null && s.dropFromPrev > 0 && (
                      <small className="ro-funnel-drop">-{s.dropFromPrev}% respecto al paso anterior</small>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}