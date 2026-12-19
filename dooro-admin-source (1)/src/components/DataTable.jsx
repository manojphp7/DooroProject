import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Card, Spinner, cx } from './ui';

function SearchBox({ value, onChange }) {
  const [v, setV] = useState(value || '');
  useEffect(() => setV(value || ''), [value]);
  useEffect(() => {
    const t = setTimeout(() => {
      if (v !== (value || '')) onChange(v);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v]);

  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder="Search"
        className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
      />
    </div>
  );
}

/**
 * columns: [{ key, label, render?(row), sortable?, className? }]
 */
export default function DataTable({ list, columns, filters, empty = 'No records found' }) {
  const { rows, meta, loading, error, params, set } = list;

  const toggleSort = (key) => {
    const dir = params.sort === key && params.dir === 'asc' ? 'desc' : 'asc';
    set({ sort: key, dir });
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center">
        <SearchBox value={params.q} onChange={(q) => set({ q })} />
        {filters && <div className="flex flex-wrap gap-2 sm:ml-auto">{filters}</div>}
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={cx('whitespace-nowrap px-4 py-3 text-left font-semibold text-gray-900', c.className)}
                >
                  {c.sortable ? (
                    <button onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 hover:text-brand-700">
                      {c.label}
                      {params.sort === c.key &&
                        (params.dir === 'asc' ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />)}
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50/70">
                {columns.map((c) => (
                  <td key={c.key} className={cx('whitespace-nowrap px-4 py-3 text-gray-700', c.className)}>
                    {c.render ? c.render(row) : row[c.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {loading && <Spinner />}
      {!loading && error && <p className="p-6 text-center text-sm text-red-600">{error}</p>}
      {!loading && !error && rows.length === 0 && (
        <p className="p-10 text-center text-sm text-gray-500">{empty}</p>
      )}

      {meta && (
        <div className="flex flex-col items-center gap-3 border-t border-gray-200 p-4 sm:flex-row sm:justify-between">
          <p className="text-xs text-gray-500">
            {meta.total ? `${meta.from}–${meta.to} of ${meta.total}` : '0 results'}
          </p>
          <div className="flex items-center gap-2">
            <select
              value={meta.per_page}
              onChange={(e) => set({ per_page: e.target.value })}
              className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm"
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <button
              disabled={meta.current_page <= 1}
              onClick={() => set({ page: meta.current_page - 1 })}
              className="rounded-lg border border-gray-300 bg-white p-1.5 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm text-gray-700">
              {meta.current_page} / {meta.last_page}
            </span>
            <button
              disabled={meta.current_page >= meta.last_page}
              onClick={() => set({ page: meta.current_page + 1 })}
              className="rounded-lg border border-gray-300 bg-white p-1.5 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
