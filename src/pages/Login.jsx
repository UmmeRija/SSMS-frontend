import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Building, ShieldCheck, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Input, Label } from '../components/ui/Field';
import Button from '../components/ui/Button';

const demoAccounts = [
  { role: 'Administrator', username: 'admin', password: 'admin123' },
  { role: 'Resident', username: 'ahmed.raza', password: 'resident123' },
  { role: 'Security Guard', username: 'gate.usman', password: 'guard123' },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    const from = location.state?.from || `/${user.role}/dashboard`;
    return <Navigate to={from} replace />;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    // fake a small delay so it doesn't feel like the login just teleports through
    setTimeout(() => {
      const result = login(username, password);
      setLoading(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      navigate(`/${result.user.role}/dashboard`);
    }, 350);
  }

  function fillDemo(acc) {
    setUsername(acc.username);
    setPassword(acc.password);
    setError('');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-50 px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-xl border border-ink-200 bg-white shadow-sm lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-brand-700 p-8 text-brand-50 lg:flex">
          <div className="flex items-center gap-2">
            <Building size={20} />
            <span className="font-semibold">SmartSociety</span>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-white">Clifton Heights Society</h2>
            <p className="mt-2 text-sm text-brand-100">
              Maintenance billing, visitor gate passes, complaints and amenity bookings, all in one place
              for residents, guards and the management office.
            </p>
          </div>
          <p className="flex items-center gap-2 text-xs text-brand-200">
            <ShieldCheck size={14} /> Role-based access for Admin, Resident & Guard accounts
          </p>
        </div>

        <div className="p-8">
          <h1 className="text-lg font-semibold text-ink-900">Sign in to your account</h1>
          <p className="mt-1 text-sm text-ink-500">Use one of the demo accounts below or your own credentials.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="username">Username</Label>
              <Input id="username" autoFocus value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. ahmed.raza" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>

            {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-6 rounded-md border border-ink-100 bg-ink-50 p-3">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-500">Demo accounts</p>
            <div className="space-y-1.5">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.username}
                  onClick={() => fillDemo(acc)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-white"
                >
                  <span className="text-ink-700">{acc.role}</span>
                  <span className="font-mono text-xs text-ink-400">{acc.username}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
