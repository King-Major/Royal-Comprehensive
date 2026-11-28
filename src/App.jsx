import {useState,useMemo,useCallback} from 'react'
import {LayoutDashboard,Users,ClipboardList,Settings as Cog,GraduationCap,Search,Plus,Pencil,Trash2,X,Download,RotateCcw,CheckCircle2,Menu,TrendingUp,UserPlus,Award,BookOpen,LogOut,Clock,ShieldCheck,Landmark,Wallet,School} from 'lucide-react'
import {CLASSES,SESSIONS,grade,useLS,nextId,seedStudents,seedResults,seedCourses} from './store'

const NAV=[['dash','Dashboard',LayoutDashboard],['students','Students',Users],['results','Results',ClipboardList],['courses','Courses',BookOpen],['settings','Settings',Cog]]
const TNAV=[['courses','Courses',BookOpen]]
const init=n=>n.split(' ').map(x=>x[0]).join('').slice(0,2)
const total=r=>r?(+r.ca||0)+(+r.exam||0):0

export default function App(){
  const [students,setStudents]=useLS('rcss_students',seedStudents)
  const [results,setResults]=useLS('rcss_results',seedResults)
  const [courses,setCourses]=useLS('rcss_courses',seedCourses)
  const [user,setUser]=useLS('rcss_user',()=>null)
  const [view,setView]=useState('dash')
  const [open,setOpen]=useState(false)
  const [toast,setToast]=useState('')
  const say=useCallback(m=>{setToast(m);setTimeout(()=>setToast(''),2200)},[])
  if(!user)return <Login onEnter={u=>{setUser(u);setView(u.role==='teacher'?'courses':'dash')}}/>
  const principal=user.role==='principal'
  const nav=principal?NAV:TNAV
  const cur=nav.find(n=>n[0]===view)||nav[0],v=cur[0]
  const reset=()=>{setStudents(seedStudents());setResults(seedResults());setCourses(seedCourses());say('Demo data restored')}
  const go=k=>{setView(k);setOpen(false)}
  return <div className="app">
    <aside className={'side'+(open?' open':'')}>
      <div className="brand"><span className="logo"><GraduationCap size={22}/></span><div><b>Royal Comprehensive</b><small>Secondary School</small></div></div>
      <nav>{nav.map(([k,l,I])=><button key={k} className={v===k?'on':''} onClick={()=>go(k)}><I size={18}/>{l}</button>)}</nav>
      <div className="who"><span className="av">{init(user.name)}</span><div><b>{user.name}</b><small>{principal?'Principal':'Teacher'}</small></div>
        <button className="ic out" aria-label="Sign out" title="Sign out" onClick={()=>setUser(null)}><LogOut size={17}/></button></div>
    </aside>
    {open&&<div className="scrim" onClick={()=>setOpen(false)}/>}
    <main>
      <header className="top"><button className="ic menu" aria-label="Menu" onClick={()=>setOpen(true)}><Menu size={20}/></button>
        <h1>{cur[1]}</h1><span className="sess">Session 2026/2027</span></header>
      <div className="page" key={v}>
        {v==='dash'&&<Dash students={students} results={results} courses={courses} go={go}/>}
        {v==='students'&&<Students students={students} setStudents={setStudents} setResults={setResults} say={say}/>}
        {v==='results'&&<Results students={students} results={results} setResults={setResults} say={say} courses={courses}/>}
        {v==='courses'&&<Courses courses={courses} setCourses={setCourses} say={say} manage={principal} who={user.name}/>}
        {v==='settings'&&<SettingsView reset={reset} count={students.length}/>}
      </div>
    </main>
    {toast&&<div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div>
}

const ROLES=[['principal','Principal','Full access to students, results and courses.',ShieldCheck,1],['teacher','Teacher','Add the courses you teach.',BookOpen,1],['admin','Administrator','Student registration and records.',School,0],['bursar','Bursar','Administrative records access.',Wallet,0],['student','Student','View your examination results.',Landmark,0]]
function Login({onEnter}){
  const [t,setT]=useState(false),[name,setName]=useState('')
  const pick=r=>r==='principal'?onEnter({role:'principal',name:'Principal'}):setT(true)
  return <div className="login"><div className="lbox">
    <span className="logo big2"><GraduationCap size={28}/></span><h1>Royal Comprehensive Secondary School</h1><p className="mut">Student Information and Results System. Choose how you want to sign in.</p>
    <div className="tiles">{ROLES.map(([k,l,d,I,on])=><button key={k} className="tile" disabled={!on} onClick={()=>pick(k)}><span className="ic big"><I size={20}/></span><b>{l}</b><small>{d}</small>{!on&&<em className="soon"><Clock size={12}/>Coming soon</em>}</button>)}</div>
    <p className="note">Demo mode: no password needed. Data is stored in this browser only.</p></div>
    {t&&<Modal title="Teacher sign in" close={()=>setT(false)}><form className="form" onSubmit={e=>{e.preventDefault();if(name.trim())onEnter({role:'teacher',name:name.trim()})}}>
      <label className="full">Your full name<input value={name} onChange={e=>setName(e.target.value)} autoFocus placeholder="e.g. Mrs. Adebayo"/></label>
      <div className="full end"><button type="button" className="btn ghost" onClick={()=>setT(false)}>Cancel</button><button className="btn" disabled={!name.trim()}>Continue</button></div></form></Modal>}
  </div>
}

function Dash({students,results,courses,go}){
  const SUBJECTS=courses.map(c=>c.name)
  const d=useMemo(()=>{
    const by=CLASSES.map(c=>[c,students.filter(s=>s.cls===c).length])
    let sum=0,n=0,pass=0;const dist={A:0,B:0,C:0,D:0,E:0,F:0}
    students.forEach(s=>SUBJECTS.forEach(sub=>{const r=results[s.id]?.[sub];if(r){const t=total(r);sum+=t;n++;if(t>=40)pass++;dist[grade(t)[0]]++}}))
    const done=students.filter(s=>SUBJECTS.every(sub=>results[s.id]?.[sub])).length
    return {by,avg:n?(sum/n).toFixed(1):0,pass:n?Math.round(pass/n*100):0,dist,done}
  },[students,results,courses])
  const max=Math.max(1,...d.by.map(x=>x[1])),dm=Math.max(1,...Object.values(d.dist))
  const recent=[...students].sort((a,b)=>b.created-a.created).slice(0,5)
  return <>
    <div className="stats">
      <Stat I={Users} l="Total students" v={students.length}/>
      <Stat I={Award} l="Results complete" v={`${d.done}/${students.length}`}/>
      <Stat I={TrendingUp} l="School average" v={d.avg}/>
      <Stat I={CheckCircle2} l="Subject pass rate" v={d.pass+'%'}/>
    </div>
    <div className="grid2">
      <section className="card"><h2>Enrolment by class</h2><div className="bars">{d.by.map(([c,n])=><div key={c} className="bar"><span>{n}</span><i style={{height:`${n/max*100}%`}}/><em>{c}</em></div>)}</div></section>
      <section className="card"><h2>Grade distribution</h2><div className="hbars">{Object.entries(d.dist).map(([g,n])=><div key={g}><b>{g}</b><u><i style={{width:`${n/dm*100}%`}}/></u><span>{n}</span></div>)}</div></section>
    </div>
    <section className="card"><div className="row"><h2>Recently registered</h2><button className="btn ghost" onClick={()=>go('students')}>View all students</button></div>
      <table><tbody>{recent.map(s=><tr key={s.id}><td><Who s={s}/></td><td>{s.cls}</td><td className="mut">{s.id}</td></tr>)}</tbody></table></section>
  </>
}
const Stat=({I,l,v})=><div className="card stat"><span className="ic big"><I size={20}/></span><div><small>{l}</small><b>{v}</b></div></div>
const Who=({s})=><div className="who2"><span className="av">{init(s.first+' '+s.last)}</span><div><b>{s.first} {s.last}</b><small>{s.gender}</small></div></div>

const blank={first:'',last:'',gender:'Female',dob:'',cls:CLASSES[0],session:SESSIONS[1],guardian:'',phone:'',address:''}
function Students({students,setStudents,setResults,say}){
  const [q,setQ]=useState(''),[fc,setFc]=useState(''),[fs,setFs]=useState('')
  const [form,setForm]=useState(null),[del,setDel]=useState(null),[err,setErr]=useState('')
  const list=useMemo(()=>{const t=q.toLowerCase();return students.filter(s=>(!fc||s.cls===fc)&&(!fs||s.session===fs)&&(!t||`${s.first} ${s.last} ${s.id}`.toLowerCase().includes(t)))},[students,q,fc,fs])
  const save=e=>{e.preventDefault()
    if(!form.first.trim()||!form.last.trim()||!form.guardian.trim())return setErr('First name, last name and guardian are required.')
    if(form.id){setStudents(p=>p.map(s=>s.id===form.id?form:s));say('Student updated')}
    else{setStudents(p=>[{...form,id:nextId(p),created:Date.now()},...p]);say('Student registered')}
    setForm(null);setErr('')}
  const remove=()=>{setStudents(p=>p.filter(s=>s.id!==del.id));setResults(p=>{const n={...p};delete n[del.id];return n});setDel(null);say('Student removed')}
  const csv=()=>{const h=['ID','First name','Last name','Gender','DOB','Class','Session','Guardian','Phone','Address']
    const rows=students.map(s=>[s.id,s.first,s.last,s.gender,s.dob,s.cls,s.session,s.guardian,s.phone,s.address].map(v=>`"${v}"`).join(','))
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[h.join(','),...rows].join('\n')],{type:'text/csv'}));a.download='students.csv';a.click()}
  const set=k=>e=>setForm(f=>({...f,[k]:e.target.value}))
  return <>
    <div className="bar2">
      <label className="search"><Search size={16}/><input placeholder="Search name or student ID" value={q} onChange={e=>setQ(e.target.value)}/></label>
      <select value={fc} onChange={e=>setFc(e.target.value)}><option value="">All classes</option>{CLASSES.map(c=><option key={c}>{c}</option>)}</select>
      <select value={fs} onChange={e=>setFs(e.target.value)}><option value="">All sessions</option>{SESSIONS.map(c=><option key={c}>{c}</option>)}</select>
      <button className="btn ghost" onClick={csv}><Download size={16}/>Export</button>
      <button className="btn" onClick={()=>{setForm(blank);setErr('')}}><UserPlus size={16}/>Register student</button>
    </div>
    <section className="card tbl"><table><thead><tr><th>Student</th><th>ID</th><th>Class</th><th>Session</th><th>Guardian</th><th/></tr></thead>
      <tbody>{list.map(s=><tr key={s.id}><td><Who s={s}/></td><td className="mut">{s.id}</td><td><span className="pill">{s.cls}</span></td><td>{s.session}</td><td>{s.guardian}<small className="blk">{s.phone}</small></td>
        <td className="act"><button className="ic" aria-label="Edit" onClick={()=>{setForm(s);setErr('')}}><Pencil size={16}/></button><button className="ic dng" aria-label="Delete" onClick={()=>setDel(s)}><Trash2 size={16}/></button></td></tr>)}</tbody></table>
      {!list.length&&<div className="empty"><Users size={28}/><p>No students match these filters. Clear the search or register a new student.</p></div>}
    </section>
    {form&&<Modal title={form.id?'Edit student':'Register student'} close={()=>setForm(null)}><form onSubmit={save} className="form">
      <label>First name<input value={form.first} onChange={set('first')} autoFocus/></label>
      <label>Last name<input value={form.last} onChange={set('last')}/></label>
      <label>Gender<select value={form.gender} onChange={set('gender')}><option>Female</option><option>Male</option></select></label>
      <label>Date of birth<input type="date" value={form.dob} onChange={set('dob')}/></label>
      <label>Class<select value={form.cls} onChange={set('cls')}>{CLASSES.map(c=><option key={c}>{c}</option>)}</select></label>
      <label>Academic session<select value={form.session} onChange={set('session')}>{SESSIONS.map(c=><option key={c}>{c}</option>)}</select></label>
      <label>Guardian name<input value={form.guardian} onChange={set('guardian')}/></label>
      <label>Guardian phone<input value={form.phone} onChange={set('phone')}/></label>
      <label className="full">Home address<input value={form.address} onChange={set('address')}/></label>
      {err&&<p className="err full">{err}</p>}
      <div className="full end"><button type="button" className="btn ghost" onClick={()=>setForm(null)}>Cancel</button><button className="btn">{form.id?'Save changes':'Register student'}</button></div>
    </form></Modal>}
    {del&&<Modal title="Remove student?" close={()=>setDel(null)}><p className="mut">{del.first} {del.last} ({del.id}) and all their results will be deleted.</p>
      <div className="end"><button className="btn ghost" onClick={()=>setDel(null)}>Cancel</button><button className="btn red" onClick={remove}>Remove student</button></div></Modal>}
  </>
}
const Modal=({title,close,children})=><div className="modal" onMouseDown={e=>e.target===e.currentTarget&&close()}><div className="sheet"><div className="row"><h2>{title}</h2><button className="ic" aria-label="Close" onClick={close}><X size={18}/></button></div>{children}</div></div>

