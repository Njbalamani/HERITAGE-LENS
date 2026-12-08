import { useEffect, useState } from 'react';
import api from '../api/client';
import { PageHeader, Card, Button, Input, Select, Textarea, Badge } from '../components/ui';

export default function ConservationPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [artifacts, setArtifacts] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [tab, setTab] = useState<'tasks'|'assessments'>('tasks');
  const [taskForm, setTaskForm] = useState<any>({status:'requested'});
  const [assessForm, setAssessForm] = useState<any>({severity:'low', assessment_date: new Date().toISOString().slice(0,10)});
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [t,a,as] = await Promise.all([api.get('/conservation/tasks/'), api.get('/catalog/artifacts/'), api.get('/conservation/assessments/')]);
    setTasks(t.data.results||t.data); setArtifacts(a.data.results||a.data); setAssessments(as.data.results||as.data);
  };
  useEffect(()=>{ load(); }, []);
  const setT = (k:string,v:any)=>setTaskForm((s:any)=>({...s,[k]:v}));
  const setA = (k:string,v:any)=>setAssessForm((s:any)=>({...s,[k]:v}));

  const saveTask = async (e:React.FormEvent) => {
    e.preventDefault(); setMsg('');
    try { await api.post('/conservation/tasks/', {...taskForm, artifact:Number(taskForm.artifact)}); setMsg('Task created.'); setTaskForm({status:'requested'}); load(); }
    catch(e:any){ setMsg(JSON.stringify(e?.response?.data||'Error')); }
  };
  const saveAssessment = async (e:React.FormEvent) => {
    e.preventDefault(); setMsg('');
    try { await api.post('/conservation/assessments/', {...assessForm, artifact:Number(assessForm.artifact)}); setMsg('Assessment saved.'); setAssessForm({severity:'low', assessment_date: new Date().toISOString().slice(0,10)}); load(); }
    catch(e:any){ setMsg(JSON.stringify(e?.response?.data||'Error')); }
  };

  return (
    <div>
      <PageHeader title="Conservation & Restoration" subtitle="Track condition assessments, restoration tasks, and treatment history. AI observations are assistive only and do not replace conservation specialists." />
      <div className="flex gap-2 mb-6">
        <Button variant={tab==='tasks'?'primary':'ghost'} onClick={()=>setTab('tasks')}>Restoration tasks</Button>
        <Button variant={tab==='assessments'?'primary':'ghost'} onClick={()=>setTab('assessments')}>Condition assessments</Button>
      </div>
      {msg && <div className="mb-4 text-sm text-stone">{msg}</div>}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="p-6">
          {tab==='tasks' ? (
            <form onSubmit={saveTask} className="space-y-3">
              <h2 className="font-serif text-2xl mb-2">New task</h2>
              <div><label className="block text-sm mb-1">Artifact *</label><Select required value={taskForm.artifact||''} onChange={e=>setT('artifact',e.target.value)}><option value="">Select</option>{artifacts.map((a:any)=><option key={a.id} value={a.id}>{a.accession_number} — {a.title}</option>)}</Select></div>
              <div><label className="block text-sm mb-1">Title *</label><Input required value={taskForm.title||''} onChange={e=>setT('title',e.target.value)} /></div>
              <div><label className="block text-sm mb-1">Status</label><Select value={taskForm.status} onChange={e=>setT('status',e.target.value)}>{['requested','approved','in_progress','on_hold','completed','cancelled'].map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}</Select></div>
              <div><label className="block text-sm mb-1">Scheduled date</label><Input type="date" value={taskForm.scheduled_date||''} onChange={e=>setT('scheduled_date',e.target.value||null)} /></div>
              <div><label className="block text-sm mb-1">Treatment plan</label><Textarea rows={3} value={taskForm.treatment_plan||''} onChange={e=>setT('treatment_plan',e.target.value)} /></div>
              <Button type="submit">Create task</Button>
            </form>
          ) : (
            <form onSubmit={saveAssessment} className="space-y-3">
              <h2 className="font-serif text-2xl mb-2">New assessment</h2>
              <div><label className="block text-sm mb-1">Artifact *</label><Select required value={assessForm.artifact||''} onChange={e=>setA('artifact',e.target.value)}><option value="">Select</option>{artifacts.map((a:any)=><option key={a.id} value={a.id}>{a.accession_number} — {a.title}</option>)}</Select></div>
              <div><label className="block text-sm mb-1">Assessment date</label><Input type="date" value={assessForm.assessment_date||''} onChange={e=>setA('assessment_date',e.target.value)} /></div>
              <div><label className="block text-sm mb-1">Severity</label><Select value={assessForm.severity} onChange={e=>setA('severity',e.target.value)}>{['low','medium','high','critical'].map(s=><option key={s} value={s}>{s}</option>)}</Select></div>
              <div><label className="block text-sm mb-1">Condition summary *</label><Textarea required rows={3} value={assessForm.condition_summary||''} onChange={e=>setA('condition_summary',e.target.value)} /></div>
              <div><label className="block text-sm mb-1">Damage type</label><Input value={assessForm.damage_type||''} onChange={e=>setA('damage_type',e.target.value)} /></div>
              <div><label className="block text-sm mb-1">Recommendations</label><Textarea rows={3} value={assessForm.recommendations||''} onChange={e=>setA('recommendations',e.target.value)} /></div>
              <Button type="submit">Save assessment</Button>
            </form>
          )}
        </Card>
        <Card className="p-6 xl:col-span-2">
          <h2 className="font-serif text-2xl mb-4">{tab==='tasks' ? 'Restoration tasks' : 'Assessments'}</h2>
          {tab==='tasks' ? (
            <div className="space-y-3">
              {tasks.map((t:any)=>(
                <div key={t.id} className="p-4 border border-line rounded-lg bg-white/40">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-medium">{t.title}</div>
                      <div className="text-sm text-stone">{t.artifact_title || `Artifact #${t.artifact}`}</div>
                    </div>
                    <Badge tone={t.status==='completed'?'green':t.status==='in_progress'?'gold':'neutral'}>{t.status.replace('_',' ')}</Badge>
                  </div>
                  {t.treatment_plan && <div className="text-sm text-stone mt-2">{t.treatment_plan}</div>}
                </div>
              ))}
              {tasks.length===0 && <div className="text-sm text-stone">No restoration tasks yet.</div>}
            </div>
          ) : (
            <div className="space-y-3">
              {assessments.map((a:any)=>(
                <div key={a.id} className="p-4 border border-line rounded-lg bg-white/40">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-medium">{a.artifact_title || `Artifact #${a.artifact}`}</div>
                    <Badge tone={a.severity==='critical'||a.severity==='high'?'red':a.severity==='medium'?'gold':'neutral'}>{a.severity}</Badge>
                  </div>
                  <div className="text-sm text-stone mt-1">{a.assessment_date} · {a.damage_type || 'No damage type specified'}</div>
                  <div className="text-sm text-stone mt-2">{a.condition_summary}</div>
                </div>
              ))}
              {assessments.length===0 && <div className="text-sm text-stone">No assessments yet.</div>}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
