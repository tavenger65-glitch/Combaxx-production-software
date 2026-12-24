import type { MetadataRoute } from 'next';
export default function manifest():MetadataRoute.Manifest {return {name:'COMBAXX Factory OS',short_name:'COMBAXX',description:'Department-level production tracking',start_url:'/',scope:'/',display:'standalone',background_color:'#f2f3f2',theme_color:'#17191b',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/icon-512.png',sizes:'512x512',type:'image/png'}]};}

export const dynamic = "force-static";
