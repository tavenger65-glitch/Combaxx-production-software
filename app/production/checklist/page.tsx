'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Checklist } from '@/components/checklist';
function Content(){const p=useSearchParams(),id=p.get('id')??'',department=p.get('department')??'',unit=Math.max(0,Math.floor(Number(p.get('unit'))||0));return <Checklist key={id+':'+department+':'+unit} projectId={id} departmentId={department} initialUnit={unit}/>;}
export default function Page(){return <Suspense fallback={<p>Loading checklist…</p>}><Content/></Suspense>}
