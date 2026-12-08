import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { Card, Badge } from '../components/ui';
import { Landmark, ArrowRight } from 'lucide-react';

export default function PublicPortalPage({ embedded = false }: { embedded?: boolean }) {
  const [exhibitions, setExhibitions] = useState<any[]>([]);
  const [artifacts, setArtifacts] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);

  useEffect(() => {
    api.get('/exhibitions/exhibitions/').then(r=>setExhibitions(r.data.results||r.data)).catch(()=>{});
    api.get('/catalog/artifacts/').then(r=>setArtifacts((r.data.results||r.data).filter((a:any)=>a.is_public))).catch(()=>{});
  }, []);

  const content = (
    <div>
      {!embedded && (
        <header className="border-b border-line bg-paper/80 backdrop-blur sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-gold/15 text-gold flex items-center justify-center"><Landmark size={20}/></div><div><div className="font-serif text-2xl">HeritageLens</div><div className="text-xs text-stone">Public Museum Portal</div></div></div>
            <Link to="/login" className="text-sm text-goldDark hover:underline">Staff sign in</Link>
          </div>
        </header>
      )}
      <div className={embedded ? '' : 'max-w-7xl mx-auto px-6 py-10'}>
        <div className="mb-10">
          <div className="text-sm text-goldDark uppercase tracking-[0.2em] mb-3">Digital Collections</div>
          <h1 className="font-serif text-5xl text-charcoal max-w-3xl leading-tight">Explore cultural heritage collections shared by participating institutions.</h1>
          <p className="text-stone mt-4 max-w-2xl">Only records approved for public access are shown. Historical descriptions and provenance information are presented as recorded by institutions.</p>
        </div>

        <section className="mb-12">
          <div className="flex items-end justify-between mb-5">
            <h2 className="font-serif text-3xl">Published exhibitions</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {exhibitions.map((ex:any) => (
              <button key={ex.id} onClick={()=>setSelected(ex)} className="text-left">
                <Card className="p-6 hover:shadow-lg transition-shadow h-full">
                  <div className="text-xs text-goldDark uppercase tracking-wider">{ex.institution_name}</div>
                  <div className="font-serif text-2xl mt-2 text-charcoal">{ex.title}</div>
                  <p className="text-sm text-stone mt-3 line-clamp-3">{ex.summary || ex.description || 'No summary provided.'}</p>
                  <div className="mt-5 inline-flex items-center gap-2 text-sm text-goldDark">View exhibition <ArrowRight size={14}/></div>
                </Card>
              </button>
            ))}
            {exhibitions.length===0 && <Card className="p-8 text-stone">No public exhibitions published yet.</Card>}
          </div>
        </section>

        {selected && (
          <section className="mb-12">
            <Card className="p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="text-xs text-goldDark uppercase tracking-wider">Exhibition</div>
                  <h3 className="font-serif text-3xl mt-1">{selected.title}</h3>
                  <p className="text-stone mt-2 max-w-3xl">{selected.description || selected.summary}</p>
                </div>
                <button onClick={()=>setSelected(null)} className="text-sm text-stone hover:text-charcoal">Close</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {(selected.exhibition_artifacts||[]).map((it:any)=>(
                  <div key={it.id} className="border border-line rounded-lg overflow-hidden bg-white/50">
                    <div className="h-44 bg-[#EAE3D5] flex items-center justify-center overflow-hidden">{it.artifact_image ? <img src={it.artifact_image} className="w-full h-full object-cover" /> : <span className="text-sm text-stone">No image</span>}</div>
                    <div className="p-4">
                      <div className="font-medium">{it.artifact_title}</div>
                      <div className="text-sm text-stone">{it.artifact_period || 'Period not specified'}</div>
                      {it.narrative && <p className="text-sm text-stone mt-2">{it.narrative}</p>}
                    </div>
                  </div>
                ))}
                {(selected.exhibition_artifacts||[]).length===0 && <div className="text-sm text-stone">No artifacts added to this exhibition yet.</div>}
              </div>
            </Card>
          </section>
        )}

        <section>
          <h2 className="font-serif text-3xl mb-5">Public artifacts</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {artifacts.map((a:any) => {
              const img = a.images?.find((i:any)=>i.is_primary) || a.images?.[0];
              return (
                <Card key={a.id} className="overflow-hidden">
                  <div className="h-48 bg-[#EAE3D5]">{img ? <img src={img.image} className="w-full h-full object-cover" /> : <div className="h-full flex items-center justify-center text-stone text-sm">No image</div>}</div>
                  <div className="p-4">
                    <div className="font-serif text-lg leading-snug">{a.title}</div>
                    <div className="text-sm text-stone mt-1">{a.estimated_period || 'Period not specified'}</div>
                    <div className="mt-3 flex gap-2"><Badge>{a.category_name || 'Artifact'}</Badge></div>
                  </div>
                </Card>
              );
            })}
            {artifacts.length===0 && <Card className="p-8 text-stone">No public artifacts available.</Card>}
          </div>
        </section>
      </div>
    </div>
  );

  if (embedded) return content;
  return <div className="min-h-screen bg-ivory">{content}</div>;
}
