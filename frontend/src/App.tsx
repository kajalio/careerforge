import { useEffect, useState, type ReactNode } from 'react'
import axios from 'axios'
import { BrowserRouter, NavLink, Navigate, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom'
import {
  BarChart3, BriefcaseBusiness, ChevronRight, CircleUserRound, FileText, LayoutDashboard,
  LogOut, Menu, Plus, Search, Settings, Sparkles, Target, Video, X
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './index.css'

axios.defaults.baseURL = import.meta.env.VITE_API_URL || ''

type Application = {
  id: number; company: string; role: string; location?: string; salary?: string; status: string;
  description?: string; notes?: string; deadline?: string; followUpAt?: string; recruiter?: string;
  source?: string; resumeVersion?: string; appliedAt?: string; jobUrl?: string
}

const stages = [
  ['WISHLIST','Wishlist'], ['APPLIED','Applied'], ['ASSESSMENT','Assessment'],
  ['INTERVIEW','Interview'], ['OFFER','Offer'], ['REJECTED','Rejected']
] as const

function App() {
  const [token, setToken] = useState(localStorage.getItem('careerforge_token'))
  if (!token) return <Login onLogin={setToken} />
  return <BrowserRouter><Shell><Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/tracker" element={<Tracker />} />
    <Route path="/resume" element={<ResumeAnalyzer />} />
    <Route path="/interviews" element={<Interviews />} />
    <Route path="/analytics" element={<Analytics />} />
    <Route path="/profile" element={<Profile />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Shell></BrowserRouter>
}

function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [email,setEmail]=useState('demo@careerforge.app')
  const [password,setPassword]=useState('password')
  const [name,setName]=useState('')
  const [mode,setMode]=useState<'login'|'register'>('login')
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const endpoint=mode==='register'?'/api/auth/register':'/api/auth/login'
      const payload=mode==='register'?{name,email,password}:{email,password}
      const {data}=await axios.post(endpoint,payload)
      localStorage.setItem('careerforge_token',data.token)
      onLogin(data.token)
    } catch (err: unknown) {
      const status=axios.isAxiosError(err)?err.response?.status:undefined
      setError(status===409?'An account already exists for this email.'
        :mode==='register'?'Could not create account. Use at least 6 characters for the password.'
        :'Could not sign in. Use demo@careerforge.app / password.')
    }
    finally { setLoading(false) }
  }
  return <main className="login-page">
    <section className="login-brand">
      <Brand />
      <h1>Turn your career search into a system.</h1>
      <p>Track applications, improve your resume, and prepare with confidence.</p>
      <div className="login-proof"><Sparkles size={18}/><span>Career Intelligence is ready</span></div>
    </section>
    <section className="login-form-wrap">
      <form className="login-form" onSubmit={submit}>
        <div className="eyebrow">{mode==='register'?'CREATE YOUR ACCOUNT':'WELCOME BACK'}</div>
        <h2>{mode==='register'?'Start building your career':'Sign in to CareerForge'}</h2>
        {mode==='register'&&<label>Full name<input value={name} onChange={e=>setName(e.target.value)} required /></label>}
        <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={6} /></label>
        {error && <div className="error">{error}</div>}
        <button className="primary-btn" disabled={loading}>{loading?(mode==='register'?'Creating account…':'Signing in…'):(mode==='register'?'Create account':'Sign in')}</button>
        {mode==='login'&&<button type="button" className="secondary-btn" onClick={()=>{setEmail('demo@careerforge.app');setPassword('password')}}>Use demo account</button>}
        <button type="button" className="text-btn" onClick={()=>{setMode(mode==='login'?'register':'login');setError('')}}>
          {mode==='login'?"Don't have an account? Create one":"Already have an account? Sign in"}
        </button>
      </form>
    </section>
  </main>
}

function authHeader() { return { Authorization: `Bearer ${localStorage.getItem('careerforge_token')}` } }

