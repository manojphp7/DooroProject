import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api';

/** Paginated list whose state (page, q, sort, filters) lives in the URL. */
export default function useList(endpoint) {
  const [sp, setSp] = useSearchParams();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const qs = sp.toString();

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    api
      .get(`${endpoint}?${qs}`)
      .then(({ data }) => {
        if (!alive) return;
        setRows(data.data);
        setMeta({
          current_page: data.current_page,
          last_page: data.last_page,
          per_page: data.per_page,
          total: data.total,
          from: data.from,
          to: data.to,
        });
      })
      .catch((e) => alive && setError(errMsg(e)))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [endpoint, qs]);

  const set = useCallback(
    (patch) => {
      setSp(
        (prev) => {
          const n = new URLSearchParams(prev);
          Object.entries(patch).forEach(([k, v]) => {
            if (v === '' || v == null) n.delete(k);
            else n.set(k, v);
          });
          if (!('page' in patch)) n.delete('page');
          return n;
        },
        { replace: true }
      );
    },
    [setSp]
  );

  return { rows, meta, loading, error, params: Object.fromEntries(sp), set };
}
