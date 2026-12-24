'use client';
import { projectHref, checklistHref } from '@/lib/routes';
import { ArrowDownRight, ArrowRight, CalendarDays, ChevronRight, ClipboardList, Clock3, Factory, Plus, Search, Wrench } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useWorkspace } from './workspace';
import { Deadline, Empty, Progress, ProjectIcon, Status } from './ui';
import { deadline, projectProgress, STATUSES, type Project } from '@/lib/model';
export function ProjectCard({p}:{p:Project}){
  const {data}=useWorkspace(), c=projectProgress(p,data.departments);
  return <Link href={projectHref(p.id)} className="card project-card"><div className="project-card-top"><ProjectIcon project={p}/><div className="project-title"><small>CBX-{p.id} · {p.qty} {p.qty===1?'unit':'units'}</small><h3>{p.name}</h3>{p.demo&&<span className="pill neutral">Demo order</span>}{p.historical&&<span className="pill neutral">16 Dec snapshot</span>}</div><ChevronRight size={19}/></div><div className="project-card-meta"><Status status={p.status}/><Deadline project={p}/></div><div className="small-progress-label"><span>Checklist completion</span><strong>{c.percent===null?'—':c.percent+'%'}</strong></div><Progress value={c.percent}/>{p.reported!==null&&<small>Original reported progress: {p.reported}%</small>}{p.remarks&&<p className="project-remarks">{p.remarks}</p>}</Link>
}
export { Dashboard } from './overview';
export function Production({initialFilter='All'}:{initialFilter?:string}){
  const {data}=useWorkspace();const [query,setQuery]=useState(''),[filter,setFilter]=useState(initialFilter);
  const filters=['All',...STATUSES,'Repair','NPD'];
  const projects=data.projects.filter(p=>(filter==='All'||p.status===filter||p.type===filter)&&[p.name,p.id,p.remarks].some(v=>v.toLowerCase().includes(query.toLowerCase())));
  return <><div className="page-heading"><div><h1>Production</h1><p>Manage orders and track each unit. Historical records are not current factory data.</p></div><Link href="/production/new" className="button primary"><Plus size={18}/> New project</Link></div><div className="filter-panel"><div className="search-wrap"><Search size={18}/><input aria-label="Search projects" placeholder="Search projects or order ID…" value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filter-list" aria-label="Filter projects">{filters.map(f=><button className={'chip '+(filter===f?'active':'')} key={f} onClick={()=>setFilter(f)} aria-pressed={f===filter}>{f}</button>)}</div></div><p className="muted result-count">{projects.length} {projects.length===1?'project':'projects'}</p><div className="project-grid">{projects.map(p=><ProjectCard key={p.id} p={p}/>)}</div>{!projects.length&&<Empty title="No matching projects" description="Try a different search or filter."/>}</>;
}
