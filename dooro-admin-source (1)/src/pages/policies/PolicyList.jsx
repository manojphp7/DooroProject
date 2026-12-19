import DataTable from '../../components/DataTable';
import useList from '../../components/useList';
import { Badge, EditLink, PageHeader, Select } from '../../components/ui';
import { PAYMENT_STATUS, POLICY_STATUS, fmtDate, money, opts } from '../../utils';

export default function PolicyList() {
  const list = useList('/admin/policies');
  const { params, set } = list;

  const columns = [
    { key: 'policy_number', label: 'Policy number', sortable: true, render: (p) => <span className="font-medium text-gray-900">{p.policy_number}</span> },
    { key: 'shop', label: 'Shop', render: (p) => p.shop?.shop_name || '—' },
    { key: 'owner', label: 'Owner', render: (p) => p.shop?.owner?.name || '—' },
    { key: 'plan_name', label: 'Plan', sortable: true },
    { key: 'premium_amount', label: 'Premium', sortable: true, render: (p) => money(p.premium_amount) },
    { key: 'status', label: 'Status', sortable: true, render: (p) => <Badge value={p.status} /> },
    { key: 'payment_status', label: 'Payment', sortable: true, render: (p) => <Badge value={p.payment_status} /> },
    { key: 'start_date', label: 'Start', sortable: true, render: (p) => fmtDate(p.start_date) },
    { key: 'end_date', label: 'End', sortable: true, render: (p) => fmtDate(p.end_date) },
    { key: 'actions', label: '', className: 'text-right', render: (p) => <EditLink to={`/policies/${p.id}/edit`} /> },
  ];

  const filters = (
    <>
      <Select
        value={params.status || ''}
        onChange={(e) => set({ status: e.target.value })}
        placeholder="All statuses"
        options={opts(POLICY_STATUS)}
      />
      <Select
        value={params.payment_status || ''}
        onChange={(e) => set({ payment_status: e.target.value })}
        placeholder="All payments"
        options={opts(PAYMENT_STATUS)}
      />
    </>
  );

  return (
    <>
      <PageHeader title="Policies" />
      <DataTable list={list} columns={columns} filters={filters} />
    </>
  );
}
