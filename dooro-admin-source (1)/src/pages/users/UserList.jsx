import DataTable from '../../components/DataTable';
import useList from '../../components/useList';
import { Badge, ButtonLink, EditLink, PageHeader, Select } from '../../components/ui';
import { ROLES, fmtDateTime, initial, opts } from '../../utils';

export default function UserList() {
  const list = useList('/admin/users');
  const { params, set } = list;

  const columns = [
    {
      key: 'name', label: 'Name', sortable: true,
      render: (u) => (
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-950 text-xs font-semibold text-white">
            {initial(u.name)}
          </span>
          <span className="font-medium text-gray-900">{u.name}</span>
        </div>
      ),
    },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone', label: 'Phone', render: (u) => u.phone || '—' },
    { key: 'role', label: 'Role', sortable: true, render: (u) => <Badge value={u.role} /> },
    {
      key: 'email_verified_at', label: 'Email verified at', sortable: true,
      render: (u) => (u.email_verified_at ? fmtDateTime(u.email_verified_at) : ''),
    },
    { key: 'actions', label: '', className: 'text-right', render: (u) => <EditLink to={`/users/${u.id}/edit`} /> },
  ];

  const filters = (
    <Select
      value={params.role || ''}
      onChange={(e) => set({ role: e.target.value })}
      placeholder="All roles"
      options={opts(ROLES)}
    />
  );

  return (
    <>
      <PageHeader title="Users" actions={<ButtonLink to="/users/new">New user</ButtonLink>} />
      <DataTable list={list} columns={columns} filters={filters} />
    </>
  );
}