function Shell({children}:{children:ReactNode}) {
  const [open,setOpen]=useState(false)
  const [profile,setProfile]=useState<any>(null)
  const [search,setSearch]=useState('')
  const navigate=useNavigate()
  useEffect(()=>{
    axios.get('/api/auth/me',{headers:authHeader()}).then(r=>setProfile(r.data)).catch(()=>{})
  },[])
  function logout(){ localStorage.removeItem('careerforge_token'); window.location.href='/' }
  const links=[
    ['/',LayoutDashboard,'Dashboard'], ['/tracker',BriefcaseBusiness,'Applications'],
    ['/resume',FileText,'Resume Analyzer'], ['/interviews',Video,'Interviews'], ['/analytics',BarChart3,'Analytics'],
    ['/profile',Settings,'Profile']
  ] as const
  return <div className="app-shell">
    <aside className={open?'sidebar open':'sidebar'}>
      <div className="side-head"><Brand/><button className="icon-btn close-menu" onClick={()=>setOpen(false)}><X/></button></div>
      <nav>{links.map(([to,Icon,label])=><NavLink key={to} to={to} end={to==='/'} onClick={()=>setOpen(false)}><Icon size={19}/><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-user"><CircleUserRound/><button className="profile-link" onClick={()=>navigate('/profile')}><strong>{profile?.name||'Career seeker'}</strong><small>{profile?.headline||'Career seeker'}</small></button><button onClick={logout} title="Sign out"><LogOut size={17}/></button></div>
    </aside>
    {open && <button className="backdrop" aria-label="Close menu" onClick={()=>setOpen(false)}/>}
    <main className="main-content">
      <header className="topbar"><button className="icon-btn menu-btn" onClick={()=>setOpen(true)}><Menu/></button>
        <form className="top-search" onSubmit={e=>{e.preventDefault();navigate(`/tracker?search=${encodeURIComponent(search.trim())}`)}}><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search applications, companies…" /></form>
        <button className="new-btn" onClick={()=>navigate('/tracker')}><Plus size={17}/> Add application</button>
      </header>
      {children}
    </main>
  </div>
}

function Brand(){return <div className="brand"><div className="brand-mark"><Target size={20}/></div><strong>CareerForge</strong></div>}

function PageHeader({title,subtitle,action}:{title:string;subtitle:string;action?:ReactNode}) {
  return <div className="page-header"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>
}

function Dashboard(){
  const [summary,setSummary]=useState<any>(null)
  const [profile,setProfile]=useState<any>(null)
  const navigate=useNavigate()
  useEffect(()=>{
    axios.get('/api/dashboard',{headers:authHeader()}).then(r=>setSummary(r.data)).catch(()=>{})
    axios.get('/api/auth/me',{headers:authHeader()}).then(r=>setProfile(r.data)).catch(()=>{})
  },[])
  const chart=[{name:'Week 1',apps:3},{name:'Week 2',apps:5},{name:'Week 3',apps:4},{name:'Week 4',apps:8},{name:'This week',apps:summary?.total||6}]
  const cards=[
    ['Total applications',summary?.total??'—','Briefcase','blue'],['Interviews',summary?.interviews??'—','Video','violet'],
    ['Offers',summary?.offers??'—','Target','green'],['Rejections',summary?.rejections??'—','X','rose']
  ] as const
  return <div className="page">
    <PageHeader title={`Good morning, ${profile?.name?.split(' ')[0]||'there'}`} subtitle="Here’s what’s happening with your career search." />
    <section className="stat-grid">{cards.map(([label,value,icon,color])=> {
      const Icon=icon==='Briefcase'?BriefcaseBusiness:icon==='Video'?Video:icon==='Target'?Target:X
      return <article className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={20}/></div><div><span>{label}</span><strong>{value}</strong></div><ChevronRight size={17}/></article>
    })}</section>
    <section className="dashboard-grid">
      <article className="panel activity-panel"><div className="panel-head"><div><h2>Application activity</h2><p>Applications added over time</p></div><button className="filter-btn">Last 30 days</button></div>
        <ResponsiveContainer width="100%" height={230}><AreaChart data={chart} margin={{left:-20,right:10}}>
          <defs><linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#635bff" stopOpacity={0.28}/><stop offset="95%" stopColor="#635bff" stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12}/><YAxis axisLine={false} tickLine={false} fontSize={12}/>
          <Tooltip/><Area type="monotone" dataKey="apps" stroke="#635bff" strokeWidth={3} fill="url(#colorApps)"/>
        </AreaChart></ResponsiveContainer>
      </article>
      <article className="panel next-panel"><div className="panel-head"><div><h2>Recommended next actions</h2><p>AI-powered priorities</p></div><Sparkles size={18}/></div>
        <button className="action-row" onClick={()=>navigate('/interviews')}><span className="action-number violet">1</span><div><strong>Prepare for upcoming interviews</strong><small>Review questions and schedule a mock session</small></div><ChevronRight size={16}/></button>
        <button className="action-row" onClick={()=>navigate('/tracker')}><span className="action-number amber">2</span><div><strong>Review applications needing follow-up</strong><small>Keep every opportunity moving</small></div><ChevronRight size={16}/></button>
        <button className="action-row" onClick={()=>navigate('/resume')}><span className="action-number blue">3</span><div><strong>Improve resume alignment</strong><small>Analyze a role before applying</small></div><ChevronRight size={16}/></button>
        {(summary?.deadlines||[]).length>0&&<div className="deadline-list">
          <span>Upcoming deadlines</span>
          {(summary.deadlines as any[]).slice(0,3).map((item:any)=><button className="deadline-row" key={item.id} onClick={()=>navigate('/tracker')}>
            <strong>{item.company}</strong><small>{item.deadline}</small>
          </button>)}
        </div>}
      </article>
    </section>
  </div>
}

function Tracker(){
  const [apps,setApps]=useState<Application[]>([])
  const [modal,setModal]=useState(false)
  const [detail,setDetail]=useState<Application|null>(null)
  const [searchParams]=useSearchParams()
  const search=searchParams.get('search')?.toLowerCase()||''
  useEffect(()=>{axios.get('/api/applications',{headers:authHeader()}).then(r=>setApps(r.data)).catch(()=>{})},[])
  async function moveApp(id:number,status:string){
    setApps(old=>old.map(a=>a.id===id?{...a,status}:a))
    await axios.patch(`/api/applications/${id}/status`,{status},{headers:authHeader()})
  }
  async function dropApp(id:number,status:string){
    await moveApp(id,status)
  }
  return <div className="page"><PageHeader title="Application tracker" subtitle="Manage every opportunity from wishlist to offer."
    action={<button className="primary-btn compact" onClick={()=>setModal(true)}><Plus size={17}/> New application</button>}/>
    <div className="kanban">{stages.map(([key,label])=>{
      const items=apps.filter(a=>a.status===key && (!search ||
        `${a.company} ${a.role} ${a.location||''}`.toLowerCase().includes(search)))
      return <section className="kanban-column" key={key}
        onDragOver={e=>e.preventDefault()}
        onDrop={e=>{e.preventDefault();const id=Number(e.dataTransfer.getData('application/id'));if(id)dropApp(id,key)}}><div className="column-head"><span>{label}</span><b>{items.length}</b></div>
        {items.map(app=><article className="job-card" key={app.id} draggable
          onDragStart={e=>e.dataTransfer.setData('application/id',String(app.id))}
          onClick={()=>setDetail(app)}>
          <div className="company-logo">{app.company[0]}</div><div className="job-card-main"><strong>{app.company}</strong><small>{app.role}</small><div className="job-meta">{app.location||'Remote'} · {app.salary||'Salary TBD'}</div></div>
          <div className="card-status" onClick={e=>e.stopPropagation()}><select value={app.status} onChange={e=>moveApp(app.id,e.target.value)} aria-label={`Move ${app.company}`}>
            {stages.map(([value,name])=><option value={value} key={value}>{name}</option>)}
          </select></div>
        </article>)}
        <button className="column-add" onClick={()=>setModal(true)}><Plus size={15}/> Add application</button>
      </section>
    })}</div>
    {modal&&<ApplicationModal onClose={()=>setModal(false)} onSaved={app=>{setApps(old=>[app,...old]);setModal(false)}} />}
    {detail&&<ApplicationDetail app={detail} onClose={()=>setDetail(null)} onSaved={app=>{setApps(old=>old.map(a=>a.id===app.id?app:a));setDetail(app)}} onDeleted={()=>{setApps(old=>old.filter(a=>a.id!==detail.id));setDetail(null)}} />}
  </div>
}

function ApplicationModal({onClose,onSaved}:{onClose:()=>void;onSaved:(app:Application)=>void}){
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const payload={company:String(data.get('company')),role:String(data.get('role')),location:String(data.get('location')||''),
      salary:String(data.get('salary')||''),status:String(data.get('status')),jobUrl:String(data.get('jobUrl')||''),
      recruiter:String(data.get('recruiter')||''),source:String(data.get('source')||''),resumeVersion:String(data.get('resumeVersion')||''),
      appliedAt:String(data.get('appliedAt')||'')||null,deadline:String(data.get('deadline')||'')||null,
      followUpAt:String(data.get('followUpAt')||'')||null,description:String(data.get('description')||''),
      notes:String(data.get('notes')||'')}
    const {data:app}=await axios.post('/api/applications',payload,{headers:authHeader()})
    onSaved(app)
  }
  return <div className="modal-wrap"><button className="modal-backdrop" onClick={onClose}/><form className="modal" onSubmit={submit}>
    <div className="modal-head"><div><h2>Add application</h2><p>Capture a new career opportunity</p></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
    <div className="form-grid"><label>Company<input name="company" required placeholder="Google"/></label><label>Role<input name="role" required placeholder="Software Engineer Intern"/></label>
      <label>Location<input name="location" placeholder="Remote"/></label><label>Salary / stipend<input name="salary" placeholder="$12k/mo"/></label>
      <label>Job URL<input name="jobUrl" type="url" placeholder="https://"/></label><label>Stage<select name="status">{stages.map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label>
      <label>Recruiter<input name="recruiter" placeholder="Name or email"/></label><label>Source<select name="source"><option value="">Select source</option><option>Company website</option><option>LinkedIn</option><option>Referral</option><option>Campus placement</option><option>Job board</option></select></label>
      <label>Applied date<input name="appliedAt" type="date"/></label><label>Application deadline<input name="deadline" type="date"/></label>
      <label>Follow-up date<input name="followUpAt" type="date"/></label><label>Resume version<input name="resumeVersion" placeholder="Resume v3"/></label>
      <label className="wide-field">Job description<textarea name="description" placeholder="Paste the role description"/></label>
      <label className="wide-field">Personal notes<textarea name="notes" placeholder="Recruiter conversation, preparation notes, next steps"/></label></div>
    <div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn">Save application</button></div>
  </form></div>
}

function ApplicationDetail({app,onClose,onSaved,onDeleted}:{app:Application;onClose:()=>void;onSaved:(app:Application)=>void;onDeleted:()=>void}){
  const [history,setHistory]=useState<any[]>([])
  useEffect(()=>{
    axios.get(`/api/applications/${app.id}/history`,{headers:authHeader()}).then(r=>setHistory(r.data)).catch(()=>{})
  },[app.id])
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const payload={company:String(data.get('company')),role:String(data.get('role')),location:String(data.get('location')||''),
      salary:String(data.get('salary')||''),status:String(data.get('status')),jobUrl:String(data.get('jobUrl')||''),
      recruiter:String(data.get('recruiter')||''),source:String(data.get('source')||''),resumeVersion:String(data.get('resumeVersion')||''),
      appliedAt:String(data.get('appliedAt')||'')||null,deadline:String(data.get('deadline')||'')||null,
      followUpAt:String(data.get('followUpAt')||'')||null,description:String(data.get('description')||''),
      notes:String(data.get('notes')||'')}
    const {data:next}=await axios.put(`/api/applications/${app.id}`,payload,{headers:authHeader()})
    onSaved(next)
  }
  async function remove(){
    await axios.post(`/api/applications/${app.id}/delete`,{}, {headers:authHeader()})
    onDeleted()
  }
  return <div className="modal-wrap"><button className="modal-backdrop" onClick={onClose}/>
    <form className="modal detail-modal" onSubmit={submit}>
      <div className="modal-head"><div><span className="detail-company">{app.company[0]}</span><div><h2>{app.company}</h2><p>{app.role}</p></div></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
      <div className="detail-layout">
        <div className="form-grid">
          <label>Company<input name="company" defaultValue={app.company} required/></label><label>Role<input name="role" defaultValue={app.role} required/></label>
          <label>Location<input name="location" defaultValue={app.location||''}/></label><label>Salary / stipend<input name="salary" defaultValue={app.salary||''}/></label>
          <label>Job URL<input name="jobUrl" type="url" defaultValue={app.jobUrl||''}/></label><label>Stage<select name="status" defaultValue={app.status}>{stages.map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label>
          <label>Recruiter<input name="recruiter" defaultValue={app.recruiter||''}/></label><label>Source<input name="source" defaultValue={app.source||''}/></label>
          <label>Applied date<input name="appliedAt" type="date" defaultValue={app.appliedAt||''}/></label><label>Deadline<input name="deadline" type="date" defaultValue={app.deadline||''}/></label>
          <label>Follow-up date<input name="followUpAt" type="date" defaultValue={app.followUpAt||''}/></label><label>Resume version<input name="resumeVersion" defaultValue={app.resumeVersion||''}/></label>
          <label className="wide-field">Job description<textarea name="description" defaultValue={app.description||''}/></label>
          <label className="wide-field">Personal notes<textarea name="notes" defaultValue={app.notes||''}/></label>
        </div>
        <aside className="history-panel"><h3>Status history</h3>{history.length===0?<p>No status changes yet.</p>:history.map((item,i)=><div className="timeline-item" key={item.id||i}><span/><div><strong>{String(item.status).charAt(0)+String(item.status).slice(1).toLowerCase()}</strong><small>{item.changedAt?new Date(item.changedAt).toLocaleString():''}</small></div></div>)}</aside>
      </div>
      <div className="modal-actions"><button type="button" className="danger-btn" onClick={remove}>Delete</button><button type="button" className="secondary-btn" onClick={onClose}>Close</button><button className="primary-btn">Save changes</button></div>
    </form>
  </div>
}

function ResumeAnalyzer(){
  const [job,setJob]=useState('')
  const [result,setResult]=useState<any>(null)
  const [file,setFile]=useState<File|null>(null)
  const [loading,setLoading]=useState(false)
  async function analyze(){
    if(!job.trim()) return
    setLoading(true)
    try{
      let r
      if(file){
        const upload=new FormData();upload.append('file',file)
        await axios.post('/api/resumes',upload,{headers:{...authHeader(),'Content-Type':'multipart/form-data'}}).catch(()=>{})
        const form=new FormData();form.append('resume',file);form.append('jobDescription',job);r=await axios.post('/api/ai/resume/analyze',form,{headers:authHeader()})
      }
      else r=await axios.post('/api/ai/analyze',null,{params:{resumeText:'Java Spring Boot React SQL Git REST APIs Docker',jobDescription:job},headers:authHeader()})
      setResult(r.data)
    }finally{setLoading(false)}
  }
  return <div className="page"><PageHeader title="AI Resume Analyzer" subtitle="Match your resume against a job description and improve your ATS score."/>
    <div className="resume-layout"><section className="panel upload-panel"><h2>Analysis inputs</h2>
      <label className="upload-zone"><input type="file" accept=".pdf" onChange={e=>setFile(e.target.files?.[0]||null)}/><FileText size={28}/><strong>{file?.name||'Upload your resume'}</strong><span>PDF up to 10 MB</span></label>
      <label className="job-text">Job description<textarea value={job} onChange={e=>setJob(e.target.value)} placeholder="Paste the full job description here…"/></label>
      <button className="primary-btn" onClick={analyze} disabled={loading}>{loading?<><Sparkles size={17}/>Analyzing…</>:<><Sparkles size={17}/>Analyze match</>}</button>
    </section>
    {result?<section className="analysis-results">
      <article className="panel score-panel"><div className="score-ring" style={{'--score':`${result.matchScore*3.6}deg`} as React.CSSProperties}><strong>{result.matchScore}%</strong><span>Match</span></div><div><h2>Strong match</h2><p>Your profile aligns well with this role.</p></div></article>
      <article className="panel"><h2>Skills found</h2><div className="skill-list">{result.matchingSkills.map((s:string)=><span className="match" key={s}>✓ {s}</span>)}</div></article>
      <article className="panel"><h2>Skills to develop</h2><div className="skill-list">{result.missingSkills.map((s:string)=><span className="missing" key={s}>+ {s}</span>)}</div></article>
      <article className="panel"><h2>Recommended improvements</h2><ul className="recommendations">{result.improvements.map((x:string)=><li key={x}>{x}</li>)}</ul></article>
    </section>:<section className="panel empty-analysis"><div className="empty-orb"><Sparkles/></div><h2>Ready for career intelligence</h2><p>Add a resume and job description to reveal your match score, missing skills, and tailored improvements.</p></section>}
    </div>
  </div>
}

function Interviews(){
  const [items,setItems]=useState<any[]>([])
  const [modal,setModal]=useState(false)
  const [detail,setDetail]=useState<any>(null)
  useEffect(()=>{axios.get('/api/interviews',{headers:authHeader()}).then(r=>setItems(r.data)).catch(()=>{})},[])
  return <div className="page"><PageHeader title="Interview preparation" subtitle="Practice, plan, and keep feedback in one place."
    action={<button className="primary-btn compact" onClick={()=>setModal(true)}><Plus size={17}/> Schedule interview</button>}/>
    <div className="interview-grid">
      {items.length===0&&<article className="panel interview-empty"><Video/><h2>Your interview hub</h2><p>Schedule an interview to create a focused preparation plan.</p><button className="secondary-btn" onClick={()=>setModal(true)}>Schedule interview</button></article>}
      {items.map(i=><article className="panel interview-card" key={i.id} onClick={()=>setDetail(i)}>
        <div className="panel-head"><div><h2>{i.title}</h2><p>{i.type}</p></div><span className={`status-pill ${String(i.status).toLowerCase()}`}>{i.status}</span></div>
        {i.scheduledAt&&<p className="interview-date">{new Date(i.scheduledAt).toLocaleString()}</p>}
        {i.notes&&<p className="interview-note">{i.notes}</p>}
      </article>)}
      <article className="panel prep-card"><div className="panel-head"><div><h2>Question practice</h2><p>Recommended for your next interview</p></div><Target/></div>
        {['Explain a REST API in simple terms','How does Spring manage dependencies?','Tell me about a challenging project'].map((q,i)=><button className="question-row" key={q}><span>0{i+1}</span><strong>{q}</strong><ChevronRight/></button>)}
      </article>
    </div>
    {modal&&<InterviewModal onClose={()=>setModal(false)} onSaved={item=>{setItems(old=>[...old,item]);setModal(false)}} />}
    {detail&&<InterviewDetail interview={detail} onClose={()=>setDetail(null)} onSaved={item=>{setItems(old=>old.map(i=>i.id===item.id?item:i));setDetail(item)}} onDeleted={()=>{setItems(old=>old.filter(i=>i.id!==detail.id));setDetail(null)}} />}
  </div>
}

function InterviewModal({onClose,onSaved}:{onClose:()=>void;onSaved:(item:any)=>void}){
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const payload={
      title:String(data.get('title')),type:String(data.get('type')),
      scheduledAt:String(data.get('scheduledAt')),notes:String(data.get('notes')||''),status:'UPCOMING'
    }
    const {data:item}=await axios.post('/api/interviews',payload,{headers:authHeader()})
    onSaved(item)
  }
  return <div className="modal-wrap"><button className="modal-backdrop" onClick={onClose}/>
    <form className="modal" onSubmit={submit}>
      <div className="modal-head"><div><h2>Schedule interview</h2><p>Add an upcoming interview to your preparation hub</p></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
      <div className="form-grid">
        <label>Interview title<input name="title" required placeholder="Google technical screen"/></label>
        <label>Type<select name="type"><option>Technical</option><option>Behavioral</option><option>HR</option><option>System Design</option></select></label>
        <label>Scheduled date and time<input name="scheduledAt" type="datetime-local" required/></label>
        <label>Notes<textarea name="notes" placeholder="Preparation notes"/></label>
      </div>
      <div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn">Schedule interview</button></div>
    </form>
  </div>
}

function InterviewDetail({interview,onClose,onSaved,onDeleted}:{interview:any;onClose:()=>void;onSaved:(item:any)=>void;onDeleted:()=>void}){
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const payload={title:String(data.get('title')),type:String(data.get('type')),
      scheduledAt:String(data.get('scheduledAt')),notes:String(data.get('notes')||''),
      status:String(data.get('status')),feedback:String(data.get('feedback')||''),
      confidenceScore:Number(data.get('confidenceScore')||0)}
    const {data:item}=await axios.put(`/api/interviews/${interview.id}`,payload,{headers:authHeader()})
    onSaved(item)
  }
  async function remove(){
    await axios.delete(`/api/interviews/${interview.id}`,{headers:authHeader()})
    onDeleted()
  }
  return <div className="modal-wrap"><button className="modal-backdrop" onClick={onClose}/>
    <form className="modal" onSubmit={submit}>
      <div className="modal-head"><div><h2>Interview details</h2><p>Update schedule, status, and feedback</p></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
      <div className="form-grid">
        <label>Interview title<input name="title" defaultValue={interview.title} required/></label>
        <label>Type<select name="type" defaultValue={interview.type}><option>Technical</option><option>Behavioral</option><option>HR</option><option>System Design</option></select></label>
        <label>Scheduled date and time<input name="scheduledAt" type="datetime-local" defaultValue={interview.scheduledAt?.slice(0,16)||''}/></label>
        <label>Status<select name="status" defaultValue={interview.status||'UPCOMING'}><option>UPCOMING</option><option>COMPLETED</option><option>CANCELLED</option></select></label>
        <label className="wide-field">Preparation notes<textarea name="notes" defaultValue={interview.notes||''}/></label>
        <label className="wide-field">Interview feedback<textarea name="feedback" defaultValue={interview.feedback||''} placeholder="What went well? What needs practice?"/></label>
        <label>Confidence score (1-10)<input name="confidenceScore" type="number" min="1" max="10" defaultValue={interview.confidenceScore||5}/></label>
      </div>
      <div className="modal-actions"><button type="button" className="danger-btn" onClick={remove}>Delete</button><button type="button" className="secondary-btn" onClick={onClose}>Close</button><button className="primary-btn">Save changes</button></div>
    </form>
  </div>
}

