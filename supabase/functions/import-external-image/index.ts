// Authenticated image import proxy for Google-hosted photo URLs pasted by an administrator.
// This endpoint never reads arbitrary URLs; it cannot access private networks or Google Maps pages.
const ORIGIN='https://superadmin.ometepetravel.com';
const MAX_BYTES=8*1024*1024;
const types=new Set(['image/jpeg','image/png','image/webp']);
const cors={'Access-Control-Allow-Origin':ORIGIN,'Vary':'Origin','Access-Control-Allow-Headers':'authorization,apikey,x-client-info,content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
function json(status,error){return new Response(JSON.stringify({error}),{status,headers:{...cors,'Content-Type':'application/json'}});}
function photoUrl(input){
 let v=String(input||'').trim().slice(0,4096);
 for(let i=0;i<2;i++){
  if(!/%(?:3A|2F)/i.test(v))break;
  try{v=decodeURIComponent(v)}catch{break}
 }
 const embedded=v.match(/https:\/\/lh[3-7]\.googleusercontent\.com\/[^\s"'<>]+/i);
 if(embedded)v=embedded[0];
 let url;
 try{url=new URL(v)}catch{return null}
 if(url.protocol!=='https:'||!/^lh[3-7]\.googleusercontent\.com$/i.test(url.hostname)||url.username||url.password)return null;
 url.hash='';
 url.search='';
 url.pathname=url.pathname.replace(/=(?:w\d+(?:-h\d+)?|s\d+|h\d+).*$/i,'')+'=s1333';
 return url;
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return json(405,'Método no permitido.');
 const origin=req.headers.get('origin');
 if(origin&&origin!==ORIGIN)return json(403,'Origen no autorizado.');
 const bearer=req.headers.get('authorization')||'';
 if(!/^Bearer\s+[^\s]+$/i.test(bearer))return json(401,'Debes iniciar sesión.');
 const project=Deno.env.get('SUPABASE_URL'),anon=Deno.env.get('SUPABASE_ANON_KEY'),secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!project||!anon||!secret)return json(503,'Importador no configurado.');
 try{
  const userReq=await fetch(project+'/auth/v1/user',{headers:{Authorization:bearer,apikey:anon}});
  if(!userReq.ok)return json(401,'Sesión inválida.');
  const user=await userReq.json();
  if(!user?.id)return json(401,'Sesión inválida.');
  const profileReq=await fetch(project+'/rest/v1/profiles?select=role,active&id=eq.'+encodeURIComponent(user.id)+'&limit=1',
   {headers:{Authorization:'Bearer '+secret,apikey:secret}});
  if(!profileReq.ok)return json(403,'No se pudo verificar el permiso.');
  const profile=(await profileReq.json())?.[0];
  if(!profile?.active||!['admin','super_admin'].includes(profile.role))return json(403,'Solo administradores pueden importar imágenes.');
  const body=await req.json();
  const url=photoUrl(body?.url);
  if(!url)return json(400,'Pega la URL directa de una foto de Google (lh3.googleusercontent.com), no la página de Google Maps.');
  const upstream=await fetch(url.toString(),{redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!upstream.ok)return json(502,'La imagen no está disponible públicamente.');
  const type=(upstream.headers.get('content-type')||'').split(';')[0].toLowerCase();
  if(!types.has(type))return json(415,'La URL no devuelve JPG, PNG o WEBP.');
  if(Number(upstream.headers.get('content-length')||0)>MAX_BYTES)return json(413,'La imagen supera 8 MB.');
  const reader=upstream.body?.getReader();
  if(!reader)return json(502,'No se pudo leer la imagen.');
  const chunks=[];let length=0;
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   length+=value.byteLength;
   if(length>MAX_BYTES){await reader.cancel();return json(413,'La imagen supera 8 MB.')}
   chunks.push(value);
  }
  const bytes=new Uint8Array(length);let pos=0;
  for(const chunk of chunks){bytes.set(chunk,pos);pos+=chunk.byteLength}
  return new Response(bytes,{status:200,headers:{...cors,'Content-Type':type,'Content-Length':String(length),'X-Content-Type-Options':'nosniff'}});
 }catch{return json(502,'No se pudo importar. Comprueba que sea una foto pública y que tengas permiso para usarla.')}
});
