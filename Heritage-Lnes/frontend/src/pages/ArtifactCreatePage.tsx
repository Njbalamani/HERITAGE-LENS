import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { PageHeader, Card, Input, Textarea, Select, Button } from '../components/ui';

export default function ArtifactCreatePage() {
  const nav = useNavigate();
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState<any>({ status:'catalogued', condition:'good', is_public:false });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/institutions/institutions/'),
      api.get('/institutions/collections/'),
      api.get('/catalog/categories/'),
    ]).then(([i,c,cat])=>{
      setInstitutions(i.data.results||i.data);
      setCollections(c.data.results||c.data);
      setCategories(cat.data.results||cat.data);
    }).catch(()=>{});
  }, []);

  const set = (k:string,v:any)=>setForm((s:any)=>({...s,[k]:v}));
  const submit = async (e:React.FormEvent) => {
    e.preventDefault(); setSaving(true); setErr('');
    try {
      const payload = {...form};
      ['collection','category','institution'].forEach(k=>{ if(payload[k]===''||payload[k]===undefined) payload[k]=null; });
      const res = await api.post('/catalog/artifacts/', payload);
      nav(`/app/artifacts/${res.data.id}`);
    } catch (e:any) {
      setErr(typeof e?.response?.data === 'string' ? e.response.data : JSON.stringify(e?.response?.data || 'Failed to create artifact'));
    } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Register Artifact" subtitle="Create a structured digital catalogue record. Estimated period is an expert-provided field, not an AI determination." />
      <Card className="p-6">
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className="block text-sm mb-1">Institution *</label><Select required value={form.institution||''} onChange={e=>set('institution', Number(e.target.value))}><option value="">Select institution</option>{institutions.map((i:any)=><option key={i.id} value={i.id}>{i.name}</option>)}</Select></div>
          <div><label className="block text-sm mb-1">Collection</label><Select value={form.collection||''} onChange={e=>set('collection', e.target.value?Number(e.target.value):'')}><option value="">None</option>{collections.map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
          <div><label className="block text-sm mb-1">Accession number *</label><Input required value={form.accession_number||''} onChange={e=>set('accession_number', e.target.value)} /></div>
          <div><label className="block text-sm mb-1">Title *</label><Input required value={form.title||''} onChange={e=>set('title', e.target.value)} /></div>
          <div><label className="block text-sm mb-1">Category</label><Select value={form.category||''} onChange={e=>set('category', e.target.value?Number(e.target.value):'')}><option value="">Select</option>{categories.map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
          <div><label className="block text-sm mb-1">Estimated period (expert-provided)</label><Input value={form.estimated_period||''} onChange={e=>set('estimated_period', e.target.value)} placeholder="e.g., 19th century (unverified)" /></div>
          <div><label className="block text-sm mb-1">Origin/location</label><Input value={form.origin_location||''} onChange={e=>set('origin_location', e.target.value)} /></div>
          <div><label className="block text-sm mb-1">Cultural classification</label><Input value={form.cultural_classification||''} onChange={e=>set('cultural_classification', e.target.value)} /></div>
          <div><label className="block text-sm mb-1">Material</label><Input value={form.material||''} onChange={e=>set('material', e.target.value)} /></div>
          <div><label className="block text-sm mb-1">Dimensions</label><Input value={form.dimensions||''} onChange={e=>set('dimensions', e.target.value)} /></div>
          <div><label className="block text-sm mb-1">Current location</label><Input value={form.current_location||''} onChange={e=>set('current_location', e.target.value)} /></div>
          <div><label className="block text-sm mb-1">Condition</label><Select value={form.condition} onChange={e=>set('condition', e.target.value)}>{['excellent','good','fair','poor','critical'].map(v=><option key={v} value={v}>{v}</option>)}</Select></div>
          <div><label className="block text-sm mb-1">Status</label><Select value={form.status} onChange={e=>set('status', e.target.value)}>{['draft','catalogued','on_display','in_conservation','archived'].map(v=><option key={v} value={v}>{v.replace('_',' ')}</option>)}</Select></div>
          <div className="md:col-span-2"><label className="block text-sm mb-1">Description</label><Textarea rows={4} value={form.description||''} onChange={e=>set('description', e.target.value)} /></div>
          <div className="md:col-span-2"><label className="block text-sm mb-1">Discovery information</label><Textarea rows={3} value={form.discovery_info||''} onChange={e=>set('discovery_info', e.target.value)} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.is_public} onChange={e=>set('is_public', e.target.checked)} /> Publicly visible (only when institution also allows public access)</label>
          {err && <div className="md:col-span-2 text-sm text-danger bg-[#F9EFED] border border-[#EBCFCC] rounded p-3">{err}</div>}
          <div className="md:col-span-2 flex gap-3"><Button disabled={saving}>{saving?'Saving...':'Create artifact record'}</Button><Button type="button" variant="ghost" onClick={()=>nav('/app/artifacts')}>Cancel</Button></div>
        </form>
      </Card>
    </div>
  );
}
