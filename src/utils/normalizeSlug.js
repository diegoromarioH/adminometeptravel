// Keep all new public paths canonical and lowercase before saving.
export function normalizeCatalogSlug(value){
 return String(value||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
}
