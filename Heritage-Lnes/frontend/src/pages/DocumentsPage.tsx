import { useEffect, useState } from 'react';
import api from '../api/client';
import { PageHeader, Card, Button, Input, Select } from '../components/ui';
import type { OCRJob } from '../types';

export default function DocumentsPage() {
  const [jobs, setJobs] = useState<OCRJob[]>([]);
  const [artifacts, setArtifacts] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [artifact, setArtifact] = useState('');
  const [file, setFile] = useState<File|null>(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<OCRJob | null>(null);
  const [err, setErr] = useState('');

  const load = () => api.get('/documents/ocr-jobs/').then(r=>setJobs(r.data.results||r.data));
  useEffect(()=>{ load(); api.get('/catalog/artifacts/').then(r=>setArtifacts(r.data.results||r.data)).catch(()=>{}); }, []);

  const submit = async (e:React.FormEvent) => {
    e.preventDefault(); if(!file || !title) return;
    setLoading(true); setErr('');
    const fd = new FormData();
    fd.append('title', title); fd.append('source_file', file);
    if (artifact) fd.append('artifact', artifact);
    try { const res = await api.post('/documents/ocr-jobs/', fd); setSelected(res.data); setTitle(''); setFile(null); load(); }
    catch (e:any) { setErr(e?.response?.data?.detail || 'Upload failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <PageHeader title="Historical Document Intelligence" subtitle="Upload manuscripts and documents for OCR and searchable transcription. Original source files are preserved; OCR output may contain errors." />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="font-serif text-2xl mb-4">New OCR job</h2>
          <form onSubmit={submit} className="space-y-4">
            <div><label className="block text-sm mb-1">Title</label><Input value={title} onChange={e=>setTitle(e.target.value)} required /></div>
            <div><label className="block text-sm mb-1">Linked artifact (optional)</label><Select value={artifact} onChange={e=>setArtifact(e.target.value)}><option value="">None</option>{artifacts.map((a:any)=><option key={a.id} value={a.id}>{a.accession_number} — {a.title}</option>)}</Select></div>
            <div><label className="block text-sm mb-1">Document/image/PDF</label><Input type="file" onChange={e=>setFile(e.target.files?.[0]||null)} required /></div>
            {err && <div className="text-sm text-danger">{err}</div>}
            <Button disabled={loading}>{loading?'Processing...':'Upload & process'}</Button>
          </form>
          <p className="text-xs text-stone mt-4">If Tesseract/Poppler are not installed, the system stores the document and reports OCR as not configured.</p>
        </Card>
        <Card className="p-6">
          <h2 className="font-serif text-2xl mb-4">Extracted text</h2>
          {!selected && <div className="text-sm text-stone">Select a job to view results.</div>}
          {selected && (
            <div className="space-y-3 text-sm">
              <div><span className="text-stone">Status:</span> <span className="capitalize font-medium">{selected.status.replace('_',' ')}</span></div>
              <div><span className="text-stone">Confidence note:</span> {selected.confidence_note || '—'}</div>
              {selected.warnings?.length ? <div className="p-3 bg-[#F9F3E8] border border-line rounded text-stone"><ul className="list-disc pl-5">{selected.warnings.map((w,i)=><li key={i}>{w}</li>)}</ul></div> : null}
              <div><div className="text-stone mb-1">Summary</div><div className="p-3 bg-white border border-line rounded whitespace-pre-wrap">{selected.summary || '—'}</div></div>
              <div><div className="text-stone mb-1">Transcription (review required)</div><div className="p-3 bg-white border border-line rounded whitespace-pre-wrap max-h-80 overflow-auto">{selected.extracted_text || 'No text extracted.'}</div></div>
            </div>
          )}
        </Card>
      </div>
      <Card className="p-6 mt-6">
        <h2 className="font-serif text-2xl mb-4">OCR jobs</h2>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-stone border-b border-line"><th className="py-2 pr-4">Title</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Language</th><th className="py-2 pr-4">Created</th><th className="py-2">Action</th></tr></thead>
            <tbody>
              {jobs.map(j => (
                <tr key={j.id} className="border-b border-line/70">
                  <td className="py-2 pr-4">{j.title}</td>
                  <td className="py-2 pr-4 capitalize">{j.status.replace('_',' ')}</td>
                  <td className="py-2 pr-4">{j.detected_language || '—'}</td>
                  <td className="py-2 pr-4">{j.created_at ? new Date(j.created_at).toLocaleString() : '—'}</td>
                  <td className="py-2"><button className="text-goldDark hover:underline" onClick={()=>setSelected(j)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {jobs.length===0 && <div className="text-stone py-4">No OCR jobs yet.</div>}
        </div>
      </Card>
    </div>
  );
}
