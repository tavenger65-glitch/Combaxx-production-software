'use client';
import { ArrowDownRight, ArrowRight, CalendarDays, ChevronRight, ClipboardList, Clock3, Factory, Plus, Search, Wrench } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useWorkspace } from './workspace';
import { Deadline, Empty, Progress, ProjectIcon, Status } from './ui';
import { deadline, projectProgress, STATUSES, type Project } from '@/lib/model';
export function ProjectCard({p}:{p:Project}){
  const {data}=useWorkspace(), c=projectProgress(p,data.departments);
  return <Link href={'/production/'+encodeURIComponent(p.id)} className="card project-card"><div className="project-card-top"><ProjectIcon project={p}/><div className="project-title"><small>CBX-{p.id} · {p.qty} {p.qty===1?'unit':'units'}</small><h3>{p.name}</h3>{p.demo&&<span className="pill neutral">Demo order</span>}</div><ChevronRight size={19}/></div><div className="project-card-meta"><Status status={p.status}/><Deadline project={p}/></div><div className="small-progress-label"><span>Checklist completion</span><strong>{c.percent===null?'—':c.percent+'%'}</strong></div><Progress value={c.percent}/>{p.reported!==null&&<small>Original reported progress: {p.reported}%</small>}{p.remarks&&<p className="project-remarks">{p.remarks}</p>}</Link>
}
export function Dashboard(){
  const {data,actor}=useWorkspace();
  const projects=data.projects,active=projects.filter(p=>p.status==='In production');
  const repair=projects.filter(p=>p.type==='Repair'&&p.status!=='Completed'),npd=projects.filter(p=>p.type==='NPD'&&p.status!=='Completed');
  const cards=[{label:'Orders in production',value:active.length,desc:'Monitor ongoing projects and orders.',href:'/production?filter=In+production',icon:Factory,tone:'dark-card'},{label:'Orders in queue',value:projects.filter(p=>p.status==='Pending').length,desc:'Projects waiting to enter production.',href:'/production?filter=Pending',icon:Clock3,tone:'sand-card'},{label:'Urgent repairs',value:repair.length,desc:'Repair orders needing attention.',href:'/production?filter=Repair',icon:Wrench,tone:'rose-card'},{label:'New projects',value:npd.length,desc:'Track new product development.',href:'/production?filter=NPD',icon:ClipboardList,tone:'sage-card'}];
  const upcoming=projects.filter(p=>p.status!=='Completed'&&p.due).sort((a,b)=>a.due.localeCompare(b.due));
  const today=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',weekday:'long',day:'numeric',month:'short',year:'numeric'}).format(new Date());
  return <><div className="page-heading"><div><h1>Overview</h1><p>{today} · Welcome back, {actor}.</p></div><div className="heading-summary"><strong>{active.length} in production</strong><span>|</span>{projects.filter(p=>p.status==='Pending').length} pending</div></div>
    <div className="metric-grid">{cards.map(({label,value,desc,href,icon:Icon,tone})=><Link href={href} key={label} className={'metric-card '+tone}><div className="metric-icon"><Icon size={22} strokeWidth={1.8}/></div><div className="metric-number">{String(value).padStart(2,'0')}</div><h3>{label}</h3><p>{desc}</p><ArrowDownRight className="metric-arrow" size={20}/></Link>)}</div>
    {upcoming.length>0&&<section className="deadline-card card"><div className="deadline-icon"><CalendarDays size={23}/></div><div className="deadline-text"><small>Upcoming deadline</small><h3>{upcoming[0].name}</h3><span>{deadline(upcoming[0].due).label} · Due {upcoming[0].due}</span></div><div className="deadline-progress"><span>Production readiness <strong>{projectProgress(upcoming[0],data.departments).percent??0}%</strong></span><Progress value={projectProgress(upcoming[0],data.departments).percent}/></div><Link href={'/production/'+encodeURIComponent(upcoming[0].id)} className="button outline">View order <ArrowRight size={16}/></Link></section>}
    <div className="section-heading"><div><h2>Active projects</h2><p className="muted">Department-level production progress</p></div><Link className="text-link" href="/production">View all <ArrowRight size={16}/></Link></div>
    <div className="project-grid">{active.slice(0,6).map(p=><ProjectCard key={p.id} p={p}/>)}</div>{!active.length&&<Empty title="No active projects" description="Create or start a project to track production."/>}
  </>;
}
export function Production({initialFilter='All'}:{initialFilter?:string}){
  const {data}=useWorkspace();const [query,setQuery]=useState(''),[filter,setFilter]=useState(initialFilter);
  const filters=['All',...STATUSES,'Repair','NPD'];
  const projects=data.projects.filter(p=>(filter==='All'||p.status===filter||p.type===filter)&&[p.name,p.id,p.remarks].some(v=>v.toLowerCase().includes(query.toLowerCase())));
  return <><div className="page-heading"><div><h1>Production</h1><p>Manage orders and track each unit.</p></div><Link href="/production/new" className="button primary"><Plus size={18}/> New project</Link></div><div className="filter-panel"><div className="search-wrap"><Search size={18}/><input aria-label="Search projects" placeholder="Search projects or order ID…" value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filter-list" aria-label="Filter projects">{filters.map(f=><button className={'chip '+(filter===f?'active':'')} key={f} onClick={()=>setFilter(f)} aria-pressed={f===filter}>{f}</button>)}</div></div><p className="muted result-count">{projects.length} {projects.length===1?'project':'projects'}</p><div className="project-grid">{projects.map(p=><ProjectCard key={p.id} p={p}/>)}</div>{!projects.length&&<Empty title="No matching projects" description="Try a different search or filter."/>}</>;
}
