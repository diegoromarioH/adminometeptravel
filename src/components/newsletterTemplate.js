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
    subject:'🌿 Un nuevo año para seguir explorando Ometepe',
    preheader:'Un abrazo de fin de año desde la isla, con deseos de salud, calma y muchos caminos por recorrer.',
    heroTitle:'Gracias por caminar con nosotros',
    heroText:'Cerramos el año con el corazón lleno de gratitud. Gracias por dejarnos acompañarte a descubrir Ometepe, sus paisajes, sus caminos y la gente que hace especial a esta isla.',
    heroImage:'',
    heroButton:'',
    heroUrl:'',
    sectionTitle:'Que el nuevo año nos encuentre en el camino',
    cards:[
      {title:'Más amaneceres y caminos',text:'Que vengan días para explorar sin prisa, descubrir un rincón nuevo y dejarse sorprender por la isla.',image:'',url:''},
      {title:'Ometepe siempre te espera',text:'Aquí seguiremos, compartiendo rutas, historias y experiencias para cuando llegue el momento de volver.',image:'',url:''}
    ],
    blogEyebrow:'UN MENSAJE DESDE LA ISLA',
    blogTitle:'Nos vemos en Ometepe',
    blogText:'Que el nuevo año llegue con salud, calma, muchos viajes y momentos que te hagan sonreír. Gracias por ser parte de esta comunidad que lleva a Ometepe en el corazón.',
    blogButton:'',
    blogUrl:'',
    footerText:'Con cariño, el equipo de Ometepe Travel 💚',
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
export function renderNewsletterEmail(form) {
  const heroImg=blockImage(form.heroImage,form.heroTitle);
  const cards=(form.cards||[]).slice(0,2).map(c=>`<td width="50%" valign="top" style="padding:8px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #DCE5D9;border-radius:14px;background:#FFFFFF"><tr><td style="padding:8px">${blockImage(c.image,c.title)||'<div style="height:18px;background:#EDF4E5;border-radius:8px"></div>'}</td></tr><tr><td style="padding:12px 14px 18px"><h3 style="color:#062C20;margin:0 0 9px;font-size:17px">${escapeHtml(c.title)}</h3><p style="color:#374A40;line-height:1.6;font-size:14px;margin:0 0 14px">${escapeHtml(c.text)}</p>${button('Descubrir →',c.url)}</td></tr></table></td>`).join('');
  const preheader=escapeHtml(form.preheader||'');
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#F8F7F2;color:#062C20;font-family:Arial,Helvetica,sans-serif"><div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#F8F7F2" style="padding:24px 10px;background:#F8F7F2"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:20px;overflow:hidden"><tr><td style="padding:22px 28px;background:#062C20;color:#FFFFFF"><p style="color:#D5E89B;letter-spacing:1px;font-size:11px;font-weight:bold;margin:0 0 8px">${escapeHtml(form.brandKicker || 'DISCOVER OMETEPE')}</p><strong style="font-size:23px;color:#FFFFFF">Ometepe Travel</strong></td></tr><tr><td style="padding:12px 14px 0">${heroImg}</td></tr><tr><td style="padding:28px 30px 32px"><h1 style="font-size:30px;line-height:1.15;color:#062C20;margin:0 0 16px">${escapeHtml(form.heroTitle)}</h1><p style="font-size:16px;line-height:1.7;color:#374A40;margin:0 0 22px">${escapeHtml(form.heroText)}</p>${button(form.heroButton,form.heroUrl)}</td></tr><tr><td style="padding:6px 22px 18px"><h2 style="font-size:23px;color:#062C20;margin:0 8px 12px">${escapeHtml(form.sectionTitle)}</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>${cards}</tr></table></td></tr><tr><td style="padding:24px 30px;background:#EDF4E5"><p style="margin:0 0 8px;font-size:12px;letter-spacing:1px;color:#0B480D;font-weight:bold">${escapeHtml(form.blogEyebrow || 'UNA GUÍA PARA TU VIAJE')}</p><h2 style="font-size:23px;line-height:1.25;color:#062C20;margin:0 0 12px">${escapeHtml(form.blogTitle)}</h2><p style="font-size:15px;line-height:1.7;color:#374A40;margin:0 0 18px">${escapeHtml(form.blogText)}</p>${form.blogButton === '' ? '' : button(form.blogButton || 'Leer el blog',form.blogUrl)}</td></tr><tr><td style="background:#062C20;padding:28px 30px;text-align:center"><p style="color:#FFFFFF;margin:0;font-size:16px">${escapeHtml(form.footerText)}</p><p style="color:#D5E89B;margin:8px 0 0;font-size:12px">Ometepe Travel · Nicaragua</p></td></tr><tr><td style="padding:20px 30px;background:#F3F6F0;color:#374A40;font-size:12px;line-height:1.65">Recibes este correo porque te suscribiste a nuestras novedades.<br>Para dejar de recibir correos, usa el enlace de cancelación incluido al final del mensaje.</td></tr></table></td></tr></table></body></html>`;
}
