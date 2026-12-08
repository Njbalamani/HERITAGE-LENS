import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import { PageHeader, Card, Button, Input, Select, Textarea } from '../components/ui';

export default function ProvenancePage() {
  const [params] = useSearchParams();
  const [artifacts, setArtifacts] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [artifact, setArtifact] = useState(params.get('artifact') || '');
  const [form, setForm] = useState<any>({event_type:'documentation', is_verified:false});
  const [msg, setMsg] = useState('');

  const load = async () => {
    const r = await api.get('/provenance/records/', { params: artifact ? { artifact } : {} });
    setRecords(r.data.results || r.data);
  };
  useEffect(()=>{ api.get('/catalog/artifacts/').then(r=>setArtifacts(r.data.results||r.data)); },[]);
  useEffect(()=>{ load(); }, [artifact]);

  const submit = async (e:React.FormEvent) => {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/provenance/records/', { ...form, artifact: Number(form.artifact || artifact) });
      setMsg('Provenance record added.');
      setForm({event_type:'documentation', is_verified:false, artifact: form.artifact||artifact});
      load();
    } catch (e:any) { setMsg(JSON.stringify(e?.response?.data || 'Failed to save.')); }
  };
  const set = (k:string,v:any)=>setForm((s:any)=>({...s,[k]:v}));

  return (
    <div>
      <PageHeader title="Provenance Timeline" subtitle="Track custody, transfers, exhibitions, and documentation events. Records should be source-backed; unverified entries are clearly marked." />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="p-6 xl:col-span-1">
          <h2 className="font-serif text-2xl mb-4">Add record</h2>
          <form onSubmit={submit} className="space-y-3">
            <div><label className="block text-sm mb-1">Artifact *</label><Select required value={form.artifact || artifact} onChange={e=>{set('artifact', e.target.value); setArtifact(e.target.value);}}><option value="">Select artifact</option>{artifacts.map((a:any)=><option key={a.id} value={a.id}>{a.accession_number} — {a.title}</option>)}</Select></div>
            <div><label className="block text-sm mb-1">Event type</label><Select value={form.event_type} onChange={e=>set('event_type',e.target.value)}>{['discovery','acquisition','ownership','transfer','exhibition','conservation','documentation','loan','return','other'].map(v=><option key={v} value={v}>{v}</option>)}</Select></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm mb-1">Event date</label><Input type="date" value={form.event_date||''} onChange={e=>set('event_date',e.target.value||null)} /></div>
              <div><label className="block text-sm mb-1">Date text (if unknown)</label><Input value={form.event_date_text||''} onChange={e=>set('event_date_text',e.target.value)} placeholder="e.g. circa 1920" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm mb-1">From</label><Input value={form.from_entity||''} onChange={e=>set('from_entity',e.target.value)} /></div>
              <div><label className="block text-sm mb-1">To</label><Input value={form.to_entity||''} onChange={e=>set('to_entity',e.target.value)} /></div>
            </div>
            <div><label className="block text-sm mb-1">Location</label><Input value={form.location||''} onChange={e=>set('location',e.target.value)} /></div>
            <div><label className="block text-sm mb-1">Description</label><Textarea rows={3} value={form.description||''} onChange={e=>set('description',e.target.value)} /></div>
            <div><label className="block text-sm mb-1">Source reference</label><Input value={form.source_reference||''} onChange={e=>set('source_reference',e.target.value)} placeholder="Citation / document reference" /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.is_verified} onChange={e=>set('is_verified',e.target.checked)} /> Verified by staff</label>
            {msg && <div className="text-sm text-stone">{msg}</div>}
            <Button type="submit">Add record</Button>
          </form>
        </Card>
        <Card className="p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl">Timeline</h2>
            <div className="w-72"><Select value={artifact} onChange={e=>setArtifact(e.target.value)}><option value="">All artifacts</option>{artifacts.map((a:any)=><option key={a.id} value={a.id}>{a.accession_number}</option>)}</Select></div>
          </div>
          <div className="space-y-5">
            {records.map((r:any) => (
              <div key={r.id} className="relative pl-6 border-l-2 border-gold/40">
                <div className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-gold"></div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium capitalize">{r.event_type.replace('_',' ')}</span>
                  <span className="text-sm text-stone">{r.event_date || r.event_date_text || 'Date not specified'}</span>
                  {!r.is_verified && <span className="text-xs px-2 py-0.5 rounded bg-[#F6F1E6] text-goldDark">Unverified</span>}
                </div>
                <div className="text-sm text-stone mt-1">{r.artifact_title ? `${r.artifact_title} · ` : ''}{r.description || 'No description.'}</div>
                {(r.from_entity || r.to_entity) && <div className="text-xs text-stone mt-1">{r.from_entity || '—'} → {r.to_entity || '—'}</div>}
                {r.source_reference && <div className="text-xs text-stone mt-1">Source: {r.source_reference}</div>}
              </div>
            ))}
            {records.length===0 && <div className="text-stone text-sm">No provenance records found.</div>}
          </div>
        </Card>
      </div>
    </div>
  );
}
