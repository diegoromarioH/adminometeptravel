import { Bike } from 'lucide-react';
import { FIELD } from '../../lib/fieldTypes';

const motorcycles = {
  key: "motorcycles",
  label: "Motos",
  singularLabel: "moto",
  icon: Bike,
  group: "Movilidad",
  path: "/movilidad/motorcycles",
  orderBy: "sort_order",
  ascending: true,
  imageField: "main_image_url",
  list: ["name", "motorcycle_type", "price_from", "active", "featured"],
  columns: [
    { key: "deposit_terms", label: "Condiciones del depósito", type: FIELD.TEXTAREA },
    { key: "delivery_area", label: "Zona de entrega", type: FIELD.TEXT },

    { key: "name", label: "Nombre", type: FIELD.TEXT, required: true },
    { key: "slug", label: "Slug", type: FIELD.TEXT, required: true },
    { key: "motorcycle_type", label: "Tipo", type: FIELD.SELECT, options: ["Scooter", "Scooter automática", "Motocicleta manual", "Cuatrimoto", "Bicicleta eléctrica"] },
    { key: "description", label: "Descripción", type: FIELD.TEXTAREA },
    { key: "capacity", label: "Capacidad (personas)", type: FIELD.NUMBER },
    { key: "requirements", label: "Requisitos", type: FIELD.ARRAY },
    { key: "price_from", label: "Precio desde", type: FIELD.NUMBER, format: v => String.fromCharCode(36)+Number(v).toLocaleString('es-NI',{maximumFractionDigits:2}) },
    { key: "currency", label: "Moneda", type: FIELD.TEXT },
    { key: "main_image_url", label: "Imagen principal", type: FIELD.IMAGE, bucket: "media" },
    { key: "active", label: "Activo", type: FIELD.BOOL },
    { key: "featured", label: "Destacado", type: FIELD.BOOL },
    { key: "sort_order", label: "Orden", type: FIELD.NUMBER },
    { key: "metadata", label: "Metadata (JSON)", type: FIELD.JSON },
  ],
};

export default motorcycles;
 + Number(v).toLocaleString('es-NI',{maximumFractionDigits:2}) },
    { key: "currency", label: "Moneda", type: FIELD.TEXT },
    { key: "main_image_url", label: "Imagen principal", type: FIELD.IMAGE, bucket: "media" },
    { key: "active", label: "Activo", type: FIELD.BOOL },
    { key: "featured", label: "Destacado", type: FIELD.BOOL },
    { key: "sort_order", label: "Orden", type: FIELD.NUMBER },
    { key: "metadata", label: "Metadata (JSON)", type: FIELD.JSON },
  ],
};

export default motorcycles;
 + Number(v).toLocaleString('es-NI',{maximumFractionDigits:2}) },
    { key: "currency", label: "Moneda", type: FIELD.TEXT },
    { key: "main_image_url", label: "Imagen principal", type: FIELD.IMAGE, bucket: "media" },
    { key: "active", label: "Activo", type: FIELD.BOOL },
    { key: "featured", label: "Destacado", type: FIELD.BOOL },
    { key: "sort_order", label: "Orden", type: FIELD.NUMBER },
    { key: "metadata", label: "Metadata (JSON)", type: FIELD.JSON },
  ],
};

export default motorcycles;
 + Number(v).toLocaleString('es-NI',{maximumFractionDigits:2}) },
    { key: "currency", label: "Moneda", type: FIELD.TEXT },
    { key: "main_image_url", label: "Imagen principal", type: FIELD.IMAGE, bucket: "media" },
    { key: "active", label: "Activo", type: FIELD.BOOL },
    { key: "featured", label: "Destacado", type: FIELD.BOOL },
    { key: "sort_order", label: "Orden", type: FIELD.NUMBER },
    { key: "metadata", label: "Metadata (JSON)", type: FIELD.JSON },
  ],
};

export default motorcycles;
