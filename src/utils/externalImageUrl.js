// Accept direct HTTPS images, including encoded Google Maps photo URLs.
// Google Maps place pages aren't pictures and must not be scraped here.
const google=/^lh[3-7]\.googleusercontent\.com$/i;
export function normalizeExternalImageUrl(value){
 let text=String(value||'').trim();
 if(text.length>4096)return {error:'El enlace es demasiado largo.'};
 for(let i=0;i<3;i++){
  if(!/%(?:3A|2F)/i.test(text))break;
  try{text=decodeURIComponent(text)}catch{break;}
 }
 const match=text.match(/https:\/\/lh[3-7]\.googleusercontent\.com\/[^\s"'<>]+/i);
 if(match)text=match[0];
 let url;
 try{url=new URL(text)}catch{return {error:'Escribe una URL HTTPS directa a una imagen.'};}
 if(url.protocol!=='https:'||url.username||url.password)return {error:'Solo se admiten imágenes mediante HTTPS.'};
 if(['localhost'].includes(url.hostname)||/^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(url.hostname))
  return {error:'Las direcciones privadas no se pueden importar.'};
 if(google.test(url.hostname)){
  url.search='';url.hash='';
  url.pathname=url.pathname.replace(/=(?:w\d+(?:-h\d+)?|s\d+|h\d+).*$/i,'')+'=s1333';
  return {url:url.href,google:true};
 }
 if(/(?:^|\.)google\.com$|(?:^|\.)maps\.app\.goo\.gl$/.test(url.hostname))
  return {error:'Un enlace a Google Maps no es una imagen. Copia el enlace de la fotografía (lh3.googleusercontent.com).'};
 return {url:url.href,google:false};
}
export function publicImagePreview(url){
 if(!url)return '';
 const value=String(url).trim();
 if(value.startsWith('/storage/v1/object/public/'))return 'https://nnhhdxknriatpzzvuglq.supabase.co'+value;
 if(value.startsWith('/')&&!value.startsWith('//'))return 'https://ometepetravel.com'+value;
 return value;
}
