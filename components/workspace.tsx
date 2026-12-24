'use client';
import { projectHref, checklistHref } from '@/lib/routes';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bell, Boxes, ChartNoAxesColumn, ClipboardList, Clock3, Factory, LayoutGrid, LogOut, Moon, Plus, Settings, Sun, X, Menu, ReceiptText, Package, CalendarCheck } from 'lucide-react';
import { type Data, initialData, importData, PEOPLE, deadline, projectProgress, roleFor } from '@/lib/model';
type Theme = 'light'|'dark';
type State = {data:Data; actor:string; role:'Admin'|'Editor'|'Viewer'; canEdit:boolean; theme:Theme; toggleTheme:()=>void; run:(operation:(data:Data)=>Data)=>boolean; notify:(text:string)=>void; signOut:()=>void; restore:(data:Data)=>void; };
const Context=createContext<State|null>(null);
export function useWorkspace(){const ctx=useContext(Context);if(!ctx)throw Error('Missing workspace provider');return ctx;}
const STORAGE='combaxx-next-v2', ACTOR='combaxx-next-actor', THEME='combaxx-next-theme';
const nav=[{href:'/',label:'Overview',icon:LayoutGrid},{href:'/production/',label:'Production',icon:ClipboardList},{href:'/inventory/',label:'Inventory',icon:Boxes},{href:'/materials/',label:'Raw Material Orders',icon:ReceiptText},{href:'/departments/',label:'Departments',icon:Factory},{href:'/activity/',label:'Daily Tasks',icon:CalendarCheck},{href:'/settings/',label:'Settings',icon:Settings}];
function Logo(){return <div className="brand"><div className="brandmark">C.</div><div><strong>COMBAXX</strong><span>FACTORY OS</span></div></div>}
export function Workspace({children}:{children:ReactNode}){
  const [data,setData]=useState<Data>(()=>initialData());
  const [ready,setReady]=useState(false),[actor,setActor]=useState(''),[theme,setTheme]=useState<Theme>('light'),[message,setMessage]=useState(''),[storageError,setStorageError]=useState(''),[notifications,setNotifications]=useState(false);
  const pathname=usePathname(); const router=useRouter(); const home=pathname==='/';const [menu,setMenu]=useState(false);const role=roleFor(data,actor),canEdit=role!=='Viewer';
  useEffect(()=>{setMenu(false)},[pathname]);
  useEffect(()=>{
    try{
      const stored=localStorage.getItem(STORAGE);
      if(stored) {const imported=importData(JSON.parse(stored));const historicalIds=new Set(initialData().projects.filter(p=>p.historical).map(p=>p.id));setData({...imported,projects:imported.projects.map(p=>historicalIds.has(p.id)&&p.historical===undefined?{...p,historical:true}:p)});}
      const account=sessionStorage.getItem(ACTOR);
      if(account&&PEOPLE.includes(account))setActor(account);
      if(localStorage.getItem(THEME)==='dark')setTheme('dark');
    }catch{setStorageError('Saved data could not be loaded. Existing browser storage has not been overwritten. Use Settings to import a valid backup.');}
    setReady(true);
  },[]);
  useEffect(()=>{
    if(!ready||storageError)return;
    try{localStorage.setItem(STORAGE,JSON.stringify(data));}catch{setStorageError('Browser storage is unavailable or full. Export a backup before closing this page.');}
  },[data,ready,storageError]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;if(ready)try{localStorage.setItem(THEME,theme)}catch{}},[theme,ready]);
  useEffect(()=>{if(!message)return;const timer=window.setTimeout(()=>setMessage(''),5000);return()=>window.clearTimeout(timer);},[message]);
  function run(operation:(data:Data)=>Data){try{if(!canEdit)throw Error('This account has review-only access in the demo.');const next=operation(data);setData(next);return true;}catch(error){setMessage(error instanceof Error?error.message:'An update could not be saved.');return false;}}
  function signOut(){try{sessionStorage.removeItem(ACTOR)}catch{}setActor('');setNotifications(false);router.push('/');}
  function login(name:string){setActor(name);try{sessionStorage.setItem(ACTOR,name)}catch{};}
  function toggleTheme(){setTheme(t=>t==='light'?'dark':'light');}
  if(!ready)return <div className="loading"><div className="brandmark">C.</div><p>Loading workspace…</p></div>;
  if(!actor)return <Login onLogin={login}/>;
  const alerts=data.projects.filter(p=>p.status!=='Completed'&&deadline(p.due).days!==null&&deadline(p.due).days!<=5);
  const state:State={data,actor,role,canEdit,theme,toggleTheme,run,notify:setMessage,signOut,restore:(imported)=>{if(role!=='Admin'){setMessage('Only a demo admin can restore data.');return;}setData(imported);setStorageError('');}};
  return <Context.Provider value={state}><div className={home?'shell home-shell':'shell'}>
    <div className="mobile-appbar"><Logo/><button className="icon-button" aria-label={menu?'Close navigation':'Open navigation'} onClick={()=>setMenu(v=>!v)}>{menu?<X size={22}/>:<Menu size={22}/>}</button></div>{menu&&<button className="mobile-scrim" aria-label="Close navigation" onClick={()=>setMenu(false)}/>}<aside className={'sidebar '+(menu?'menu-open':'')}>
      {home?<><img className="home-identity" src="/dashboard/imgCombaxxIdentity.svg" width={81} height={58} alt="COMBAXX"/>
      <div className="home-nav">{[
        ['Overview','/','imgLayoutDashboardIcon'],
        ['Orders','/production/','imgClipboardListIcon'],
        ['New products','/production/?filter=NPD','imgPackageIcon'],
        ['Inventory','/inventory/','imgBoxesIcon'],
        ['Raw Material Orders','/materials/','receipt'],
        ['Production','/departments/','imgFactoryIcon'],
        ['Daily Tasks','/activity/','imgCalendarCheckIcon'],
        ['Settings','/settings/','imgSettingsIcon']
      ].map(([label,href,img])=>href?<Link className={'home-nav-link '+(label==='Overview'?'selected':'')} key={label} href={href} aria-current={label==='Overview'?'page':undefined}>{img==='receipt'?<ReceiptText size={18}/>:<img src={'/dashboard/'+img+'.svg'} width={18} height={18} alt=""/>}<span>{label}</span></Link>:<button className="home-nav-link" key={label} onClick={()=>setMessage('Inventory management will be connected in the next phase.')}>{img==='receipt'?<ReceiptText size={18}/>:<img src={'/dashboard/'+img+'.svg'} width={18} height={18} alt=""/>}<span>{label}</span></button>)}</div>
      <div className="home-nav-bottom"><button className="home-nav-link" onClick={toggleTheme}>{theme==='light'?<Moon size={18}/>:<Sun size={18}/>}<span>{theme==='light'?'Dark mode':'Light mode'}</span></button><button className="home-nav-link home-logout" onClick={signOut}><img src="/dashboard/imgLogOutIcon.svg" width={19} height={19} alt=""/><span>Log out</span></button></div></>:<>

      <Logo/>
      <div className="navlinks">{nav.map(({href,label,icon:Icon})=><Link key={href} href={href} className={pathname===href||pathname===href.replace(/\/$/,'')||(href!=='/'&&pathname.startsWith(href))?'navlink selected':'navlink'}><Icon size={19}/><span>{label}</span></Link>)}</div>
      <div className="sidebar-bottom"><button className="side-btn" onClick={toggleTheme}>{theme==='light'?<Moon size={18}/>:<Sun size={18}/>}<span>{theme==='light'?'Dark mode':'Light mode'}</span></button><button className="side-btn" onClick={signOut}><LogOut size={18}/><span>Sign out</span></button><div className="profile"><div className="avatar">{actor.split(' ').filter(x=>x!=='Mr.').map(s=>s[0]).slice(0,2).join('')}</div><div><strong>{actor}</strong><small>{role} · Demo</small></div></div></div>
      </>}
    </aside>
    <div className="main-area">
      {!home&&<header className="topbar"><div className="mobile-brand"><Logo/></div><div className="work-indicator"><span className="online-dot"/> Factory workspace <span className="light-text">/ Demo</span></div><div className="toolbar"><button className="icon-button mobile-theme" onClick={toggleTheme} aria-label="Toggle theme">{theme==='light'?<Moon size={20}/>:<Sun size={20}/>}</button><button className="icon-button notification-trigger" onClick={()=>setNotifications(v=>!v)} aria-label="Notifications" aria-expanded={notifications}><Bell size={20}/>{alerts.length>0&&<span className="notification-dot"/>}</button><Link className="button primary new-top" href="/production/new/"><Plus size={17}/> New project</Link></div></header>}
      {notifications&&<section className="notification-popover card" aria-label="Notifications"><div className="section-heading"><h3>Deadline alerts</h3><button className="icon-button" onClick={()=>setNotifications(false)} aria-label="Close notifications"><X size={19}/></button></div>{alerts.length?alerts.map(p=><Link className="notification-item" href={projectHref(p.id)} onClick={()=>setNotifications(false)} key={p.id}><div><strong>{p.name}</strong><small>{projectProgress(p,data.departments).percent??0}% checklist completion</small></div><span className={'pill '+deadline(p.due).tone}>{deadline(p.due).label}</span></Link>):<p className="muted">No upcoming deadline alerts.</p>}</section>}
      <main>{!canEdit&&<div className="notice warning">Review-only demo account. Switch to an editor to change records.</div>}{storageError&&<div className="notice warning" role="alert">{storageError}</div>}{children}</main>
      {!home&&<footer className="footer">COMBAXX Factory OS · Local demonstration · Pakistan time (PKT)</footer>}
    </div>
    {message&&<div className="toast" role="status"><span>{message}</span><button aria-label="Dismiss message" onClick={()=>setMessage('')}><X size={17}/></button></div>}
  </div></Context.Provider>;
}
function Login({onLogin}:{onLogin:(name:string)=>void}){
  const [person,setPerson]=useState('Taimur'),[pin,setPin]=useState(''),[error,setError]=useState('');
  return <div className="login-page"><div className="login-visual"><Logo/><div><Factory size={42}/><h1>Your factory.<br/>One workspace.</h1><p>Production checklists, revisions and deadlines in one place.</p></div><small>COMBAXX · FACTORY OS</small></div><div className="login-main"><form className="login-form" onSubmit={e=>{e.preventDefault();if(pin==='1234')onLogin(person);else setError('Use the demonstration PIN: 1234.')}}><span className="login-mobile"><Logo/></span><h1>Welcome back.</h1><p className="muted">Choose your demo account to continue.</p><label htmlFor="person">Account</label><select id="person" value={person} onChange={e=>setPerson(e.target.value)}>{PEOPLE.map(p=><option key={p}>{p}</option>)}</select><label htmlFor="pin">Demo PIN</label><input id="pin" type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={e=>{setPin(e.target.value);setError('')}} placeholder="1234" required/>{error&&<p className="error-text" role="alert">{error}</p>}<button className="button primary full" type="submit">Enter workspace</button><div className="notice"><ChartNoAxesColumn size={18}/><span>Demo PIN: <strong>1234</strong><br/>Accounts are simulated; this is not secure authentication.</span></div></form></div></div>;
}
