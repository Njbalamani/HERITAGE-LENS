import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Landmark } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('AdminPass123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try { await login(username, password); nav('/app/dashboard'); }
    catch (err: any) { setError(err?.response?.data?.detail || 'Login failed. Check credentials and backend server.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-ivory flex">
      <div className="hidden lg:flex lg:w-1/2 bg-[#1F1D1A] text-ivory p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(circle at 20% 20%, #B89A5B 0, transparent 35%), radial-gradient(circle at 80% 60%, #B89A5B 0, transparent 30%)'}} />
        <div className="relative">
          <div className="flex items-center gap-3 text-gold"><Landmark /> <span className="font-serif text-2xl">HeritageLens</span></div>
          <h1 className="font-serif text-5xl mt-16 leading-tight max-w-xl">Preserve cultural memory with care, evidence, and intelligence.</h1>
          <p className="mt-6 text-[#D7CDBA] max-w-lg leading-relaxed">A digital platform for cataloguing artifacts, supporting conservation, managing provenance, and sharing collections responsibly.</p>
        </div>
        <div className="relative text-sm text-[#CFC6B5]">For museums, archives, researchers, and cultural institutions.</div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md bg-paper border border-line rounded-2xl shadow-soft p-8">
          <div className="mb-8">
            <h2 className="font-serif text-3xl text-charcoal">Sign in</h2>
            <p className="text-stone mt-2">Access your institution workspace.</p>
          </div>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm mb-1.5 text-charcoal">Username</label>
              <input value={username} onChange={e=>setUsername(e.target.value)} className="w-full px-3 py-2.5 rounded-md border border-line bg-white/70 focus:outline-none focus:ring-2 focus:ring-gold/30" />
            </div>
            <div>
              <label className="block text-sm mb-1.5 text-charcoal">Password</label>
              <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full px-3 py-2.5 rounded-md border border-line bg-white/70 focus:outline-none focus:ring-2 focus:ring-gold/30" />
            </div>
            {error && <div className="text-sm text-danger bg-[#F9EFED] border border-[#EBCFCC] rounded-md p-3">{error}</div>}
            <button disabled={loading} className="w-full bg-charcoal text-ivory py-2.5 rounded-md hover:bg-black transition disabled:opacity-60">{loading ? 'Signing in...' : 'Sign in'}</button>
          </form>
          <div className="mt-6 text-xs text-stone leading-relaxed">
            Demo accounts (after seeding): <span className="text-charcoal">admin / AdminPass123!</span>, <span className="text-charcoal">curator / CuratorPass123!</span>
          </div>
          <div className="mt-6 pt-5 border-t border-line text-sm">
            <Link to="/portal" className="text-goldDark hover:underline">Visit public museum portal →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
