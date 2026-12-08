import { useEffect, useState } from 'react';
import api from '../api/client';
import { PageHeader, Card, Button, Input, Textarea } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, refreshMe } = useAuth();
  const [form, setForm] = useState<any>({});
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) setForm({ email: user.email || '', first_name: user.first_name || '', last_name: user.last_name || '', title: user.title || '', bio: user.bio || '' });
  }, [user]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setMsg('');
    try { await api.patch('/accounts/me/', form); await refreshMe(); setMsg('Profile updated.'); }
    catch (e: any) { setMsg(e?.response?.data?.detail || 'Could not update profile.'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your profile and workspace details." />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="p-6 xl:col-span-2">
          <h2 className="font-serif text-2xl mb-4">Profile</h2>
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="block text-sm mb-1">First name</label><Input value={form.first_name||''} onChange={e=>setForm({...form, first_name:e.target.value})} /></div>
              <div><label className="block text-sm mb-1">Last name</label><Input value={form.last_name||''} onChange={e=>setForm({...form, last_name:e.target.value})} /></div>
            </div>
            <div><label className="block text-sm mb-1">Email</label><Input type="email" value={form.email||''} onChange={e=>setForm({...form, email:e.target.value})} /></div>
            <div><label className="block text-sm mb-1">Title</label><Input value={form.title||''} onChange={e=>setForm({...form, title:e.target.value})} /></div>
            <div><label className="block text-sm mb-1">Bio</label><Textarea rows={4} value={form.bio||''} onChange={e=>setForm({...form, bio:e.target.value})} /></div>
            {msg && <div className="text-sm text-stone">{msg}</div>}
            <Button disabled={saving}>{saving ? 'Saving...' : 'Save profile'}</Button>
          </form>
        </Card>
        <Card className="p-6">
          <h2 className="font-serif text-2xl mb-4">Workspace</h2>
          <div className="text-sm space-y-3 text-stone">
            <p><span className="text-charcoal">Username:</span> {user?.username}</p>
            <p><span className="text-charcoal">Role:</span> <span className="capitalize">{user?.role}</span></p>
            <p><span className="text-charcoal">Institution:</span> {user?.institution_name || 'Not assigned'}</p>
            <p className="pt-3 border-t border-line text-xs leading-relaxed">Role/institution changes are managed by administrators.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
