import type { Stamp } from './model';
export type MaterialLine = { id:string; text:string; name:string; qty:number|null; unit:string; approx:boolean; received:number; events:(Stamp&{quantity:number;previous:number})[] };
export type MaterialGroup = { id:string; name:string; projectId?:string; items:MaterialLine[] };
export type Requisition = { id:string; original:string; requested:Stamp; recipient:string; ordered?:Stamp; orderDate?:string; groups:MaterialGroup[]; example?:boolean };
export type StockItem = {id:string;name:string;qty:number;unit:string;category:string;min:number;notes:string;updated:Stamp};
export type Role = 'Admin'|'Editor'|'Viewer';
export const SAMPLE_MESSAGE='@Furqan Bhai Office\n\n* Chest Press - Flat\n.. 04 x 6204 bearing\n.. 02 x Bracket bearing (oval shape) inner bore 25mm\n\n* LegCurl/Lat pull down\n.. 02 x Rose bearing\n-----------------\n* Miscellaneous(routine items)\n.. PVC pipe (Black) 10 feet\n.. SS (304) shaft dia 16mm almost 6 feet\n.. SS (304) shaft dia 20mm 6 feet';
export function parseItem(line:string,i:string):MaterialLine {
  const text=line.trim().replace(/^\s*(?:\.\.|[-•])\s*/,'').trim();
  let name=text,qty:number|null=null,unit='',approx=false;
  const x=text.match(/^(\d+(?:\.\d+)?)\s*[x×]\s*(.+)$/i);
  const n=text.match(/\s+(almost\s+|approx(?:imately)?\.?\s+|about\s+|~\s*)?(\d+(?:\.\d+)?)\s*(feet|foot|ft|metres?|meters?|m|kg|pcs?|pieces?|lengths?|sets?|pairs?|litres?|liters?|sheets?)\.?$/i);
  const pre=text.match(/^(?:ordered\s+|need\s+|please order\s+)?(\d+(?:\.\d+)?)\s+(lengths?|pcs?|pieces?|sets?|pairs?|kg|feet|ft|sheets?)\s+(?:of\s+)?(.+)$/i);
  if(x){qty=+x[1];name=x[2].trim();unit='pcs';}
  else if(n){qty=+n[2];name=text.slice(0,n.index).trim();unit=n[3].toLowerCase();approx=!!n[1];}
  else if(pre){qty=+pre[1];unit=pre[2].toLowerCase();name=pre[3].trim()}
  if(/^(feet|foot)$/.test(unit))unit='ft'; if(/^pieces?$/.test(unit))unit='pcs';
  if(qty!==null&&qty<=0)qty=null;
  return {id:i,text,name,qty,unit,approx,received:0,events:[]};
}
export function parseMessage(message:string):{recipient:string;groups:MaterialGroup[]} {
  let recipient='',current:MaterialGroup|undefined; const groups:MaterialGroup[]=[];
  const group=(name:string)=>{const g={id:'g'+groups.length,name:name.trim()||'Unassigned materials',items:[] as MaterialLine[]};groups.push(g);return g};
  for(const raw of message.split(/\r?\n/)){
    const line=raw.trim(); if(!line||/^[-–—=_]+$/.test(line))continue;
    if(line.startsWith('@')&&!current){recipient=line.slice(1).trim();continue;}
    if(/^\*\s*/.test(line)){current=group(line.replace(/^\*\s*/,'').replace(/\*$/,'').trim());continue;}
    const sentence=line.match(/^(?:ordered|need|please order)\s+(.+?)\s+for\s+(?:the\s+)?(.+?)\.?$/i);
    if(sentence){current=group(sentence[2]);current.items.push(parseItem(sentence[1],current.id+'-0'));continue;}
    if(/^.+:$/.test(line)&&!line.startsWith('..')){current=group(line.slice(0,-1));continue;}
    if(!current)current=group('Unassigned materials');
    const item=parseItem(line,current.id+'-'+current.items.length);if(item.name)current.items.push(item);
  }
  return {recipient,groups:groups.filter(g=>g.items.length)};
}
export function completeLine(i:MaterialLine){return i.qty!==null&&i.qty>0&&i.received>=i.qty}
export function receiptProgress(r:Requisition){const items=r.groups.flatMap(g=>g.items),done=items.filter(completeLine).length;return {total:items.length,done,status:done===items.length&&done>0?'Received':items.some(i=>i.received>0)?'Partially received':r.ordered?'Ordered':'Requested'}}
export function updateReceived(r:Requisition,groupId:string,itemId:string,quantity:number,stamp:Stamp):Requisition {
  const item=r.groups.find(g=>g.id===groupId)?.items.find(i=>i.id===itemId);
  if(!item||item.qty===null||!Number.isFinite(quantity)||quantity<0||quantity>item.qty)throw Error('Enter a received quantity between zero and the requested quantity.');
  if(quantity===item.received)return r;
  return {...r,groups:r.groups.map(g=>g.id!==groupId?g:{...g,items:g.items.map(i=>i.id!==itemId?i:{...i,received:quantity,events:[...i.events,{...stamp,quantity,previous:i.received}]})})};
}
export function receiveAll(r:Requisition,stamp:Stamp,groupId?:string){let next=r;for(const g of r.groups.filter(g=>!groupId||g.id===groupId))for(const i of g.items){if(i.qty===null)throw Error('Confirm the missing quantity before receiving this item.');next=updateReceived(next,g.id,i.id,i.qty,stamp)}return next}
const isObj=(x:unknown):x is Record<string,any>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const isStamp=(x:unknown):x is Stamp=>isObj(x)&&typeof x.by==='string'&&typeof x.time==='string';
export function normalizeExtras(raw:Record<string,any>){
  const inventory:StockItem[]=raw.inventory===undefined?[]:raw.inventory;
  const requisitions:Requisition[]=raw.requisitions===undefined?[]:raw.requisitions;
  const roles:Record<string,Role>=isObj(raw.roles)?raw.roles:{};
  if(!Array.isArray(inventory)||!inventory.every(x=>isObj(x)&&typeof x.id==='string'&&typeof x.name==='string'&&Number.isFinite(x.qty)&&x.qty>=0&&Number.isFinite(x.min)&&x.min>=0&&typeof x.unit==='string'&&typeof x.category==='string'&&typeof x.notes==='string'&&isStamp(x.updated)))throw Error('Invalid inventory records.');
  if(!Array.isArray(requisitions)||!requisitions.every(r=>isObj(r)&&typeof r.id==='string'&&typeof r.original==='string'&&typeof r.recipient==='string'&&isStamp(r.requested)&&(!r.ordered||isStamp(r.ordered))&&Array.isArray(r.groups)&&r.groups.every(g=>isObj(g)&&typeof g.id==='string'&&typeof g.name==='string'&&Array.isArray(g.items)&&g.items.every(i=>isObj(i)&&typeof i.id==='string'&&typeof i.name==='string'&&typeof i.text==='string'&&typeof i.unit==='string'&&(i.qty===null||(Number.isFinite(i.qty)&&i.qty>0))&&Number.isFinite(i.received)&&i.received>=0&&(i.qty===null?i.received===0:i.received<=i.qty)&&Array.isArray(i.events)&&i.events.every(ev=>isStamp(ev)&&Number.isFinite((ev as any).quantity)&&Number.isFinite((ev as any).previous))))))throw Error('Invalid raw material receipts.');
  for(const [k,v] of Object.entries(roles))if(!['Admin','Editor','Viewer'].includes(v))delete roles[k];
  return {inventory,requisitions,roles};
}
