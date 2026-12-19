import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useToast } from './ui';

/** Shared create/edit logic for resource forms. */
export default function useResourceForm({ endpoint, id, initial, fromApi = (x) => x, toPayload = (x) => x, listPath }) {
  const nav = useNavigate();
  const toast = useToast();
  const isEdit = !!id;

  const [form, setForm] = useState(initial);
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    api
      .get(`${endpoint}/${id}`)
      .then(({ data }) => {
        setRecord(data.data);
        setForm({ ...initial, ...fromApi(data.data) });
      })
      .catch((e) => setLoadError(errMsg(e)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, id]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const bind = (k) => ({
    value: form[k] ?? '',
    onChange: (e) => set(k, e.target.value),
    error: errors[k]?.[0],
  });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (isEdit) await api.put(`${endpoint}/${id}`, toPayload(form));
      else await api.post(endpoint, toPayload(form));
      toast.success(isEdit ? 'Changes saved' : 'Created successfully');
      nav(listPath);
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        toast.error(err.response.data.message || 'Please fix the errors');
      } else {
        toast.error(errMsg(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await api.delete(`${endpoint}/${id}`);
      toast.success('Deleted');
      nav(listPath);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return { form, set, bind, record, loading, saving, errors, loadError, submit, remove, isEdit };
}

let optionsCache = null;
export function useOptions() {
  const [data, setData] = useState(optionsCache || { users: [], policies: [], shops: [] });
  useEffect(() => {
    api.get('/admin/options').then(({ data }) => {
      optionsCache = data;
      setData(data);
    }).catch(() => {});
  }, []);
  return data;
}
