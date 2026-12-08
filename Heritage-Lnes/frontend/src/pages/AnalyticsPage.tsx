import { useEffect, useState } from 'react';
import api from '../api/client';
import { PageHeader, Card, StatCard } from '../components/ui';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const colors = ['#B89A5B', '#6E685F', '#A7A093', '#8C7442', '#D8C9A5', '#4F6A57'];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  useEffect(()=>{ api.get('/analytics/dashboard/').then(r=>setData(r.data)); }, []);
  const t = data?.totals || {};
  const condition = data?.artifact_condition_distribution || [];
  const cats = data?.artifacts_by_category || [];
  const growth = data?.collection_growth || [];
  return (
    <div>
      <PageHeader title="Collection Analytics" subtitle="Metrics are computed from live database records." />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Artifacts" value={t.artifacts ?? '—'} />
        <StatCard label="Digitized" value={t.digitized_collections ?? '—'} />
        <StatCard label="Research projects" value={t.research_projects ?? '—'} />
        <StatCard label="OCR total/completed" value={`${t.ocr_jobs_completed ?? 0}/${t.ocr_jobs_total ?? 0}`} />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="font-serif text-2xl mb-4">Artifacts by category</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DED0" />
                <XAxis dataKey="name" tick={{fontSize:12}} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#B89A5B" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="font-serif text-2xl mb-4">Condition distribution</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={condition} dataKey="count" nameKey="condition" outerRadius={110} label>
                  {condition.map((_:any, i:number)=>(<Cell key={i} fill={colors[i % colors.length]} />))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-6 xl:col-span-2">
          <h2 className="font-serif text-2xl mb-4">Collection growth</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DED0" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#6E685F" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
