'use client';
import Link from 'next/link';
import { useState,useRef } from 'react';
import { Bell, Search, X, Menu, Moon, Sun, ImageOff, ChevronDown } from 'lucide-react';
import { useWorkspace } from './workspace';
import { projectHref } from '@/lib/routes';
import {projectPhoto} from '@/lib/photos';
import { deadline, projectProgress, STATUSES, type Project } from '@/lib/model';

const ASSET='/dashboard/';
export function FigmaIcon({file,className='',size=18}:{file:string;className?:string;size?:number}){return <img src={ASSET+file+'.svg'} width={size} height={size} alt="" aria-hidden="true" className={className} />}
function Photo({p}:{p:Project}){const match=projectPhoto(p);return <div className="home-product-photo">{match?<img src={match.src} alt={p.name+(match.reference?' — reference image':'')} loading="lazy"/>:<ImageOff size={21} strokeWidth={1.5} aria-label="No product photo yet"/>}</div>}
const statusName:Record<string,string>={'In production':'W.I.P.','Pending':'Pending','On hold':'On hold','Completed':'Complete','Under trials':'Under trials','Under review':'Under review'};
function ProductRow({p}:{p:Project}){const {data}=useWorkspace();const calculated=projectProgress(p,data.departments);const hasTasks=Object.keys(p.tasks).length>0;const percent=hasTasks?calculated.percent:p.reported;const match=projectPhoto(p);const meta=[p.demo?'Demo order':p.historical?`CBX-${p.id} · 16 Dec snapshot`:`CBX-${p.id}`,p.type!=='Unclassified'?p.type:'',match?.reference?'Reference image':''].filter(Boolean).join(' · ');return <Link href={projectHref(p.id)} className="home-table-row" aria-label={`Open ${p.name}`}><div className="home-product"><Photo p={p}/><div className="home-product-copy"><strong>{p.name}</strong><small>{meta}</small></div></div><div className="home-qty">{String(p.qty).padStart(2,'0')}</div><div className="home-status"><span className={'home-status-pill '+p.status.toLowerCase().replaceAll(' ','-')}>{statusName[p.status]}</span></div><div className="home-row-progress"><small>{percent===null?'Not recorded':percent+'%'+(!hasTasks?' reported':'')}</small><div className="home-track" role="progressbar" aria-label={p.name+' progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent??undefined}><div style={{width:(percent??0)+'%'}}/></div></div><span className="home-open"><FigmaIcon file="imgChevronRightIcon1" size={15}/></span></Link>}
export function Dashboard(){
 const {data,notify,theme,toggleTheme}=useWorkspace();
 const projects=data.projects;
 const active=projects.filter(p=>p.status==='In production').length,pending=projects.filter(p=>p.status==='Pending').length,hold=projects.filter(p=>p.status==='On hold').length,done=projects.filter(p=>p.status==='Completed').length,npd=projects.filter(p=>p.type==='NPD'&&p.status!=='Completed').length,trials=projects.filter(p=>p.status==='Under trials'||p.status==='Under review').length;
 const [query,setQuery]=useState(''),[filter,setFilter]=useState('All'),[searchOpen,setSearchOpen]=useState(false),[notifications,setNotifications]=useState(false);
 const searchRef=useRef<HTMLInputElement>(null);
 function showSearch(){setSearchOpen(true);requestAnimationFrame(()=>searchRef.current?.focus())}
 const filtered=projects.filter(p=>(filter==='All'||p.status===filter||p.type===filter||(filter==='Trials'&&['Under trials','Under review'].includes(p.status)))&&[p.name,p.id,p.remarks,p.type].some(x=>x.toLowerCase().includes(query.toLowerCase())));
 const cardData=[
 {label:'Orders in production',value:String(active).padStart(2,'0'),desc:'Monitor ongoing projects and orders',tone:'metric-dark',action:()=>setFilter('In production')},
 {label:'Under trials',value:String(trials).padStart(2,'0'),desc:'Projects awaiting trials or review',tone:'metric-white',action:()=>setFilter('Trials')},
 {label:'Items in inventory',value:String(data.inventory.length).padStart(2,'0'),desc:'View stock and material availability',tone:'metric-cream',action:()=>window.location.assign('/inventory/')},
 {label:'New projects',value:String(npd).padStart(2,'0'),desc:'New product development',tone:'metric-sage',action:()=>setFilter('NPD')},
 ];
 const breakdown=[{label:'In progress',count:active,color:'#96c8b0'},{label:'Pending',count:pending,color:'#eec782'},{label:'On hold',count:hold,color:'#666b76'},{label:'Under review / trials',count:trials,color:'#b8a6d2'},{label:'Completed',count:done,color:'#7aa7ce'}];
 const total=projects.length,percentage=total?Math.round(active/total*100):0;let from=0;
 const slices=breakdown.filter(x=>x.count>0).map(x=>{const to=from+x.count/Math.max(total,1)*360;const s=`${x.color} ${from+Math.min(1.5,(to-from)/5)}deg ${to-Math.min(1.5,(to-from)/5)}deg, #17191d ${Math.max(from,to-Math.min(1.5,(to-from)/5))}deg ${Math.min(360,to+1.5)}deg`;from=to;return s});
 const ring=total?`conic-gradient(#17191d 0deg 1.5deg, ${slices.join(',')})`:'#35383f';
 const alerts=projects.filter(p=>p.status!=='Completed'&&deadline(p.due).days!==null&&deadline(p.due).days!<=5);
 return <div className="home-overview">
   <div className="home-header">
     <div className="home-heading"><h1>Overview</h1><p>Review demo · Historical records from 16 Dec 2026</p></div>
     <div className="home-header-actions">
       <button className="home-icon-control" aria-label="Search projects" onClick={showSearch}><FigmaIcon file="imgSearchIcon"/></button>
       <div className="home-notify-wrapper"><button className="home-icon-control" aria-label="Notifications" aria-expanded={notifications} onClick={()=>setNotifications(v=>!v)}><FigmaIcon file="imgBellIcon"/></button>
       {notifications&&<div className="home-notifications"><div><strong>Deadline alerts</strong><button aria-label="Close notifications" onClick={()=>setNotifications(false)}><X size={17}/></button></div>{alerts.length?alerts.map(p=><Link key={p.id} href={projectHref(p.id)}>{p.name}<small>{deadline(p.due).label}</small></Link>):<p>No upcoming deadline alerts.</p>}</div>}</div>
       <Link className="home-action secondary" href="/inventory/?add=1">+ Add Stock</Link>
       <Link className="home-action primary" href="/production/new/">+ Create Project</Link>
     </div>
   </div>
   <div className="home-metrics">{cardData.map(c=><button key={c.label} className={'home-metric '+c.tone} onClick={c.action}><div className="home-metric-icon"><img src={ASSET+'imgRobotMark.svg'} width={26} height={25} alt=""/></div><div className="home-metric-value">{c.value}</div><h3>{c.label}</h3><p>{c.desc}</p></button>)}</div>
   <div className="home-section">
     <div className="home-project-header"><h2>Active projects</h2><div className="home-project-tools">{searchOpen?<div className="home-search-field"><Search size={16}/><input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} aria-label="Filter projects by name" placeholder="Search projects"/><button onClick={()=>{setQuery('');setSearchOpen(false)}} aria-label="Clear search"><X size={14}/></button></div>:<button className="home-icon-control" onClick={showSearch} aria-label="Search project list"><FigmaIcon file="imgSearchIcon"/></button>}
       <div className="home-filter"><FigmaIcon file="imgListFilterIcon" size={17}/><select aria-label="Select status" value={filter} onChange={e=>setFilter(e.target.value)}><option value="All">Select status</option>{STATUSES.map(s=><option key={s} value={s}>{s}</option>)}<option value="Trials">Trials / review</option><option value="NPD">New projects</option><option value="Repair">Repairs</option></select><ChevronDown size={15}/></div></div></div>
     <div className="home-body">
       <section className="home-table" aria-label="Project list"><div className="home-table-head"><span>Product name / machine</span><span>Qty</span><span>Status</span><span>Progress</span><span/></div><div className="home-table-scroll" tabIndex={0} aria-label="Scroll through all projects">{filtered.length?filtered.map(p=><ProductRow p={p} key={p.id}/>):<div className="home-empty"><Search size={24}/><strong>No matching projects</strong><button onClick={()=>{setQuery('');setFilter('All')}}>Show all projects</button></div>}</div><div className="home-table-footer"><span>{filtered.length===total?`${total} projects · scroll to view all`:`Showing ${filtered.length} of ${total} projects`}</span><Link href="/production/">View all projects <FigmaIcon file="imgChevronRightIcon1" size={15}/></Link></div></section>
       <section className="home-summary"><h3>Production status</h3><div className="home-ring-wrap"><div className="home-ring" style={{background:ring}} role="img" aria-label={`${percentage}% of projects in progress`}><div className="home-ring-center"><strong>{percentage}%</strong><span>In progress</span></div></div></div><h4>{active} of {total} projects underway</h4><div className="home-legend">{breakdown.filter(x=>x.count>0||x.label!=='Completed').map(x=><div key={x.label}><span className="home-legend-color" style={{background:x.color}}/><span>{x.label}</span><strong>{String(x.count).padStart(2,'0')}</strong></div>)}</div><p className="home-summary-caption">Project status, not checklist completion.</p><Link className="home-action summary-action" href="/production/">View Production</Link></section>
     </div>
   </div>
 </div>;
}
