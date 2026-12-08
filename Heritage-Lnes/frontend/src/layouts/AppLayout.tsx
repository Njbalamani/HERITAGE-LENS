import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Archive, ScanSearch, FileText, GitBranch, Wrench, Image as ImageIcon, Globe, Microscope, BarChart3, ScrollText, Settings, LogOut, Landmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/artifacts', label: 'Catalogue', icon: Archive },
  { to: '/app/ai', label: 'AI Classification', icon: ScanSearch },
  { to: '/app/documents', label: 'Digitization', icon: FileText },
  { to: '/app/provenance', label: 'Provenance', icon: GitBranch },
  { to: '/app/conservation', label: 'Conservation', icon: Wrench },
  { to: '/app/exhibitions', label: 'Exhibitions', icon: ImageIcon },
  { to: '/app/public', label: 'Public Portal', icon: Globe },
  { to: '/app/research', label: 'Research', icon: Microscope },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/audit', label: 'Audit Logs', icon: ScrollText },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-ivory text-charcoal flex">
      <aside className="w-72 bg-[#1F1D1A] text-[#F3EEE4] flex flex-col border-r border-black/20">
        <div className="px-6 py-6 border-b border-white/10">
          <Link to="/app/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center border border-gold/40"><Landmark size={20} className="text-gold" /></div>
            <div>
              <div className="font-serif text-2xl tracking-wide">HeritageLens</div>
              <div className="text-xs text-[#CFC6B5]">Digital Heritage Intelligence</div>
            </div>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-auto">
          {nav.map(({to,label,icon:Icon}) => (
            <NavLink key={to} to={to} className={({isActive}) => `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition ${isActive ? 'bg-gold/15 text-gold' : 'text-[#D8D0C0] hover:bg-white/5'}`}>
              <Icon size={17} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="text-sm font-medium">{user?.first_name || user?.username}</div>
          <div className="text-xs text-[#BEB39D] capitalize">{user?.role} {user?.institution_name ? `· ${user.institution_name}` : ''}</div>
          <button onClick={() => { logout(); navigate('/login'); }} className="mt-3 inline-flex items-center gap-2 text-xs text-[#D8D0C0] hover:text-gold"><LogOut size={14}/>Sign out</button>
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <div className="px-8 py-8 max-w-[1600px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
