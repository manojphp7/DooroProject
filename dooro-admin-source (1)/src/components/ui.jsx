import { createContext, useCallback, useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, SquarePen, X } from 'lucide-react';
import { titleCase } from '../utils';

export const cx = (...a) => a.filter(Boolean).join(' ');

/* ---------- Buttons ---------- */
const variants = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  ghost: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-300',
};
const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed';

export function Button({ variant = 'primary', loading = false, disabled = false, className, children, ...rest }) {
  return (
    <button className={cx(btnBase, variants[variant], className)} disabled={loading || disabled} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function ButtonLink({ to, variant = 'primary', className, children }) {
  return (
    <Link to={to} className={cx(btnBase, variants[variant], className)}>
      {children}
    </Link>
  );
}

export function EditLink({ to }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
      <SquarePen className="h-4 w-4" /> Edit
    </Link>
  );
}

/* ---------- Layout bits ---------- */
export function Card({ className, children }) {
  return <div className={cx('rounded-xl border border-gray-200 bg-white shadow-sm', className)}>{children}</div>;
}

export function PageHeader({ title, actions }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-bold tracking-tight text-gray-950">{title}</h1>
      {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
    </div>
  );
}

/* ---------- Form fields ---------- */
export function Field({ label, required, error, hint, children }) {
  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-sm font-semibold text-gray-900">
          {label}
          {required && <sup className="ml-0.5 text-red-600">*</sup>}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

const inputCls = (error) =>
  cx(
    'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 disabled:bg-gray-50 disabled:text-gray-500',
    error ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:border-brand-500 focus:ring-brand-100'
  );

export function Input({ label, required, error, hint, className, ...rest }) {
  return (
    <Field label={label} required={required} error={error} hint={hint}>
      <input className={cx(inputCls(error), className)} {...rest} />
    </Field>
  );
}

export function Textarea({ label, required, error, hint, rows = 4, ...rest }) {
  return (
    <Field label={label} required={required} error={error} hint={hint}>
      <textarea rows={rows} className={inputCls(error)} {...rest} />
    </Field>
  );
}

export function Select({ label, required, error, hint, options = [], placeholder, className, ...rest }) {
  return (
    <Field label={label} required={required} error={error} hint={hint}>
      <select className={cx(inputCls(error), className)} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </Field>
  );
}

export function Checkbox({ label, hint, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={onChange}
        className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-brand-600"
      />
      <span>
        <span className="block text-sm font-semibold text-gray-900">{label}</span>
        {hint && <span className="block text-xs text-gray-500">{hint}</span>}
      </span>
    </label>
  );
}

/* ---------- Badge ---------- */
const tones = {
  green: 'bg-green-100 text-green-700',
  amber: 'bg-amber-100 text-amber-800',
  blue: 'bg-blue-100 text-blue-700',
  red: 'bg-red-100 text-red-700',
  gray: 'bg-gray-100 text-gray-700',
  brand: 'bg-brand-100 text-brand-700',
};
const toneOf = {
  active: 'green', paid: 'green', approved: 'green',
  pending: 'amber', processing: 'blue',
  admin: 'brand', technician: 'blue', customer: 'gray',
  rejected: 'red', failed: 'red', cancelled: 'red',
  expired: 'gray', refunded: 'gray',
};

export function Badge({ value, tone }) {
  if (!value) return <span className="text-gray-400">—</span>;
  return (
    <span className={cx('inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone || toneOf[value] || 'gray'])}>
      {titleCase(value)}
    </span>
  );
}

/* ---------- Confirm modal ---------- */
export function Confirm({ open, title, message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);
  if (!open) return null;
  const go = async () => {
    setBusy(true);
    try { await onConfirm(); } finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <p className="mt-2 text-sm text-gray-600">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Button>
          <Button variant="danger" onClick={go} loading={busy}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Toasts ---------- */
const ToastCtx = createContext(null);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const push = useCallback((type, text) => {
    const id = Math.random().toString(36).slice(2);
    setItems((l) => [...l, { id, type, text }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 4000);
  }, []);

  const api = {
    success: (t) => push('success', t),
    error: (t) => push('error', t),
  };

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
        {items.map((t) => (
          <div
            key={t.id}
            className={cx(
              'pointer-events-auto flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-lg',
              t.type === 'error' ? 'bg-red-600' : 'bg-gray-900'
            )}
          >
            {t.text}
            <button onClick={() => setItems((l) => l.filter((x) => x.id !== t.id))}>
              <X className="h-4 w-4 opacity-70" />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
