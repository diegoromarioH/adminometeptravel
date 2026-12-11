import { Newspaper } from 'lucide-react';
import { FIELD } from '../../lib/fieldTypes';

// El formulario general se mantiene compatible con la tabla existente.
const blogPosts = {
  key: 'blog_posts',
  label: 'Artículos del blog',
  singularLabel: 'artículo',
  icon: Newspaper,
  group: 'Contenido',
  path: '/contenido/blog-posts',
  orderBy: 'created_at',
  ascending: false,
  imageField: 'cover_image_url',
  list: ['title', 'category_id', 'status', 'published_at', 'featured'],
  deriveOnSave: (form) => {
    const row = { ...form };
    const makeSlug = (value) => String(value || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!String(row.slug || '').trim()) row.slug = makeSlug(row.title);
    if (!row.status) row.status = 'draft';
    if (row.status === 'published' && !row.published_at) row.published_at = new Date().toISOString();
    return row;
  },
  columns: [
    { key: 'title', label: 'Título del artículo', type: FIELD.TEXT, required: true },
    { key: 'slug', label: 'Dirección URL (opcional: se genera a partir del título)', type: FIELD.TEXT },
    { key: 'excerpt', label: 'Resumen para la portada y buscadores', type: FIELD.TEXTAREA },
    { key: 'cover_image_url', label: 'Imagen principal / portada', type: FIELD.IMAGE, bucket: 'blog' },
    { key: 'category_id', label: 'Categoría', type: FIELD.FK, table: 'blog_categories', display: 'name' },
    { key: 'content_html', label: 'Escribe tu artículo', type: FIELD.RICHTEXT, bucket: 'blog' },
    { key: 'author_name', label: 'Nombre del autor', type: FIELD.TEXT },
    { key: 'status', label: 'Estado (Borrador / Publicado / Archivado)', type: FIELD.SELECT, options: ['draft', 'published', 'archived'] },
    { key: 'published_at', label: 'Fecha de publicación (automática si publicas)', type: FIELD.DATETIME },
    { key: 'featured', label: 'Destacar en el blog', type: FIELD.BOOL },
    { key: 'reading_minutes', label: 'Tiempo estimado de lectura (minutos)', type: FIELD.NUMBER },
    { key: 'content', label: 'Bloques estructurados (avanzado, opcional)', type: FIELD.JSON },
    { key: 'metadata', label: 'Metadatos adicionales (avanzado, opcional)', type: FIELD.JSON },
  ],
};
export default blogPosts;