function Profile(){
  const [profile,setProfile]=useState<any>(null)
  const [saved,setSaved]=useState(false)
  useEffect(()=>{axios.get('/api/auth/me',{headers:authHeader()}).then(r=>setProfile(r.data)).catch(()=>{})},[])
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const payload={name:String(data.get('name')),headline:String(data.get('headline')),skills:String(data.get('skills'))}
    const {data:next}=await axios.put('/api/auth/me',payload,{headers:authHeader()})
    setProfile(next);setSaved(true)
  }
  if(!profile) return <div className="page"><div className="panel">Loading profile…</div></div>
  return <div className="page"><PageHeader title="Career profile" subtitle="Keep your personal career context up to date."/>
    <form className="panel profile-panel" onSubmit={submit}>
      <div className="profile-avatar"><CircleUserRound/></div>
      <div className="form-grid">
        <label>Full name<input name="name" defaultValue={profile.name} required/></label>
        <label>Email address<input value={profile.email} readOnly/></label>
        <label>Professional headline<input name="headline" defaultValue={profile.headline||''} placeholder="Software engineering student"/></label>
        <label>Skills<input name="skills" defaultValue={profile.skills||''} placeholder="Java, React, SQL"/></label>
      </div>
      <div className="modal-actions">{saved&&<span className="saved-message">Profile saved</span>}<button className="primary-btn">Save profile</button></div>
    </form>
  </div>
}

