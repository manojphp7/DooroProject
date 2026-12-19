import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../auth';
import { errMsg } from '../api';
import { Button } from '../components/ui';

const field =
  'block w-full rounded-lg border border-white/10 bg-[#2b3142] px-3 py-2.5 text-sm text-white placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30';

export default function Login() {
  const { user, login } = useAuth();
  const loc = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={loc.state?.from?.pathname || '/'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password, remember);
    } catch (err) {
      const first = err.response?.data?.errors && Object.values(err.response.data.errors)[0]?.[0];
      setError(first || errMsg(err));
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090b] px-4">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#18181b] p-8 shadow-2xl">
        <p className="text-center text-xl font-bold text-white">Dooro</p>
        <h1 className="mt-3 text-center text-3xl font-bold text-white">Sign in</h1>

        <form onSubmit={submit} className="mt-8 space-y-5">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-white">
              Email address<sup className="ml-0.5 text-red-500">*</sup>
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={field}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-white">
              Password<sup className="ml-0.5 text-red-500">*</sup>
            </label>
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${field} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-gray-400 hover:text-white"
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-white">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-transparent accent-brand-600"
            />
            Remember me
          </label>

          <Button type="submit" loading={loading} className="w-full py-2.5">
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
}
