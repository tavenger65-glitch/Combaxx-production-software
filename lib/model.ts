import { normalizeExtras, type StockItem, type Requisition, type Role } from './materials';
export const STATUSES = ['In production', 'Pending', 'Under trials', 'Under review', 'On hold', 'Completed'] as const;
export const TYPES = ['Unclassified', 'Customer order', 'NPD', 'Repair'] as const;
export type ProjectStatus = typeof STATUSES[number];
export type ProjectType = typeof TYPES[number];
export type TaskStatus = 'Not started' | 'Completed' | 'Revision required' | 'Not applicable' | 'In progress';
export type Stamp = { by: string; time: string };
export type Revision = Stamp & { id: string; reason: string; resolved?: Stamp };
export type Task = { status: TaskStatus; comment?: string; updated?: Stamp; revisions: Revision[] };
export type Note = Stamp & { text: string };
export type Audit = Stamp & { id: string; action: string; projectId?: string };
export type Department = { id: string; name: string; lead: string; icon: string; color: string; steps: string[] };
export type Project = {
  id: string; name: string; qty: number; start: string; due: string; status: ProjectStatus;
  type: ProjectType; reported: number | null; remarks: string; tasks: Record<string, Task>;
  departmentComments: Record<string, string>; notes: Note[];
  requests: { name: string; qty: number; ready: number }[]; demo?: boolean; historical?: boolean; image?: string; approval?: Stamp;
};
export type Data = { version: 2; projects: Project[]; departments: Department[]; audit: Audit[]; inventory: StockItem[]; requisitions: Requisition[]; roles: Record<string,Role> };
export const PEOPLE = ['Taimur', 'Mr. Furqan', 'Mr. Basit', 'Zubair Macha', 'Omar Saeed', 'Talha', 'Mr. Salman', 'Mr. Mushtaq', 'Mr. Imran', 'Mr. Albert'];
export const DEPARTMENTS: Department[] = [
  {id:'procurement',name:'Procurement',lead:'Unassigned',icon:'package',color:'blue',steps:['Raw materials','External laser cutting','Nuts and bolts','Receipt verification']},
  {id:'fabrication',name:'Fabrication',lead:'Mr. Salman',icon:'welding',color:'peach',steps:['Cutting and marking','Tacking','R&D trial','Amendments / final welding','Grinding and finishing','Machining request']},
  {id:'machining',name:'Machining',lead:'Mr. Mushtaq',icon:'settings',color:'blue',steps:['Component requirements','Lathe work','Milling / knurling','Dimensional inspection','Release components']},
  {id:'structural-qc',name:'Structural QC',lead:'Unassigned',icon:'shield',color:'blue',steps:['Structural and mechanical inspection']},
  {id:'seating',name:'Seating',lead:'Mr. Imran',icon:'chair',color:'lavender',steps:['Plywood cutting','Foam application','Leather stitching','Rear bolts','Underside carpet']},
  {id:'woodworking',name:'Woodworking',lead:'Mr. Albert',icon:'wood',color:'sand',steps:['Marking','Cutting','Grinding and sanding','Painting','Final finishing']},
  {id:'painting',name:'Paint & finishing',lead:'Unassigned',icon:'paint',color:'sage',steps:['Surface preparation','Primer / Astar','Drying','Polygate filling','Re-prime and dry','Final paint','Touch-up']},
  {id:'assembly',name:'Assembly',lead:'Mr. Furqan',icon:'assembly',color:'blue',steps:['Mechanical fittings','Rubber fittings','Seat installation','Final assembly']},
  {id:'quality',name:'Quality and approval',lead:'Taimur / Talha / Omar Saeed',icon:'check',color:'sage',steps:['Management QC','Stickering','CEO inspection','Revision clearance']},
];
const SEED: [string,string,number,string,ProjectStatus,number|null,string][] = [
  ['01','Storage Rack (Bilal)',2,'2026-12-05','In production',null,'Paint section — 14 Dec'],
  ['02','Weight Plates 25 kg',6,'2026-12-04','In production',80,''],
  ['03','Auto Adjustable Flat / Incline Bench',2,'2026-11-24','In production',null,'One unit in paint since 9 Dec'],
  ['04','Eleiko Flat Bench',1,'2026-11-10','In production',null,''],
  ['05','GHD',2,'2026-11-09','In production',null,'One unit in paint since 9 Dec'],
  ['06','Forearm Machine',1,'2026-11-23','In production',10,''],
  ['07','Olympic Bench',1,'','Pending',null,''],
  ['08','Hip Thrust',1,'2026-11-01','On hold',null,'On hold by Talha'],
  ['09','Seated Preacher Curl',1,'2026-11-09','In production',null,'Seat amendment; resumed 23 Nov'],
  ['10','Power Sled (New Design)',2,'2026-12-12','In production',null,''],
  ['12','Dumbbell Rack (Old)',1,'','Pending',null,''],
  ['13','Chest Press Flat (2nd)',1,'2026-12-07','In production',null,''],
];
export const keyOf = (unit: number, dept: string, step: number) => `${unit}:${dept}:${step}`;
export const deptKey = (unit: number, dept: string) => `${unit}:${dept}`;
export const getTask = (p: Project, unit: number, dept: string, step: number): Task =>
  p.tasks[keyOf(unit, dept, step)] ?? {status:'Not started', revisions:[]};
