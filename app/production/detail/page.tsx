'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProjectDetails } from '@/components/project';
function Content(){const p=useSearchParams(), id=p.get('id')??'', unit=Math.max(0,Math.floor(Number(p.get('unit'))||0));return <ProjectDetails key={id+':'+unit} projectId={id} initialUnit={unit}/>;}
export default function Page(){return <Suspense fallback={<p>Loading project…</p>}><Content/></Suspense>}
