import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight, FaExclamationCircle, FaShieldAlt } from 'react-icons/fa';
import AuthShell from './AuthShell';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);

      // Redirect based on role
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'staff') navigate('/staff');
      else navigate('/student');

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="w-full max-w-md">
        <div className="glow-border anim-up rounded-2xl p-8 shadow-xl">
          <img src="/logo.png" alt="SmartHostel" className="anim-up mx-auto mb-4 h-24 w-auto object-contain" />
<h2 className="anim-up text-center text-3xl font-extrabold text-slate-900" style={{ '--d': '80ms' }}>Welcome back</h2>
<p className="anim-up mt-1 text-center text-slate-500" style={{ '--d': '140ms' }}>Sign in to continue to your dashboard.</p>

          {error && (
            <div key={error} role="alert" className="anim-shake mt-5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-rose-700">
              <FaExclamationCircle className="mt-0.5 shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <label className="anim-up block" style={{ '--d': '200ms' }}>
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Email</span>
              <span className="relative block">
                <FaEnvelope className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input  type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full py-3 !pl-10" placeholder="you@example.com" autoComplete="email" required />
              </span>
            </label>

            <label className="anim-up block" style={{ '--d': '260ms' }}>
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Password</span>
              <span className="relative block">
                <FaLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full py-3 !pl-10 !pr-11" placeholder="Enter your password" autoComplete="current-password" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700">
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </span>
            </label>

            <button type="submit" disabled={loading} style={{ '--d': '320ms' }}
              className="group anim-up relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-slate-900 py-3.5 font-semibold text-white shadow-lg shadow-slate-900/20 transition-colors hover:bg-blue-600
                before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent before:transition-transform before:duration-700 hover:before:translate-x-full">
              {loading
                ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Signing in...</>
                : <>Sign in <FaArrowRight className="transition-transform group-hover:translate-x-1" /></>}
            </button>
          </form>

          <p className="anim-up mt-6 flex items-center justify-center gap-2 text-xs text-slate-400" style={{ '--d': '400ms' }}>
            <FaShieldAlt /> Passwords are encrypted and sessions are protected
          </p>
        </div>

        <p className="anim-up mt-6 text-center text-slate-600" style={{ '--d': '460ms' }}>
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-blue-600 hover:underline">Register here</Link>
        </p>
      </div>
    </AuthShell>
  );
};

export default Login;