export const id = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)+Math.random().toString(36).slice(2);
export function makeProject(fields: Pick<Project,'id'|'name'|'qty'|'start'|'due'|'type'|'remarks'>): Project {
  return {...fields,status:'Pending',reported:null,tasks:{},departmentComments:{},notes:[],requests:[]};
}
export function initialData(): Data {
  const projects = SEED.map(([id,name,qty,start,status,reported,remarks])=>({...makeProject({id,name,qty,start,due:'',type:'Unclassified',remarks}),status,reported,historical:true}));
  const demo = {...makeProject({id:'DEMO-01',name:'Chest Press',qty:1,start:'2026-12-12',due:'2026-12-24',type:'Customer order',remarks:'Flat · Plate loaded. Illustrative checklist for testing.'}),status:'In production' as const,demo:true};
  for(const d of DEPARTMENTS.slice(0,1)) d.steps.forEach((_,i)=>demo.tasks[keyOf(0,d.id,i)]={status:'Completed',revisions:[],updated:{by:'Demo data',time:'2026-12-18T09:00:00+05:00'}});
  demo.tasks[keyOf(0,'machining',0)]={status:'Completed',revisions:[],updated:{by:'Demo data',time:'2026-12-18T10:00:00+05:00'}};
  demo.tasks[keyOf(0,'painting',0)]={status:'Completed',revisions:[],updated:{by:'Demo data',time:'2026-12-18T14:00:00+05:00'}};
  demo.tasks[keyOf(0,'painting',1)]={status:'Completed',revisions:[],updated:{by:'Demo data',time:'2026-12-18T14:30:00+05:00'}};
  demo.tasks[keyOf(0,'painting',2)]={status:'In progress',revisions:[]};
  return {version:2,projects:[demo,...projects],departments:structuredClone(DEPARTMENTS),audit:[],inventory:[],requisitions:[],roles:{}};
}
export function counts(tasks: Task[]) {
  const total=tasks.filter(t=>t.status!=='Not applicable').length;
  const done=tasks.filter(t=>t.status==='Completed').length;
  const revision=tasks.filter(t=>t.status==='Revision required').length;
  const na=tasks.length-total;
  return {total,done,revision,na,pending:total-done-revision,percent:total?Math.round(100*done/total):null};
}
export function departmentProgress(p: Project, unit:number, d:Department) {
  return counts(d.steps.map((_,i)=>getTask(p,unit,d.id,i)));
}
export function projectProgress(p: Project, departments: Department[], unit?: number) {
  const tasks = (unit===undefined?Array.from({length:p.qty},(_,i)=>i):[unit]).flatMap(u=>departments.flatMap(d=>d.steps.map((_,i)=>getTask(p,u,d.id,i))));
  return counts(tasks);
}
export const canApprove = (p: Project, ds: Department[]) => {const c=projectProgress(p,ds);return c.total>0&&c.done===c.total;};
export function record(data: Data, actor: string, action: string, projectId?: string, time = new Date().toISOString()): Data {
  return {...data,audit:[{id:id(),by:actor,time,action,projectId},...data.audit]};
}
export function updateProject(data:Data, projectId:string, actor:string, action:string, fn:(p:Project)=>Project, time = new Date().toISOString()):Data {
  if(!data.projects.some(p=>p.id===projectId)) return data;
  return record({...data,projects:data.projects.map(p=>p.id===projectId?fn(p):p)},actor,action,projectId,time);
}
export function setTask(data:Data, projectId:string, unit:number, deptId:string, step:number, status:TaskStatus, actor:string, reason='', time = new Date().toISOString()):Data {
  const p=data.projects.find(p=>p.id===projectId);
  const d=data.departments.find(d=>d.id===deptId);
  if(!p||!d||!Number.isInteger(unit)||unit<0||unit>=p.qty||!d.steps[step]) throw Error('Invalid checklist item.');
  if((status==='Revision required'||status==='Not applicable')&&!reason.trim()) throw Error('Please enter a reason.');
  const old=getTask(p,unit,deptId,step), stamp={by:actor,time};
  if(old.status===status&&status!=='Revision required'&&status!=='Not applicable') return data;
  let revisions=old.revisions.map(r=>({...r}));
  if(status==='Revision required') revisions.push({...stamp,id:id(),reason:reason.trim()});
  if(status==='Completed') revisions=revisions.map(r=>r.resolved?r:{...r,resolved:stamp});
  // An unresolved revision cannot be hidden by an N/A or reset; resolve first.
  if(old.status==='Revision required'&&status!=='Completed'&&status!=='Revision required') throw Error('Complete the open revision before changing this item.');
  const task:Task={...old,status,updated:stamp,revisions,comment:reason.trim()||old.comment};
  const changed=updateProject(data,projectId,actor,`${p.name} · Unit ${unit+1} · ${d.name} · ${d.steps[step]}: ${old.status} → ${status}${reason.trim()?' — '+reason.trim():''}`,proj=>{
    const updated={...proj,tasks:{...proj.tasks,[keyOf(unit,deptId,step)]:task}};
    if(updated.status==='Completed'&&!canApprove(updated,data.departments)) return {...updated,status:'In production',approval:undefined};
    return updated;
  },time);
  return changed;
}
export function approve(data:Data, projectId:string, actor:string,time=new Date().toISOString()):Data {
  const p=data.projects.find(p=>p.id===projectId);
  if(!p||!canApprove(p,data.departments)) throw Error('Finish all applicable checklist items before approval.');
  return updateProject(data,projectId,actor,`${p.name}: final approval granted`,p=>({...p,status:'Completed',approval:{by:actor,time}}),time);
}
export function deadline(due:string, today=karachiDate()): {label:string; tone:string; days:number|null} {
  if(!due)return {label:'No deadline set',tone:'neutral',days:null};
  const days=Math.round((Date.parse(due+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000);
  if(!Number.isFinite(days))return {label:'Invalid deadline',tone:'neutral',days:null};
  return days<0?{label:`${-days}d overdue`,tone:'error',days}:days===0?{label:'Due today',tone:'error',days}:{label:`${days}d remaining`,tone:days<=3?'warning':'neutral',days};
}
export function karachiDate(date=new Date()) {return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);}
export function formatStamp(time:string) {const date=new Date(time);return Number.isNaN(+date)?time:new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',dateStyle:'medium',timeStyle:'short'}).format(date);}
export const isDate=(v:unknown):v is string=>typeof v==='string'&&(v===''||(/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v));
const obj=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v:unknown):v is string=>typeof v==='string';
const stamp=(v:unknown):v is Stamp & Record<string,any>=>obj(v)&&str(v.by)&&str(v.time);
const statuses:TaskStatus[]=['Not started','Completed','Revision required','Not applicable','In progress'];
// V1.1 backup import: retain project records and map unit/department/step keys to stable IDs.
// Employee data is deliberately excluded from the new app.
export function importData(raw:unknown):Data {
  if(!obj(raw)||!Array.isArray(raw.projects)||!Array.isArray(raw.audit))throw Error('Invalid COMBAXX backup.');
  const legacy=raw.version!==2;
  const departments=structuredClone(DEPARTMENTS);
  const oldDepartments=legacy?raw.teams:raw.departments;
  if(!Array.isArray(oldDepartments)||oldDepartments.length!==departments.length)throw Error('Unsupported department structure.');
  for(let i=0;i<departments.length;i++){
    const d=oldDepartments[i];
    if(!obj(d)||!str(d.lead)||!Array.isArray(d.steps)||d.steps.length!==departments[i].steps.length||!d.steps.every(str)||(!legacy&&d.id!==departments[i].id))throw Error('Invalid department structure.');
    departments[i].lead=d.lead;
    departments[i].steps=d.steps;
  }
  const seen=new Set<string>();
  const projects:Project[]=raw.projects.map((p:unknown)=>{
    if(!obj(p)||!str(p.id)||!p.id||seen.has(p.id)||!str(p.name)||!p.name.trim()||!Number.isInteger(p.qty)||p.qty<1||p.qty>500||!STATUSES.includes(p.status)||!TYPES.includes(p.type??'Unclassified')||!isDate(p.start??'')||!isDate(p.due??'')||!obj(p.tasks)||!Array.isArray(p.notes)||!Array.isArray(p.requests))throw Error('Invalid project data.');
    seen.add(p.id);
    const result:Project={...makeProject({id:p.id,name:p.name,qty:p.qty,start:p.start??'',due:p.due??'',type:p.type??'Unclassified',remarks:str(p.remarks)?p.remarks:''}),status:p.status,reported:typeof p.reported==='number'&&p.reported>=0&&p.reported<=100?p.reported:null,demo:p.demo===true?true:undefined,historical:typeof p.historical==='boolean'?p.historical:undefined,image:typeof p.image==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(p.image)&&p.image.length<2000000?p.image:undefined};
    const normalized:Record<string,Task>={};
    for(const [k,t] of Object.entries(p.tasks)){
      if(!obj(t)||!str(t.status))throw Error('Invalid task record.');
      const parts=k.split(legacy?'-':':');const u=Number(parts[0]),si=Number(parts[2]);const d=legacy?departments[Number(parts[1])]:departments.find(d=>d.id===parts[1]);
      if(parts.length!==3||!Number.isInteger(u)||u<0||u>=result.qty||!d||!d.steps[si]||!Number.isInteger(si))throw Error('Invalid task key.');
      const status=statuses.includes(t.status as TaskStatus)?t.status as TaskStatus:legacy?(t.status==='Not recorded'?'Not started':'In progress'):null;
      if(!status)throw Error('Invalid task status.');
      const revisions=legacy?(status==='Revision required'?[{id:id(),by:'Imported V1.1',time:'Not recorded',reason:str(t.comment)&&t.comment.trim()?t.comment:'Original reason unavailable'}]:[]):t.revisions;
      if(!Array.isArray(revisions)||!revisions.every(r=>obj(r)&&str(r.id)&&str(r.reason)&&(!r.resolved||stamp(r.resolved))&&stamp(r)))throw Error('Invalid revision history.');
      normalized[keyOf(u,d.id,si)]={status,revisions,comment:str(t.comment)?t.comment:undefined,updated:stamp(t.updated)?t.updated:undefined};
    }
    result.tasks=normalized;
    if(obj(p.departmentComments))for(const [k,v] of Object.entries(p.departmentComments)){
      if(!str(v))throw Error('Invalid comment.');
      const [u,d]=k.split(legacy?'-':':');const dept=legacy?departments[Number(d)]?.id:d;
      if(dept&&departments.some(x=>x.id===dept)&&Number.isInteger(Number(u))&&Number(u)>=0&&Number(u)<result.qty)result.departmentComments[deptKey(Number(u),dept)]=v;
    }
    result.notes=p.notes.map((n:unknown)=>{if(!obj(n)||!str(n.text)||!stamp(n))throw Error('Invalid note.');return {by:n.by,time:n.time,text:n.text};});
    result.requests=p.requests.map((r:unknown)=>{if(!obj(r)||!str(r.name)||!Number.isInteger(r.qty)||r.qty<1||!Number.isInteger(r.ready)||r.ready<0||r.ready>r.qty)throw Error('Invalid component request.');return {name:r.name,qty:r.qty,ready:r.ready};});
    if(stamp(p.approval))result.approval=p.approval;
    return result;
  });
  const audit:Audit[]=raw.audit.map((a:unknown)=>{if(!obj(a)||!str(a.action)||!stamp(a))throw Error('Invalid audit history.');return {id:str(a.id)?a.id:id(),by:a.by,time:a.time,action:a.action,projectId:str(a.projectId)?a.projectId:undefined};});
  return {version:2,projects,departments,audit,...normalizeExtras(raw)};
}

export function roleFor(data:Data,person:string):Role {return data.roles[person]??(["Taimur","Omar Saeed","Mr. Furqan","Mr. Basit"].includes(person)?"Admin":["Zubair Macha","Talha"].includes(person)?"Viewer":"Editor");}
