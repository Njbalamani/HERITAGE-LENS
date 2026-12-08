import { useEffect, useState } from 'react';
import api from '../api/client';
import { Card, PageHeader, StatCard, Badge } from '../components/ui';
import { Archive, ShieldCheck, Wrench, Image as ImageIcon, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/analytics/dashboard/').then(r=>setData(r.data)).catch(e=>setErr(e?.response?.data?.detail || 'Failed to load dashboard.')); }, []);
  const t = data?.totals || {};
  return (
    <div>
      <PageHeader title="Institution Dashboard" subtitle="An overview of collections, conservation work, and digital preservation activity." />
      {err && <div className="mb-4 text-danger">{err}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total artifacts" value={t.artifacts ?? '—'} icon={<Archive size={18}/>} />
        <StatCard label="Digitized items" value={t.digitized_collections ?? '—'} icon={<ShieldCheck size={18}/>} />
        <StatCard label="Pending conservation" value={t.pending_conservation_tasks ?? '—'} icon={<Wrench size={18}/>} />
        <StatCard label="Published exhibitions" value={t.published_exhibitions ?? '—'} icon={<ImageIcon size={18}/>} />
        <StatCard label="OCR completed" value={t.ocr_jobs_completed ?? '—'} icon={<FileText size={18}/>} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl">Recent artifacts</h2>
            <Link to="/app/artifacts" className="text-sm text-goldDark hover:underline">View catalogue</Link>
          </div>
          <div className="divide-y divide-line">
            {(data?.recent_artifacts || []).map((a:any) => (
              <Link key={a.id} to={`/app/artifacts/${a.id}`} className="py-3 flex items-center justify-between hover:bg-black/[0.02] px-2 -mx-2 rounded">
                <div>
                  <div className="font-medium text-charcoal">{a.title}</div>
                  <div className="text-sm text-stone">{a.accession_number}</div>
                </div>
                <Badge tone={a.status === 'in_conservation' ? 'red' : a.status === 'on_display' ? 'gold' : 'neutral'}>{a.status?.replace('_',' ')}</Badge>
              </Link>
            ))}
            {!data && !err && <div className="py-6 text-stone">Loading...</div>}
            {data && (data.recent_artifacts||[]).length === 0 && <div className="py-6 text-stone">No artifacts yet. Seed demo data or create your first artifact.</div>}
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="font-serif text-2xl mb-4">Condition distribution</h2>
          <div className="space-y-3">
            {(data?.artifact_condition_distribution || []).map((c:any) => (
              <div key={c.condition} className="flex items-center justify-between">
                <span className="capitalize text-sm text-stone">{c.condition}</span>
                <span className="font-medium">{c.count}</span>
              </div>
            ))}
            {data && (data.artifact_condition_distribution||[]).length===0 && <div className="text-stone text-sm">No data yet.</div>}
          </div>
          <div className="mt-6 pt-5 border-t border-line">
            <div className="text-sm text-stone mb-2">Quick actions</div>
            <div className="flex flex-col gap-2 text-sm">
              <Link to="/app/artifacts/new" className="text-goldDark hover:underline">Register artifact</Link>
              <Link to="/app/ai" className="text-goldDark hover:underline">Run AI classification</Link>
              <Link to="/app/documents" className="text-goldDark hover:underline">Process document OCR</Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
