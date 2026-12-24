'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Production } from '@/components/dashboard';
function Content(){const p=useSearchParams(),filter=p.get('filter')??'All';return <Production key={filter} initialFilter={filter}/>;}
export default function Page(){return <Suspense fallback={<p>Loading production…</p>}><Content/></Suspense>}
