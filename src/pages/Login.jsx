import { useState } from 'react';
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Loader2, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Label } from '../components/ui/Field';
import Button from '../components/ui/Button';
import { LogoWordmark } from '../components/Logo';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    const from = location.state?.from || `/${user.role}/dashboard`;
    return <Navigate to={from} replace />;
  }

  async function handleSignIn(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password);
      
      if (!res.ok) {
        setError(res.error || 'Login failed. Please check credentials.');
        setLoading(false);
        return;
      }

      setLoading(false);
      
      const userRole = res.user?.role || 'resident';
      navigate(`/${userRole}/dashboard`);
    } catch (err) {
      setLoading(false);
      setError('Server connection failed. Please try again.');
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 selection:bg-cyan-500 selection:text-white">
      {/* Background Decorator Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-[36rem] rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-blue-600/10 blur-[100px] pointer-events-none" />

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-[2.5rem] border border-white/10 bg-slate-900/80 shadow-2xl backdrop-blur-xl lg:grid-cols-2">
        {/* Left Side: Brand & Feature Showcase */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-10 text-white lg:flex border-r border-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(6,182,212,0.15),transparent_50%)] pointer-events-none" />
          
          <div className="relative z-10">
            <Link to="/" className="inline-block transition-opacity hover:opacity-90">
              <LogoWordmark size={32} subText="Clifton Heights Society" />
            </Link>
          </div>

          <div className="relative z-10 my-auto py-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
              <Sparkles size={13} className="text-cyan-400" />
              Smart Residential Governance
            </div>
            
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white leading-tight">
              Welcome back to your digital portal.
            </h2>
            
            <p className="mt-3 text-xs leading-6 text-slate-400">
              Effortless gate entry passes, automated monthly maintenance bills, amenity reservations, and direct communication with administrative management.
            </p>

            <div className="mt-6 space-y-2.5">
              {[
                'Instant QR Guest Pass Verification',
                'Transparent Digital Maintenance Receipts',
                'Live Complaint & Service Ticket Dispatch',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle2 size={15} className="text-cyan-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-white/10">
            <p className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
              <ShieldCheck size={15} className="text-cyan-400" />
              Role-based secure access for Residents, Guards & Admins
            </p>
          </div>
        </div>

        {/* Right Side: Auth Form Container */}
        <div className="relative z-20 flex flex-col justify-center p-8 sm:p-10 bg-slate-900/50">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition-colors hover:text-cyan-400 mb-6 w-fit"
          >
            <ArrowLeft size={14} /> Back to main landing
          </Link>

          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Sign in to portal
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Enter your credentials to access your dashboard.
            </p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <Label htmlFor="signin-email" className="text-xs text-slate-300">
                Email Address
              </Label>
              <input 
                id="signin-email" 
                type="email" 
                autoFocus 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="e.g. resident@smartsociety.pk" 
                required 
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition-all"
              />
            </div>

            <div>
              <Label htmlFor="signin-password" className="text-xs text-slate-300">
                Password
              </Label>
              <input 
                id="signin-password" 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="••••••••" 
                required 
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition-all"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-400 border border-red-500/20">
                {error}
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-cyan-500/20 transition-all duration-300 active:scale-[0.99]" 
              disabled={loading}
            >
              {loading && <Loader2 size={16} className="animate-spin mr-2" />}
              {loading ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>

          <p className="mt-6 text-center text-[11px] text-slate-500">
            New resident? Contact your society admin to get access.
          </p>
        </div>
      </div>
    </div>
  );
}