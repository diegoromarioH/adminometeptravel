import React, { useState } from 'react';
import DataTable from '../components/DataTable';
import profiles from '../config/tables/profiles';
import ContactMessagesPage from './ContactMessagesPage';
import HostAccountsPage from './HostAccountsPage';

const groups = [
  ['admin', 'Administradores'],
  ['super_admin', 'Superadministradores'],
  ['host', 'Anfitriones'],
  ['guest', 'Viajeros'],
  ['other', 'Otros roles'],
];
const primaryRoles = new Set(['admin', 'super_admin', 'host', 'guest']);

export default function ProfilesPage() {
  const [group, setGroup] = useState('admin');
  const [section, setSection] = useState('profiles');

  return (
    <div className="ot-boats">
      <nav className="ot-boat-tabs" aria-label="Usuarios y alianzas">
        {[['profiles', 'Usuarios por rol'], ['access', 'Accesos de anfitriones'], ['alliances', 'Solicitudes de alianzas']].map(([key, label]) => (
          <button key={key} type="button" aria-pressed={section === key}
            className={'ro-btn ' + (section === key ? 'ro-btn-primary' : 'ro-btn-ghost')}
            onClick={() => setSection(key)}>{label}</button>
        ))}
      </nav>
      {section === 'profiles' && <>
        <nav className="ot-boat-tabs" aria-label="Filtrar usuarios por rol">
          {groups.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={group === key}
              className={'ro-btn ' + (group === key ? 'ro-btn-primary' : 'ro-btn-ghost')}
              onClick={() => setGroup(key)}>{label}</button>
          ))}
        </nav>
        <DataTable table={profiles} rowFilter={row => group === 'other' ? !primaryRoles.has(row.role) : row.role === group} />
      </>}
      {section === 'access' && <HostAccountsPage />}
      {section === 'alliances' && <ContactMessagesPage />}
    </div>
  );
}
