import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DataTable from '../components/DataTable';
import reservations from '../config/tables/reservations';
import serviceReservations from '../config/tables/serviceReservations';
import { supabase } from '../lib/supabaseClient';

const SERVICE_RESERVATION_TYPES = new Set(['accommodation', 'motorcycle', 'experience']);

export default function ReservationsPage() {
 const [params] = useSearchParams(), requestId=params.get('request');
 const [state,setState]=useState({loading:!!requestId});
 useEffect(()=>{let live=true;setState({loading:!!requestId}); if(requestId)(async()=>{
  try {
   const results=await Promise.all([
    supabase.from('requests').select('*').eq('id',requestId).single(),
    supabase.from('reservations').select('*').eq('request_id',requestId),
   ]);
   const error=results.find(r=>r.error)?.error;if(error)throw error;
   const request=results[0].data;
   const requestType=request.target_type || request.request_type;
   if(!SERVICE_RESERVATION_TYPES.has(requestType)) {
    throw Error('Esta solicitud todavía no tiene un flujo de reserva habilitado.');
   }
   const existing=results[1].data[0];
   const record=existing || {
    request_id:request.id,
    target_type:requestType,
    target_id:request.target_id || null,
    target_slug:request.target_slug || null,
    customer_name:request.customer_name,
    customer_email:request.customer_email,
    customer_whatsapp:request.customer_whatsapp,
    starts_on:request.arrival_date || null,
    ends_on:request.departure_date || null,
    status:'pending',
    payment_status:'pending',
    currency:'USD',
    metadata:{ source_request_code: request.code },
   };
   if(live)setState({loading:false,record,requestType});
  }catch(e){if(live)setState({loading:false,error:e.message});}
 })();return()=>{live=false;};},[requestId]);
 const table = !requestId || state.requestType === 'accommodation' ? reservations : serviceReservations;
 return <><div className="ro-panel"><p>Registra la operación vinculada a la solicitud. Para motos y experiencias puedes completar el monto, fechas y estado sin forzar campos propios de un alojamiento.</p><p>La comisión se calcula con el porcentaje acordado de esta reserva. Cancelar conserva el historial; no se eliminan reservas.</p></div>{state.error ? <p role="alert" className="ro-alert">{state.error}</p> : state.loading ? <p>Cargando solicitud…</p> : <DataTable key={requestId || 'all'} table={table} initialRecord={state.record} />}</>;
}
