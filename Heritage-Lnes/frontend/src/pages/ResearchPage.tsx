import { useEffect, useState } from 'react';
import api from '../api/client';
import { PageHeader, Card, Button, Input, Select, Textarea } from '../components/ui';

export default function ResearchPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [artifacts, setArtifacts] = useState<any[]>([]);
  const [form, setForm] = useState<any>({is_private:true});
  const [note, setNote] = useState<any>({});
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [p,a] = await Promise.all([api.get('/research/projects/'), api.get('/catalog/artifacts/')]);
    setProjects(p.data.results||p.data); setArtifacts(a.data.results||a.data);
  };
  useEffect(()=>{ load(); }, []);
  const set = (k:string,v:any)=>setForm((s:any)=>({...s,[k]:v}));

  const createProject = async (e:React.FormEvent) => {
    e.preventDefault(); setMsg('');
    try { await api.post('/research/projects/', form); setForm({is_private:true}); setMsg('Project created.'); load(); }
    catch(e:any){ setMsg(JSON.stringify(e?.response?.data||'Error')); }
  };
  const createNote = async (e:React.FormEvent) => {
    e.preventDefault(); setMsg('');
    try { await api.post('/research/notes/', note); setNote({}); setMsg('Note saved.'); load(); }
    catch(e:any){ setMsg(JSON.stringify(e?.response?.data||'Error')); }
  };

  return (
    <div>
      <PageHeader title="Research Workspace" subtitle="Organize research projects, notes, artifact references, and citations in a controlled workspace." />
      {msg && <div className="mb-4 text-sm text-stone">{msg}</div>}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="p-6">
          <h2 className="font-serif text-2xl mb-4">New project</h2>
          <form onSubmit={createProject} className="space-y-3">
            <div><label className="block text-sm mb-1">Title *</label><Input required value={form.title||''} onChange={e=>set('title',e.target.value)} /></div>
            <div><label className="block text-sm mb-1">Description</label><Textarea rows={4} value={form.description||''} onChange={e=>set('description',e.target.value)} /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.is_private} onChange={e=>set('is_private',e.target.checked)} /> Private project</label>
            <Button type="submit">Create project</Button>
          </form>
          <div className="mt-8 pt-6 border-t border-line">
            <h3 className="font-serif text-xl mb-3">Add note</h3>
            <form onSubmit={createNote} className="space-y-3">
              <div><label className="block text-sm mb-1">Project *</label><Select required value={note.project||''} onChange={e=>setNote((s:any)=>({...s,project:Number(e.target.value)}))}><option value="">Select</option>{projects.map((p:any)=><option key={p.id} value={p.id}>{p.title}</option>)}</Select></div>
              <div><label className="block text-sm mb-1">Title *</label><Input required value={note.title||''} onChange={e=>setNote((s:any)=>({...s,title:e.target.value}))} /></div>
              <div><label className="block text-sm mb-1">Artifact (optional)</label><Select value={note.artifact||''} onChange={e=>setNote((s:any)=>({...s,artifact:e.target.value?Number(e.target.value):null}))}><option value="">None</option>{artifacts.map((a:any)=><option key={a.id} value={a.id}>{a.accession_number} — {a.title}</option>)}</Select></div>
              <div><label className="block text-sm mb-1">Citation</label><Input value={note.citation||''} onChange={e=>setNote((s:any)=>({...s,citation:e.target.value}))} /></div>
              <div><label className="block text-sm mb-1">Content</label><Textarea rows={4} value={note.content||''} onChange={e=>setNote((s:any)=>({...s,content:e.target.value}))} /></div>
              <Button type="submit" variant="secondary">Save note</Button>
            </form>
          </div>
        </Card>
        <div className="xl:col-span-2 space-y-4">
          {projects.map((p:any) => (
            <Card key={p.id} className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-serif text-2xl">{p.title}</div>
                  <div className="text-sm text-stone mt-1">{p.owner_name} · {p.is_private ? 'Private' : 'Shared'} {p.institution_name ? `· ${p.institution_name}` : ''}</div>
                </div>
              </div>
              <p className="text-sm text-stone mt-3">{p.description || 'No description.'}</p>
              <div className="mt-4">
                <div className="text-sm font-medium mb-2">Notes ({p.notes?.length || 0})</div>
                <div className="space-y-2">
                  {(p.notes||[]).map((n:any)=>(
                    <div key={n.id} className="p-3 bg-white/50 border border-line rounded-md">
                      <div className="text-sm font-medium">{n.title}</div>
                      {n.citation && <div className="text-xs text-stone mt-1">Citation: {n.citation}</div>}
                      {n.content && <div className="text-sm text-stone mt-1 whitespace-pre-wrap">{n.content}</div>}
                    </div>
                  ))}
                  {(p.notes||[]).length===0 && <div className="text-sm text-stone">No notes yet.</div>}
                </div>
              </div>
            </Card>
          ))}
          {projects.length===0 && <Card className="p-8 text-stone">No research projects yet.</Card>}
        </div>
      </div>
    </div>
  );
}
