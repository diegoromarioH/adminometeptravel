import { ClipboardList } from 'lucide-react';
import { FIELD } from '../../lib/fieldTypes';

const serviceReservations = {
  key: "reservations",
  label: "Reservas y servicios",
  noDelete: true,
  icon: ClipboardList,
  group: "Ventas",
  path: "/ventas/reservations",
  orderBy: "created_at",
  ascending: false,
  list: ["reservation_code", "target_type", "target_slug", "status", "starts_on"],
  columns: [
    { key: "request_id", label: "Solicitud", type: FIELD.FK, table: "requests", display: "code" },
    { key: "reservation_code", label: "Código de reserva", type: FIELD.TEXT },
    { key: "target_type", label: "Tipo de servicio", type: FIELD.SELECT, required: true, options: [
      { value: "accommodation", label: "Alojamiento" },
      { value: "motorcycle", label: "Moto" },
      { value: "experience", label: "Experiencia" },
    ] },
    { key: "target_id", label: "ID del servicio (opcional)", type: FIELD.TEXT },
    { key: "target_slug", label: "Slug del servicio", type: FIELD.TEXT },
    { key: "customer_name", label: "Nombre del cliente", required: true, type: FIELD.TEXT },
    { key: "customer_email", label: "Correo del cliente", type: FIELD.TEXT },
    { key: "customer_whatsapp", label: "WhatsApp del cliente", type: FIELD.TEXT },
    { key: "starts_on", label: "Fecha de inicio", type: FIELD.DATE },
    { key: "ends_on", label: "Fecha de fin", type: FIELD.DATE },
    { key: "total_amount", label: "Monto total", type: FIELD.NUMBER },
    { key: "currency", label: "Moneda", type: FIELD.TEXT },
    { key: "commission_percent", label: "Comisión (%)", type: FIELD.NUMBER },
    { key: "commission_amount", label: "Monto de comisión", type: FIELD.NUMBER },
    { key: "status", label: "Estado", type: FIELD.SELECT, required: true, options: ["pending", "confirmed", "completed", "cancelled", "no_show"] },
    { key: "payment_status", label: "Estado del pago", type: FIELD.SELECT, options: ["pending", "partial", "paid", "refunded", "failed"] },
    { key: "metadata", label: "Metadata (JSON)", type: FIELD.JSON },
  ],
};

export default serviceReservations;
