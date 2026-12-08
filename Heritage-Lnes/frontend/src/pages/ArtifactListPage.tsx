import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { PageHeader, Card, Input, Select, Badge, Button } from '../components/ui';
import type { Artifact } from '../types';
import { Plus, Search } from 'lucide-react';

export default function ArtifactListPage() {
  const [items, setItems] = useState<Artifact[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const params: any = {};
    if (q) params.q = q;
    if (status) params.status = status;
    const res = await api.get('/catalog/artifacts/', { params });
    setItems(res.data.results || res.data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  return (
    <div>
      <PageHeader title="Artifact Catalogue" subtitle="Manage and explore the institution's digital collection records." action={<Link to="/app/artifacts/new"><Button><Plus size={16}/>Register artifact</Button></Link>} />
      <Card className="p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-3 text-stone" />
            <Input placeholder="Search title, accession number, material, period..." value={q} onChange={e=>setQ(e.target.value)} className="pl-9" />
          </div>
          <Select value={status} onChange={e=>setStatus(e.target.value)} className="md:w-56">
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="catalogued">Catalogued</option>
            <option value="on_display">On display</option>
            <option value="in_conservation">In conservation</option>
            <option value="archived">Archived</option>
          </Select>
          <Button variant="secondary" onClick={load}>Search</Button>
        </div>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {items.map(a => {
          const img = a.images?.find(i=>i.is_primary) || a.images?.[0];
          return (
            <Link key={a.id} to={`/app/artifacts/${a.id}`}>
              <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full">
                <div className="h-52 bg-[#EAE3D5] flex items-center justify-center overflow-hidden">
                  {img ? <img src={img.image} alt={a.title} className="w-full h-full object-cover" /> : <div className="text-stone text-sm">No image</div>}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-serif text-xl text-charcoal leading-snug">{a.title}</div>
                      <div className="text-sm text-stone mt-1">{a.accession_number}</div>
                    </div>
                    <Badge tone={a.status==='in_conservation'?'red':a.status==='on_display'?'gold':'neutral'}>{a.status.replace('_',' ')}</Badge>
                  </div>
                  <div className="mt-4 text-sm text-stone line-clamp-2">{a.description || 'No description provided.'}</div>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone">
                    {a.category_name && <span className="px-2 py-1 bg-[#F1EBDF] rounded">{a.category_name}</span>}
                    {a.estimated_period && <span className="px-2 py-1 bg-[#F1EBDF] rounded">{a.estimated_period}</span>}
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
      {!loading && items.length === 0 && <Card className="p-10 text-center text-stone mt-4">No artifacts found. Create one or adjust filters.</Card>}
      {loading && <div className="text-stone">Loading...</div>}
    </div>
  );
}
