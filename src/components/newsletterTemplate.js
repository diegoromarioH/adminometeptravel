// HTML de email compatible con clientes que ignoran CSS moderno: tablas e inline styles.
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = value => { try { const u = new URL(String(value || '')); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
const button = (label,href,dark=false) => { const url=safeUrl(href); return url ? `<a href="${escapeHtml(url)}" style="display:inline-block;background:${dark?'#FFFFFF':'#0B480D'};color:${dark?'#062C20':'#FFFFFF'};font-weight:700;text-decoration:none;padding:13px 22px;border-radius:9px;font-size:14px">${escapeHtml(label)}</a>` : ''; };
const blockImage = (src,alt) => safeUrl(src) ? `<img src="${escapeHtml(safeUrl(src))}" alt="${escapeHtml(alt)}" width="600" style="display:block;width:100%;height:auto;border:0;max-width:100%;border-radius:12px">` : '';
export const defaultNewsletter = {
  subject:'🌿 Una dosis de Ometepe para tu próxima aventura',
  preheader:'Paisajes, rincones especiales y nuevas ideas para tu viaje.',
  heroTitle:'La isla te está llamando 🌿',
  heroText:'¡Hola, viajero! Hoy te traemos inspiración para descubrir Ometepe a tu ritmo.',
  heroImage:'',
  heroButton:'Explorar Ometepe',
  heroUrl:'https://ometepetravel.com/',
  sectionTitle:'Rincones que valen el viaje',
  cards:[
    {title:'Explora la isla',text:'Descubre lugares que merecen una parada extra.',image:'',url:'https://ometepetravel.com/destinos'},
    {title:'Experiencias locales',text:'Una aventura nueva puede estar más cerca de lo que crees.',image:'',url:'https://ometepetravel.com/actividades'}
  ],
  blogTitle:'Una lectura para inspirarte',
  blogText:'Consejos y novedades para organizar tu próxima visita.',
  blogEyebrow:'UNA GUÍA PARA TU VIAJE',
  blogButton:'Leer el blog',
  blogUrl:'https://ometepetravel.com/blog',
  footerText:'Nos vemos en la isla. 💚',
};

// Presets editables para avisos frecuentes. Los textos entre corchetes se
// dejan como campos guía para que el equipo complete la información real.
export const newsletterPresets = {
  editorial: defaultNewsletter,
  newYear: {
    emailVariant:'newYear',
    subject:'✨ Feliz 2027 desde Ometepe',
    preheader:'Que el nuevo año te encuentre en el camino, entre amaneceres, volcanes y ganas de explorar.',
    heroTitle:'Que el nuevo año te encuentre en el camino',
    heroText:'Un nuevo año trae caminos por descubrir, amaneceres distintos y lugares que todavía no conocemos. Ometepe seguirá aquí, entre volcanes, agua, pueblos tranquilos y aventuras que esperan ser vividas.',
    heroImage:'https://nnhhdxknriatpzzvuglq.supabase.co/storage/v1/object/public/home/site_settings/1787986469101-0e20b4-49772ca751614714bb63bea6785e3e99-mv2.png',
    heroButton:'',
    heroUrl:'',
    sectionTitle:'Brindemos por lo que viene',
    cards:[
      {title:'Más caminos por recorrer',text:'Que este 2027 te regale viajes sin prisa, paisajes nuevos y la libertad de dejarte sorprender.',image:'',url:''},
      {title:'Una isla que siempre espera',text:'Cuando llegue el momento de volver, Ometepe seguirá aquí, con el lago, los volcanes y la gente que la hace especial.',image:'',url:''}
    ],
    blogEyebrow:'FELIZ 2027 · DESDE LA ISLA',
    blogTitle:'Nos vemos en Ometepe',
    blogText:'Que nunca falten los caminos, las historias y las ganas de explorar. Gracias por llevar un pedacito de esta isla contigo.',
    blogButton:'',
    blogUrl:'',
    footerText:'Feliz 2027 · Con cariño, Ometepe Travel 💚',
  },
  specialBoatSchedule: {
    subject:'⛴️ Horario especial de embarcaciones · [fecha]',
    preheader:'Consulta los horarios especiales de embarcaciones antes de viajar.',
    heroTitle:'Horario especial de embarcaciones',
    heroText:'Para el día [fecha], las embarcaciones operarán con el siguiente horario: [resumen del cambio].',
    heroImage:'',
    heroButton:'Consultar horarios',
    heroUrl:'https://ometepetravel.com/horarios',
    sectionTitle:'Información importante',
    cards:[
      {title:'Salidas desde San Jorge',text:'[Hora de salida] · [operador / embarcación] · [observación]',image:'',url:'https://ometepetravel.com/horarios'},
      {title:'Salidas desde Moyogalpa',text:'[Hora de salida] · [operador / embarcación] · [observación]',image:'',url:'https://ometepetravel.com/horarios'}
    ],
    blogTitle:'Antes de embarcar',
    blogText:'Te recomendamos llegar con anticipación y confirmar cualquier cambio el mismo día.',
    blogUrl:'https://ometepetravel.com/horarios',
    footerText:'Revisa la información actualizada antes de salir. 💚',
  },
  departuresSuspended: {
    subject:'⚠️ Zarpes suspendidos temporalmente · [fecha]',
    preheader:'Aviso importante sobre la operación de embarcaciones.',
    heroTitle:'Zarpes suspendidos temporalmente',
    heroText:'Por [motivo / condiciones], los zarpes quedan suspendidos desde [hora] del [fecha]. Te avisaremos cuando el servicio sea reanudado.',
    heroImage:'',
    heroButton:'Ver actualizaciones',
    heroUrl:'https://ometepetravel.com/horarios',
    sectionTitle:'Estado del servicio',
    cards:[
      {title:'Rutas afectadas',text:'[Indicar rutas, puertos u operadores afectados].',image:'',url:'https://ometepetravel.com/horarios'},
      {title:'Recomendación',text:'No te dirijas al puerto hasta contar con una nueva confirmación.',image:'',url:'https://ometepetravel.com/contacto'}
    ],
    blogTitle:'Te mantendremos informado',
    blogText:'Consulta nuestros canales oficiales para conocer la próxima actualización.',
    blogUrl:'https://ometepetravel.com/horarios',
    footerText:'Lamentamos los inconvenientes y agradecemos tu comprensión.',
  },
  departuresResumed: {
    subject:'✅ Zarpes reanudados · [fecha]',
    preheader:'Las embarcaciones vuelven a operar. Consulta los horarios disponibles.',
    heroTitle:'Zarpes reanudados',
    heroText:'El servicio de embarcaciones se reanuda a partir de [hora] del [fecha]. La operación queda sujeta a las condiciones del día.',
    heroImage:'',
    heroButton:'Consultar salidas',
    heroUrl:'https://ometepetravel.com/horarios',
    sectionTitle:'Planifica tu salida',
    cards:[
      {title:'Próximos zarpes',text:'[Agregar horarios confirmados y puertos de salida].',image:'',url:'https://ometepetravel.com/horarios'},
      {title:'Recomendación',text:'Llega con anticipación y confirma tu salida antes de viajar.',image:'',url:'https://ometepetravel.com/contacto'}
    ],
    blogTitle:'Información actualizada',
    blogText:'Revisa horarios y novedades antes de dirigirte al puerto.',
    blogUrl:'https://ometepetravel.com/horarios',
    footerText:'Gracias por tu paciencia. ¡Buen viaje a Ometepe! 💚',
  },
};
function renderNewYearEmail(form) {
  const image=safeUrl(form.heroImage);
  const cover=image
    ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(form.heroTitle)}" width="600" style="display:block;width:100%;height:auto;max-height:330px;object-fit:cover;border:0">`
    : '<div style="height:260px;background:linear-gradient(135deg,#0B3B31 0%,#17594B 52%,#D49B5B 100%);position:relative"><div style="padding:86px 30px;color:#FFFFFF;text-align:center"><p style="margin:0 0 10px;color:#D5E89B;letter-spacing:3px;font-size:11px;font-weight:bold">OMETEPE TRAVEL</p><p style="margin:0;font-family:Georgia,serif;font-size:35px;font-style:italic">Nos vemos en la isla</p></div></div>';
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
  @keyframes ot-breathe{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.16)}}
  @keyframes ot-shift{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
  @keyframes ot-twinkle{0%,100%{opacity:.35;transform:scale(.85)}50%{opacity:1;transform:scale(1.2)}}
  .ot-year-glow{animation:ot-breathe 4s ease-in-out infinite}
  .ot-year-spark{animation:ot-twinkle 3.2s ease-in-out infinite}
  .ot-year-sky{background-size:200% 200%;animation:ot-shift 12s ease-in-out infinite}
  @media (prefers-reduced-motion:reduce){.ot-year-glow,.ot-year-spark,.ot-year-sky{animation:none}}
  </style></head><body style="margin:0;padding:0;background:#0B2E26;color:#173D32;font-family:Arial,Helvetica,sans-serif">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(form.preheader||'')}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#081D1A" style="padding:24px 10px;background:#081D1A"><tr><td align="center">
  <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#F8F7F2;border-radius:24px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.24)">
    <tr><td class="ot-year-sky" style="padding:20px 28px;background:radial-gradient(circle at 88% 18%,rgba(213,232,155,.55) 0 2px,transparent 3px),radial-gradient(circle at 72% 65%,rgba(255,255,255,.34) 0 1px,transparent 2px),linear-gradient(120deg,#041C1A,#0B480D,#B87945);color:#FFFFFF">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td><p style="margin:0;color:#D5E89B;letter-spacing:2px;font-size:10px;font-weight:bold">FELIZ 2027 · OMETEPE</p><strong style="display:block;margin-top:6px;font-size:22px">Ometepe Travel</strong></td><td align="right" valign="middle"><span class="ot-year-glow" style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#D5E89B;box-shadow:0 0 18px #D5E89B"></span><span class="ot-year-spark" style="display:inline-block;margin-left:12px;color:#FFE9A8;font-size:20px;line-height:1">✦</span></td></tr></table>
    </td></tr>
    <tr><td>${cover}</td></tr>
    <tr><td style="padding:34px 34px 28px;text-align:center">
      <p style="margin:0 0 12px;color:#A86E43;letter-spacing:2px;font-size:10px;font-weight:bold">UN NUEVO AÑO, NUEVOS CAMINOS</p>
      <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:36px;line-height:1.12;font-weight:400;font-style:italic;color:#0B3B31;margin:0 0 18px">${escapeHtml(form.heroTitle)}</h1>
      <p style="font-size:17px;line-height:1.75;color:#40564C;margin:0">${escapeHtml(form.heroText)}</p>
    </td></tr>
    <tr><td style="padding:0 30px 28px"><div style="height:1px;background:#D8CBB8"></div></td></tr>
    <tr><td style="padding:0 30px 32px"><h2 style="font-family:Georgia,'Times New Roman',serif;font-size:25px;font-weight:400;color:#0B3B31;text-align:center;margin:0 0 16px">${escapeHtml(form.sectionTitle)}</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #D8CBB8"><tr>
      <td width="38" valign="top" style="padding:17px 12px 17px 0;border-bottom:1px solid #D8CBB8"><span style="display:inline-block;width:27px;height:27px;border-radius:50%;background:#0B480D;color:#FFFFFF;text-align:center;line-height:27px;font-size:12px;font-weight:bold">01</span></td><td valign="top" style="padding:16px 0 17px;border-bottom:1px solid #D8CBB8"><p style="margin:0 0 5px;color:#0B480D;font-weight:bold;font-size:15px">${escapeHtml(form.cards?.[0]?.title||'Más amaneceres y caminos')}</p><p style="margin:0;color:#40564C;font-size:13px;line-height:1.6">${escapeHtml(form.cards?.[0]?.text||'')}</p></td>
    </tr><tr>
      <td width="38" valign="top" style="padding:17px 12px 17px 0"><span style="display:inline-block;width:27px;height:27px;border-radius:50%;background:#B87945;color:#FFFFFF;text-align:center;line-height:27px;font-size:12px;font-weight:bold">02</span></td><td valign="top" style="padding:16px 0 17px"><p style="margin:0 0 5px;color:#9A5C3A;font-weight:bold;font-size:15px">${escapeHtml(form.cards?.[1]?.title||'Ometepe siempre te espera')}</p><p style="margin:0;color:#40564C;font-size:13px;line-height:1.6">${escapeHtml(form.cards?.[1]?.text||'')}</p></td>
    </tr></table></td></tr>
    <tr><td style="padding:30px;background:#062C20;text-align:center;color:#FFFFFF"><p style="margin:0 0 10px;color:#D5E89B;letter-spacing:2px;font-size:10px;font-weight:bold">${escapeHtml(form.blogEyebrow||'UN MENSAJE DESDE LA ISLA')}</p><h2 style="font-family:Georgia,'Times New Roman',serif;font-size:27px;font-weight:400;margin:0 0 13px;color:#FFFFFF">${escapeHtml(form.blogTitle||'Nos vemos en Ometepe')}</h2><p style="margin:0 auto;color:#E5EEE8;font-size:15px;line-height:1.7;max-width:470px">${escapeHtml(form.blogText||'')}</p><div style="margin:22px auto 0;width:42px;height:2px;background:#D5E89B"></div></td></tr>
    <tr><td style="padding:27px 30px;text-align:center;background:#F8F7F2"><p style="color:#0B3B31;margin:0;font-size:16px;font-weight:bold">${escapeHtml(form.footerText||'Feliz 2027 · Con cariño, Ometepe Travel 💚')}</p><p style="color:#A86E43;margin:9px 0 0;font-size:12px;letter-spacing:1px">✦ &nbsp; Ometepe Travel · Isla de Ometepe, Nicaragua &nbsp; ✦</p></td></tr>
    <tr><td style="padding:18px 30px;background:#EEF1E9;color:#68786F;font-size:11px;line-height:1.6;text-align:center">Recibes este mensaje porque te suscribiste a las novedades de Ometepe Travel.<br>Para dejar de recibir correos, usa el enlace de cancelación incluido al final.</td></tr>
  </table></td></tr></table></body></html>`;
}
export function renderNewsletterEmail(form) {
  if(form.emailVariant==='newYear') return renderNewYearEmail(form);
  const heroImg=blockImage(form.heroImage,form.heroTitle);
  const cards=(form.cards||[]).slice(0,2).map(c=>`<td width="50%" valign="top" style="padding:8px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #DCE5D9;border-radius:14px;background:#FFFFFF"><tr><td style="padding:8px">${blockImage(c.image,c.title)||'<div style="height:18px;background:#EDF4E5;border-radius:8px"></div>'}</td></tr><tr><td style="padding:12px 14px 18px"><h3 style="color:#062C20;margin:0 0 9px;font-size:17px">${escapeHtml(c.title)}</h3><p style="color:#374A40;line-height:1.6;font-size:14px;margin:0 0 14px">${escapeHtml(c.text)}</p>${button('Descubrir →',c.url)}</td></tr></table></td>`).join('');
  const preheader=escapeHtml(form.preheader||'');
  const blogButton=form.blogButton === '' ? '' : button(form.blogButton || 'Leer el blog',form.blogUrl);
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#F8F7F2;color:#062C20;font-family:Arial,Helvetica,sans-serif"><div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#F8F7F2" style="padding:24px 10px;background:#F8F7F2"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:20px;overflow:hidden"><tr><td style="padding:22px 28px;background:#062C20;color:#FFFFFF"><p style="color:#D5E89B;letter-spacing:1px;font-size:11px;font-weight:bold;margin:0 0 8px">${escapeHtml(form.brandKicker || 'DISCOVER OMETEPE')}</p><strong style="font-size:23px;color:#FFFFFF">Ometepe Travel</strong></td></tr><tr><td style="padding:12px 14px 0">${heroImg}</td></tr><tr><td style="padding:28px 30px 32px"><h1 style="font-size:30px;line-height:1.15;color:#062C20;margin:0 0 16px">${escapeHtml(form.heroTitle)}</h1><p style="font-size:16px;line-height:1.7;color:#374A40;margin:0 0 22px">${escapeHtml(form.heroText)}</p>${button(form.heroButton,form.heroUrl)}</td></tr><tr><td style="padding:6px 22px 18px"><h2 style="font-size:23px;color:#062C20;margin:0 8px 12px">${escapeHtml(form.sectionTitle)}</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>${cards}</tr></table></td></tr><tr><td style="padding:24px 30px;background:#EDF4E5"><p style="margin:0 0 8px;font-size:12px;letter-spacing:1px;color:#0B480D;font-weight:bold">${escapeHtml(form.blogEyebrow || 'UNA GUÍA PARA TU VIAJE')}</p><h2 style="font-size:23px;line-height:1.25;color:#062C20;margin:0 0 12px">${escapeHtml(form.blogTitle)}</h2><p style="font-size:15px;line-height:1.7;color:#374A40;margin:0 0 18px">${escapeHtml(form.blogText)}</p>${blogButton}</td></tr><tr><td style="background:#062C20;padding:28px 30px;text-align:center"><p style="color:#FFFFFF;margin:0;font-size:16px">${escapeHtml(form.footerText)}</p><p style="color:#D5E89B;margin:8px 0 0;font-size:12px">Ometepe Travel · Nicaragua</p></td></tr><tr><td style="padding:20px 30px;background:#F3F6F0;color:#374A40;font-size:12px;line-height:1.65">Recibes este correo porque te suscribiste a nuestras novedades.<br>Para dejar de recibir correos, usa el enlace de cancelación incluido al final del mensaje.</td></tr></table></td></tr></table></body></html>`;
}
