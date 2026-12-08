import { useEffect, useState } from 'react';
import api from '../api/client';
import { PageHeader, Card, Button, Input, Select, Textarea } from '../components/ui';

export default function ExhibitionsPage() {
  const [exhibitions, setExhibitions] = useState<any[]>([]);
  const [artifacts, setArtifacts] = useState<any[]>([]);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [form, setForm] = useState<any>({status:'draft', is_public:false});
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [e,a,i] = await Promise.all([api.get('/exhibitions/exhibitions/'), api.get('/catalog/artifacts/'), api.get('/institutions/institutions/')]);
    setExhibitions(e.data.results||e.data); setArtifacts(a.data.results||a.data); setInstitutions(i.data.results||i.data);
  };
  useEffect(()=>{ load(); }, []);
  const set = (k:string,v:any)=>setForm((s:any)=>({...s,[k]:v}));

  const create = async (e:React.FormEvent) => {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/exhibitions/exhibitions/', {...form, institution:Number(form.institution)});
      setMsg('Exhibition created.'); setForm({status:'draft', is_public:false}); load();
    } catch (e:any) { setMsg(JSON.stringify(e?.response?.data||'Error')); }
  };

  const addItem = async (exhibitionId:number, artifactId:number) => {
    try { await api.post('/exhibitions/items/', { exhibition: exhibitionId, artifact: artifactId, order: 0 }); load(); }
    catch(e:any){ setMsg(JSON.stringify(e?.response?.data||'Could not add artifact.')); }
  };
  const publish = async (id:number) => { await api.post(`/exhibitions/exhibitions/${id}/publish/`); load(); };

  return (
    <div>
      <PageHeader title="Digital Exhibition Builder" subtitle="Curate digital exhibitions from catalogued artifacts and publish them to the public portal when ready." />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="p-6">
          <h2 className="font-serif text-2xl mb-4">Create exhibition</h2>
          <form onSubmit={create} className="space-y-3">
            <div><label className="block text-sm mb-1">Institution *</label><Select required value={form.institution||''} onChange={e=>set('institution',e.target.value)}><option value="">Select</option>{institutions.map((i:any)=><option key={i.id} value={i.id}>{i.name}</option>)}</Select></div>
            <div><label className="block text-sm mb-1">Title *</label><Input required value={form.title||''} onChange={e=>set('title',e.target.value)} /></div>
            <div><label className="block text-sm mb-1">Slug *</label><Input required value={form.slug||''} onChange={e=>set('slug',e.target.value)} placeholder="e.g. material-culture-demo" /></div>
            <div><label className="block text-sm mb-1">Summary</label><Textarea rows={3} value={form.summary||''} onChange={e=>set('summary',e.target.value)} /></div>
            <div><label className="block text-sm mb-1">Curator notes</label><Textarea rows={3} value={form.curator_notes||''} onChange={e=>set('curator_notes',e.target.value)} /></div>
            <div><label className="block text-sm mb-1">Status</label><Select value={form.status} onChange={e=>set('status',e.target.value)}>{['draft','scheduled','published','archived'].map(s=><option key={s} value={s}>{s}</option>)}</Select></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.is_public} onChange={e=>set('is_public',e.target.checked)} /> Public</label>
            {msg && <div className="text-xs text-stone">{msg}</div>}
            <Button type="submit">Create exhibition</Button>
          </form>
        </Card>
        <div className="xl:col-span-2 space-y-4">
          {exhibitions.map((ex:any) => (
            <Card key={ex.id} className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-serif text-2xl">{ex.title}</div>
                  <div className="text-sm text-stone mt-1">{ex.institution_name} · <span className="capitalize">{ex.status}</span> {ex.is_public ? '· Public' : '· Private'}</div>
                  <p className="text-sm text-stone mt-3">{ex.summary || 'No summary.'}</p>
                </div>
                {ex.status !== 'published' && <Button variant="secondary" onClick={()=>publish(ex.id)}>Publish</Button>}
              </div>
              <div className="mt-4">
                <div className="text-sm font-medium mb-2">Artifacts in exhibition ({ex.exhibition_artifacts?.length || 0})</div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(ex.exhibition_artifacts||[]).map((it:any)=>(<span key={it.id} className="px-2.5 py-1 bg-[#F1EBDF] rounded text-xs">{it.artifact_title || `Artifact #${it.artifact}`}</span>))}
                </div>
                <div className="flex gap-2 items-center">
                  <Select id={`add-${ex.id}`} className="max-w-sm" defaultValue="">
                    <option value="">Select artifact to add...</option>
                    {artifacts.map((a:any)=><option key={a.id} value={a.id}>{a.accession_number} — {a.title}</option>)}
                  </Select>
                  <Button variant="ghost" onClick={()=>{
                    const el = document.getElementById(`add-${ex.id}`) as HTMLSelectElement | null;
                    const val = el?.value; if (val) addItem(ex.id, Number(val));
                  }}>Add</Button>
                </div>
              </div>
            </Card>
          ))}
          {exhibitions.length===0 && <Card className="p-8 text-stone">No exhibitions yet.</Card>}
        </div>
      </div>
    </div>
  );
}
