import DataTable from '../../components/DataTable';
import useList from '../../components/useList';
import { Badge, EditLink, PageHeader, Select } from '../../components/ui';
import { CLAIM_STATUS, fmtDate, money, opts } from '../../utils';

export default function ClaimList() {
  const list = useList('/admin/claims');
  const { params, set } = list;

  const columns = [
    { key: 'claim_number', label: 'Claim number', sortable: true, render: (c) => <span className="font-medium text-gray-900">{c.claim_number}</span> },
    { key: 'user', label: 'User', render: (c) => c.user?.name || '—' },
    { key: 'policy', label: 'Policy', render: (c) => c.policy?.policy_number || '—' },
    { key: 'reason', label: 'Reason', render: (c) => <span className="block max-w-[14rem] truncate">{c.reason}</span> },
    { key: 'claim_amount', label: 'Claim amount', sortable: true, render: (c) => money(c.claim_amount) },
    { key: 'status', label: 'Status', sortable: true, render: (c) => <Badge value={c.status} /> },
    { key: 'images_count', label: 'Images' },
    { key: 'created_at', label: 'Created', sortable: true, render: (c) => fmtDate(c.created_at) },
    { key: 'actions', label: '', className: 'text-right', render: (c) => <EditLink to={`/claims/${c.id}/edit`} /> },
  ];

  const filters = (
    <Select
      value={params.status || ''}
      onChange={(e) => set({ status: e.target.value })}
      placeholder="All statuses"
      options={opts(CLAIM_STATUS)}
    />
  );

  return (
    <>
      <PageHeader title="Claims" />
      <DataTable list={list} columns={columns} filters={filters} />
    </>
  );
}
