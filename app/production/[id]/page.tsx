import { ProjectDetails } from '@/components/project';
export default async function Page({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{unit?:string}>}){const {id}=await params;const {unit}=await searchParams;return <ProjectDetails key={id} projectId={id} initialUnit={Math.max(0,Math.floor(Number(unit)||0))}/>;}
