import { useEffect, useState } from 'react';
import api from '../api/client';
import { PageHeader, Card, Button, Input, Select, Textarea } from '../components/ui';
import type { AIResult } from '../types';

export default function AIClassificationPage() {
  const [file, setFile] = useState<File | null>(null);
  const [artifacts, setArtifacts] = useState<any[]>([]);
  const [artifactId, setArtifactId] = useState('');
  const [result, setResult] = useState<AIResult | null>(null);
  const [history, setHistory] = useState<AIResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const loadHistory = () => api.get('/ai/classifications/').then(r=>setHistory(r.data.results || r.data)).catch(()=>{});
  useEffect(() => { api.get('/catalog/artifacts/').then(r=>setArtifacts(r.data.results||r.data)).catch(()=>{}); loadHistory(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true); setErr('');
    const fd = new FormData();
    fd.append('image', file);
    if (artifactId) fd.append('artifact', artifactId);
    try {
      const res = await api.post('/ai/classifications/analyze-upload/', fd);
      setResult(res.data);
      loadHistory();
    } catch (e:any) { setErr(e?.response?.data?.detail || 'Analysis failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <PageHeader title="AI Classification Workspace" subtitle="Assistive visual analysis for cataloguing. Predictions are suggestions only and require expert verification. Age and authenticity are not determined from images." />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="font-serif text-2xl mb-4">Analyze an image</h2>
          <form onSubmit={submit} className="space-y-4">
            <div><label className="block text-sm mb-1">Image file</label><Input type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0]||null)} /></div>
            <div><label className="block text-sm mb-1">Link to artifact (optional)</label><Select value={artifactId} onChange={e=>setArtifactId(e.target.value)}><option value="">No linked artifact</option>{artifacts.map((a:any)=><option key={a.id} value={a.id}>{a.accession_number} — {a.title}</option>)}</Select></div>
            {err && <div className="text-sm text-danger">{err}</div>}
            <Button disabled={loading || !file}>{loading?'Analyzing...':'Run analysis'}</Button>
          </form>
          <div className="mt-6 p-4 bg-[#F6F1E6] border border-line rounded-md text-sm text-stone">
            <strong className="text-charcoal">Transparency note:</strong> This workspace uses a safe baseline analyzer when no trained model is configured. It records visual features and may provide a low-confidence category suggestion. It never asserts historical age or authenticity.
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="font-serif text-2xl mb-4">Result</h2>
          {!result && <div className="text-stone text-sm">Run an analysis to see results.</div>}
          {result && (
            <div className="space-y-4 text-sm">
              <div><span className="text-stone">Status:</span> <span className="font-medium capitalize">{result.status.replace('_',' ')}</span></div>
              <div><span className="text-stone">Suggested category:</span> <span className="font-medium">{result.predicted_category || 'Unclassified'}</span></div>
              <div><span className="text-stone">Confidence:</span> <span className="font-medium">{result.confidence != null ? `${Math.round(result.confidence*100)}% (assistive)` : 'N/A'}</span></div>
              <div><span className="text-stone">Model:</span> <span className="font-medium">{result.model_name}</span></div>
              <div><div className="text-stone mb-1">Suggested description (draft)</div><div className="p-3 bg-white border border-line rounded-md whitespace-pre-wrap">{result.suggested_description || '—'}</div></div>
              <div><div className="text-stone mb-1">Extracted visual features</div><pre className="p-3 bg-white border border-line rounded-md overflow-auto text-xs">{JSON.stringify(result.extracted_features || {}, null, 2)}</pre></div>
              <div>
                <div className="text-stone mb-1">Warnings</div>
                <ul className="list-disc pl-5 space-y-1 text-stone">
                  {(result.warnings||[]).map((w,i)=><li key={i}>{w}</li>)}
                </ul>
              </div>
            </div>
          )}
        </Card>
      </div>

      <Card className="p-6 mt-6">
        <h2 className="font-serif text-2xl mb-4">Recent analyses</h2>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-stone border-b border-line"><th className="py-2 pr-4">Date</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Suggested category</th><th className="py-2 pr-4">Confidence</th><th className="py-2">Model</th></tr></thead>
            <tbody>
              {history.map(h => (
                <tr key={h.id} className="border-b border-line/70">
                  <td className="py-2 pr-4">{h.created_at ? new Date(h.created_at).toLocaleString() : '—'}</td>
                  <td className="py-2 pr-4 capitalize">{h.status.replace('_',' ')}</td>
                  <td className="py-2 pr-4">{h.predicted_category || '—'}</td>
                  <td className="py-2 pr-4">{h.confidence != null ? `${Math.round(h.confidence*100)}%` : '—'}</td>
                  <td className="py-2">{h.model_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {history.length===0 && <div className="text-stone py-4">No analyses yet.</div>}
        </div>
      </Card>
    </div>
  );
}
