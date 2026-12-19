import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../auth';
import { Badge, Card, PageHeader, Spinner } from '../components/ui';
import { fmtDate, initial, money, titleCase } from '../utils';

function Stat({ label, value, sub }) {
  return (
    <Card className="p-5">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-950">{value}</p>
      {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
    </Card>
  );
}

function Breakdown({ title, data }) {
  const entries = Object.entries(data || {});
  const total = entries.reduce((s, [, n]) => s + Number(n), 0) || 1;
  return (
    <Card className="p-5">
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <div className="mt-4 space-y-3">
        {entries.length === 0 && <p className="text-sm text-gray-500">No data yet</p>}
        {entries.map(([k, n]) => (
          <div key={k}>
            <div className="mb-1 flex justify-between text-xs text-gray-600">
              <span>{titleCase(k)}</span>
              <span className="font-semibold">{n}</span>
            </div>
            <div className="h-2 rounded-full bg-gray-100">
              <div className="h-2 rounded-full bg-brand-600" style={{ width: `${(Number(n) / total) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setData(data)).catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <>
      <PageHeader title="Dashboard" />

      <Card className="mb-6 flex items-center gap-4 p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-950 text-lg font-semibold text-white">
          {initial(user?.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-gray-950">Welcome</p>
          <p className="truncate text-sm text-gray-500">{user?.name}</p>
        </div>
        <button onClick={logout} title="Sign out" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
          <LogOut className="h-5 w-5" />
        </button>
      </Card>

      {!data && !error && <Spinner />}
      {error && <Card className="p-6 text-sm text-red-600">{error}</Card>}

      {data && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Users" value={data.stats.users} />
            <Stat label="Policies" value={data.stats.policies} sub={`${data.stats.active_policies} active`} />
            <Stat label="Claims" value={data.stats.claims} sub={`${data.stats.pending_claims} pending`} />
            <Stat label="Revenue" value={money(data.stats.revenue)} sub={`${data.stats.shops} shops`} />
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Breakdown title="Users by role" data={data.users_by_role} />
            <Breakdown title="Claims by status" data={data.claims_by_status} />
            <Breakdown title="Policies by status" data={data.policies_by_status} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h3 className="mb-3 text-sm font-semibold text-gray-900">Recent claims</h3>
              <ul className="divide-y divide-gray-100">
                {data.recent_claims.length === 0 && <li className="py-3 text-sm text-gray-500">No claims yet</li>}
                {data.recent_claims.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <Link to={`/claims/${c.id}/edit`} className="font-semibold text-brand-600 hover:underline">
                        {c.claim_number}
                      </Link>
                      <p className="truncate text-xs text-gray-500">
                        {c.user} · {fmtDate(c.created_at)}
                      </p>
                    </div>
                    <Badge value={c.status} />
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-5">
              <h3 className="mb-3 text-sm font-semibold text-gray-900">Recent policies</h3>
              <ul className="divide-y divide-gray-100">
                {data.recent_policies.length === 0 && <li className="py-3 text-sm text-gray-500">No policies yet</li>}
                {data.recent_policies.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <Link to={`/policies/${p.id}/edit`} className="font-semibold text-brand-600 hover:underline">
                        {p.policy_number}
                      </Link>
                      <p className="truncate text-xs text-gray-500">
                        {p.shop_name || '—'} · {p.plan_name} · {money(p.premium_amount)}
                      </p>
                    </div>
                    <Badge value={p.status} />
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