function Analytics(){
  const [summary,setSummary]=useState<any>(null)
  useEffect(()=>{axios.get('/api/dashboard',{headers:authHeader()}).then(r=>setSummary(r.data)).catch(()=>{})},[])
  const chart=[{name:'Mon',value:2},{name:'Tue',value:4},{name:'Wed',value:3},{name:'Thu',value:7},{name:'Fri',value:5},{name:'Sat',value:8},{name:'Sun',value:6}]
  return <div className="page"><PageHeader title="Career analytics" subtitle="Measure your progress and uncover patterns."/>
    <section className="analytics-grid">
      <article className="panel analytics-card"><span>Interview conversion</span><strong>{summary?.applicationToInterviewRate??0}%</strong><small>Applications → interviews</small></article>
      <article className="panel analytics-card"><span>Offer conversion</span><strong>{summary?.total?Math.round((summary.offers/summary.total)*100):0}%</strong><small>Applications → offers</small></article>
      <article className="panel analytics-card"><span>Active applications</span><strong>{summary?.active??0}</strong><small>Currently in progress</small></article>
    </section>
    <section className="dashboard-grid"><article className="panel"><div className="panel-head"><div><h2>Weekly application progress</h2><p>Submitted applications</p></div></div>
      <ResponsiveContainer width="100%" height={280}><AreaChart data={chart}><defs><linearGradient id="colorAnalytics" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#635bff" stopOpacity={0.35}/><stop offset="95%" stopColor="#635bff" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Area type="monotone" dataKey="value" stroke="#635bff" strokeWidth={3} fill="url(#colorAnalytics)"/></AreaChart></ResponsiveContainer></article>
      <article className="panel"><div className="panel-head"><div><h2>Top companies</h2><p>Where you’re applying most</p></div></div>
      {(summary?.topCompanies||[]).map((entry:any[])=>{const [name,count]=entry;return <div className="company-rank" key={name}><b>{name[0]}</b><span>{name}</span><strong>{count}</strong></div>})}
    </article></section>
  </div>
}

export default App