function Results({students,results,setResults,say,courses}){
  const [cls,setCls]=useState(CLASSES[0]),[subSel,setSub]=useState('')
  const opts=courses.filter(c=>c.classes.includes(cls)).map(c=>c.name)
  const sub=opts.includes(subSel)?subSel:opts[0]||''
  const list=useMemo(()=>sub?students.filter(s=>s.cls===cls):[],[students,cls,sub])
  const upd=(id,k,max,v)=>{const n=Math.max(0,Math.min(max,v===''?0:+v))
    setResults(p=>({...p,[id]:{...p[id],[sub]:{...(p[id]?.[sub]||{ca:0,exam:0}),[k]:n}}}))}
  const scores=list.map(s=>total(results[s.id]?.[sub])).filter((_,i)=>results[list[i].id]?.[sub])
  const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):'–'
  const best=scores.length?Math.max(...scores):'–'
  return <>
    <div className="bar2"><select value={cls} onChange={e=>setCls(e.target.value)}>{CLASSES.map(c=><option key={c}>{c}</option>)}</select>
      <select value={sub} onChange={e=>setSub(e.target.value)}>{opts.map(c=><option key={c}>{c}</option>)}</select>
      <span className="chip">Class average {avg}</span><span className="chip">Highest {best}</span>
      <button className="btn ghost push" onClick={()=>say('Results saved')}><CheckCircle2 size={16}/>Saved automatically</button></div>
    <section className="card tbl"><table><thead><tr><th>Student</th><th>CA (40)</th><th>Exam (60)</th><th>Total</th><th>Grade</th><th>Remark</th></tr></thead>
      <tbody>{list.map(s=>{const r=results[s.id]?.[sub],t=total(r),[g,m]=grade(t)
        return <tr key={s.id}><td><Who s={s}/></td>
          <td><input className="num" type="number" min="0" max="40" value={r?r.ca:''} onChange={e=>upd(s.id,'ca',40,e.target.value)}/></td>
          <td><input className="num" type="number" min="0" max="60" value={r?r.exam:''} onChange={e=>upd(s.id,'exam',60,e.target.value)}/></td>
          <td><b>{r?t:'–'}</b></td><td>{r&&<span className={'g g'+g}>{g}</span>}</td><td className="mut">{r?m:'Not uploaded'}</td></tr>})}</tbody></table>
      {!list.length&&<div className="empty"><ClipboardList size={28}/><p>{sub?`No students in ${cls} yet. Register students first.`:`No courses for ${cls} yet. Add one in Courses.`}</p></div>}
    </section>
    <p className="note">Grading: A 70–100 · B 60–69 · C 50–59 · D 45–49 · E 40–44 · F below 40. Totals and grades update as scores are entered.</p>
  </>
}

