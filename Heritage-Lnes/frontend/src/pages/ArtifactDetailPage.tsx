import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import { PageHeader, Card, Badge, Button } from '../components/ui';
import type { Artifact, ProvenanceRecord } from '../types';
import { ArrowLeft, Upload } from 'lucide-react';

export default function ArtifactDetailPage() {
  const { id } = useParams();
  const [a, setA] = useState<Artifact | null>(null);
  const [prov, setProv] = useState<ProvenanceRecord[]>([]);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [ar, pr] = await Promise.all([
      api.get(`/catalog/artifacts/${id}/`),
      api.get(`/provenance/records/?artifact=${id}`),
    ]);
    setA(ar.data); setProv(pr.data.results || pr.data);
  };
  useEffect(() => { load(); }, [id]);

  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setMsg('');
    const fd = new FormData();
    fd.append('image', file);
    fd.append('caption', file.name);
    fd.append('is_primary', String(!(a?.images && a.images.length > 0)));
    try { await api.post(`/catalog/artifacts/${id}/upload_image/`, fd); setMsg('Image uploaded.'); await load(); }
    catch (err:any) { setMsg(err?.response?.data?.detail || 'Upload failed.'); }
    finally { setUploading(false); e.target.value=''; }
  };

  if (!a) return <div className="text-stone">Loading...</div>;
  const primary = a.images?.find(i=>i.is_primary) || a.images?.[0];
  return (
    <div>
      <div className="mb-4"><Link to="/app/artifacts" className="inline-flex items-center gap-2 text-sm text-stone hover:text-charcoal"><ArrowLeft size={16}/>Back to catalogue</Link></div>
      <PageHeader title={a.title} subtitle={`${a.accession_number} · ${a.institution_name || ''}`} action={<label className="inline-flex"><input type="file" className="hidden" accept="image/*" onChange={uploadImage}/><span className="inline-flex"><Button variant="secondary" as-child="span"><Upload size={16}/>{uploading?'Uploading...':'Upload image'}</Button></span></label>} />
      {msg && <div className="mb-4 text-sm text-stone">{msg}</div>}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <Card className="xl:col-span-3 overflow-hidden">
          <div className="bg-[#EAE3D5] min-h-[420px] flex items-center justify-center">
            {primary ? <img src={primary.image} alt={a.title} className="w-full max-h-[640px] object-contain bg-[#EAE3D5]" /> : <div className="text-stone">No image uploaded yet.</div>}
          </div>
          {a.images && a.images.length > 1 && (
            <div className="p-4 flex gap-3 overflow-auto border-t border-line">
              {a.images.map(img => <img key={img.id} src={img.image} className="h-20 w-20 object-cover rounded border border-line" />)}
            </div>
          )}
        </Card>
        <Card className="xl:col-span-2 p-6">
          <div className="flex gap-2 mb-4">
            <Badge tone="gold">{a.category_name || 'Uncategorized'}</Badge>
            <Badge tone={a.status==='in_conservation'?'red':'neutral'}>{a.status.replace('_',' ')}</Badge>
            {a.is_public && <Badge tone="green">Public</Badge>}
          </div>
          <dl className="space-y-3 text-sm">
            {[
              ['Estimated period', a.estimated_period || 'Not specified (expert-provided field)'],
              ['Origin', a.origin_location || 'Not specified'],
              ['Cultural classification', a.cultural_classification || 'Not specified'],
              ['Material', a.material || 'Not specified'],
              ['Dimensions', a.dimensions || 'Not specified'],
              ['Current location', a.current_location || 'Not specified'],
              ['Condition', a.condition],
            ].map(([k,v]) => (
              <div key={String(k)} className="flex gap-4"><dt className="w-40 text-stone shrink-0">{k}</dt><dd className="text-charcoal">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-6 pt-5 border-t border-line">
            <h3 className="font-serif text-xl mb-2">Description</h3>
            <p className="text-sm text-stone leading-relaxed whitespace-pre-wrap">{a.description || 'No description provided.'}</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">
        <Card className="p-6">
          <h3 className="font-serif text-2xl mb-4">Provenance timeline</h3>
          <div className="space-y-4">
            {prov.map(p => (
              <div key={p.id} className="border-l-2 border-gold/40 pl-4">
                <div className="text-sm font-medium capitalize">{p.event_type.replace('_',' ')} <span className="text-stone font-normal">· {p.event_date || p.event_date_text || 'Date not specified'}</span></div>
                <div className="text-sm text-stone mt-1">{p.description || 'No description.'}</div>
                {p.source_reference && <div className="text-xs text-stone mt-1">Source: {p.source_reference}</div>}
                {!p.is_verified && <div className="text-xs text-[#8C7442] mt-1">Unverified record</div>}
              </div>
            ))}
            {prov.length===0 && <div className="text-sm text-stone">No provenance records yet.</div>}
          </div>
          <div className="mt-4"><Link to={`/app/provenance?artifact=${a.id}`} className="text-sm text-goldDark hover:underline">Manage provenance →</Link></div>
        </Card>
        <Card className="p-6">
          <h3 className="font-serif text-2xl mb-4">Record details</h3>
          <div className="text-sm text-stone space-y-3">
            <p><span className="text-charcoal">Discovery info:</span> {a.discovery_info || 'Not recorded.'}</p>
            <p><span className="text-charcoal">Collection:</span> {a.collection_name || 'Unassigned'}</p>
            <p className="text-xs leading-relaxed border-t border-line pt-4">AI-assisted fields and suggestions, when present, require expert verification. Age and authenticity are not determined automatically from images.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
