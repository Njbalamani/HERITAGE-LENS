import { useEffect, useState } from 'react';
import api from '../api/client';
import { PageHeader, Card } from '../components/ui';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [err, setErr] = useState('');
  useEffect(()=>{ api.get('/audit/logs/').then(r=>setLogs(r.data.results||r.data)).catch(e=>setErr(e?.response?.data?.detail || 'Unable to load audit logs (admin access required).')); }, []);
  return (
    <div>
      <PageHeader title="Audit Logs" subtitle="System activity trail for mutating API actions. Access is restricted to administrators." />
      <Card className="p-6">
        {err && <div className="text-sm text-danger mb-4">{err}</div>}
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-stone border-b border-line"><th className="py-2 pr-4">Time</th><th className="py-2 pr-4">User</th><th className="py-2 pr-4">Action</th><th className="py-2 pr-4">Path</th><th className="py-2">Status</th></tr></thead>
            <tbody>
              {logs.map((l:any)=>(
                <tr key={l.id} className="border-b border-line/70">
                  <td className="py-2 pr-4">{new Date(l.created_at).toLocaleString()}</td>
                  <td className="py-2 pr-4">{l.user_name || 'Anonymous'}</td>
                  <td className="py-2 pr-4">{l.action}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{l.method} {l.path}</td>
                  <td className="py-2">{l.status_code}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!err && logs.length===0 && <div className="text-stone py-4">No logs yet.</div>}
        </div>
      </Card>
    </div>
  );
}