function SettingsView({reset,count}){
  return <section className="card"><h2>Demo data</h2>
    <p className="mut">This demo stores everything in your browser’s local storage ({count} students). No server or database is used, so clearing browser data removes it.</p>
    <button className="btn red" onClick={reset}><RotateCcw size={16}/>Restore sample data</button></section>
}

function Courses({courses,setCourses,say,manage,who}){
  const [f,setF]=useState(null),[del,setDel]=useState(null),[err,setErr]=useState('')
  const tog=c=>setF(x=>({...x,classes:x.classes.includes(c)?x.classes.filter(k=>k!==c):[...x.classes,c]}))
  const save=e=>{e.preventDefault()
    const name=f.name.trim()
    if(!name||!f.classes.length)return setErr('Enter a course name and pick at least one class.')
    if(courses.some(c=>c.id!==f.id&&c.name.toLowerCase()===name.toLowerCase()))return setErr('A course with this name already exists.')
    const c={...f,name,code:(f.code.trim()||name.slice(0,3)).toUpperCase()}
    if(f.id){setCourses(p=>p.map(x=>x.id===f.id?c:x));say('Course updated')}else{setCourses(p=>[...p,{...c,id:'c'+Date.now()}]);say('Course added')}
    setF(null);setErr('')}
  return <>
    <div className="bar2"><p className="mut grow">{manage?'All courses offered this session.':'Add the courses you teach. The principal reviews them. More teacher tools are coming soon.'}</p>
      <button className="btn" onClick={()=>{setF({name:'',code:'',classes:[],teacher:who});setErr('')}}><Plus size={16}/>Add course</button></div>
    <section className="card tbl"><table><thead><tr><th>Course</th><th>Code</th><th>Classes</th><th>Added by</th>{manage&&<th/>}</tr></thead>
      <tbody>{courses.map(c=><tr key={c.id}><td><b>{c.name}</b></td><td className="mut">{c.code}</td>
        <td>{c.classes.length===CLASSES.length?<span className="pill">All classes</span>:c.classes.map(k=><span key={k} className="pill sp">{k}</span>)}</td><td>{c.teacher}</td>
        {manage&&<td className="act"><button className="ic" aria-label="Edit" onClick={()=>{setF(c);setErr('')}}><Pencil size={16}/></button><button className="ic dng" aria-label="Delete" onClick={()=>setDel(c)}><Trash2 size={16}/></button></td>}</tr>)}</tbody></table>
      {!courses.length&&<div className="empty"><BookOpen size={28}/><p>No courses yet. Add the first one.</p></div>}</section>
    {f&&<Modal title={f.id?'Edit course':'Add course'} close={()=>setF(null)}><form className="form" onSubmit={save}>
      <label>Course name<input value={f.name} onChange={e=>setF({...f,name:e.target.value})} autoFocus/></label>
      <label>Course code (optional)<input value={f.code} onChange={e=>setF({...f,code:e.target.value})}/></label>
      <div className="full"><small className="lbl">Classes taking this course</small><div className="chips">{CLASSES.map(k=><button type="button" key={k} className={'cb'+(f.classes.includes(k)?' on':'')} onClick={()=>tog(k)}>{k}</button>)}</div></div>
      {err&&<p className="err full">{err}</p>}
      <div className="full end"><button type="button" className="btn ghost" onClick={()=>setF(null)}>Cancel</button><button className="btn">{f.id?'Save changes':'Add course'}</button></div></form></Modal>}
    {del&&<Modal title="Remove course?" close={()=>setDel(null)}><p className="mut">{del.name} will no longer appear in Results. Scores already entered are kept.</p>
      <div className="end"><button className="btn ghost" onClick={()=>setDel(null)}>Cancel</button><button className="btn red" onClick={()=>{setCourses(p=>p.filter(x=>x.id!==del.id));setDel(null);say('Course removed')}}>Remove course</button></div></Modal>}
  </>
}
