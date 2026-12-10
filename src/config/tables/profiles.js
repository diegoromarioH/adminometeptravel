import { Users } from 'lucide-react';
import { FIELD } from '../../lib/fieldTypes';

const roles = {
  super_admin: 'Superadministrador',
  admin: 'Administrador',
  host: 'Anfitrión',
  guest: 'Viajero',
  editor: 'Editor',
  marketing: 'Marketing',
  support: 'Soporte',
  viewer: 'Consulta',
};

const profiles = {
  key: "profiles",
  label: "Usuarios y roles",
  icon: Users,
  group: "Config y personas",
  path: "/config/profiles",
  orderBy: "created_at",
  ascending: false,
  list: ["full_name", "email", "role", "active"],
  columns: [
    { key: "id", label: "ID de usuario (auth)", type: FIELD.TEXT, required: true },
    { key: "full_name", label: "Nombre completo", type: FIELD.TEXT },
    { key: "email", label: "Correo", type: FIELD.TEXT },
    { key: "role", label: "Rol", type: FIELD.SELECT, options: Object.entries(roles).map(([value, label]) => ({ value, label })), format: value => roles[value] || value },
    { key: "avatar_url", label: "Avatar", type: FIELD.IMAGE, bucket: "media" },
    { key: "active", label: "Activo", type: FIELD.BOOL },
  ],
};

export default profiles;

