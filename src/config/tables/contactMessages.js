import { MessageSquare } from 'lucide-react';
import { FIELD } from '../../lib/fieldTypes';

const contactMessages = {
  key: "contact_messages",
  label: "Alianzas y consultas",
  icon: MessageSquare,
  group: "Config y personas",
  path: "/config/contact-messages",
  orderBy: "created_at",
  ascending: false,
  readOnly: true,
  list: ["type", "name", "email", "created_at"],
  columns: [
    { key: "type", label: "Tipo", type: FIELD.TEXT },
    { key: "name", label: "Nombre", type: FIELD.TEXT },
    { key: "email", label: "Correo", type: FIELD.TEXT },
    { key: "phone", label: "Teléfono / WhatsApp", type: FIELD.TEXT },
    { key: "business_type", label: "Tipo de negocio", type: FIELD.TEXT },
    { key: "latitude", label: "Latitud del pin", type: FIELD.NUMBER },
    { key: "longitude", label: "Longitud del pin", type: FIELD.NUMBER },
    { key: "message", label: "Mensaje", type: FIELD.TEXTAREA },
  ],
};

export default contactMessages;
