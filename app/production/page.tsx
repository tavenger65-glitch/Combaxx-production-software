import { Production } from '@/components/dashboard';
export default async function Page({searchParams}:{searchParams:Promise<{filter?:string}>}){const {filter}=await searchParams;return <Production key={filter??'All'} initialFilter={filter??'All'}/>;}
