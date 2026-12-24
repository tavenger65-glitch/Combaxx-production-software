import type {Project} from './model';
const ASSET='/dashboard/';
const imageMap:[RegExp,string,boolean][]=[
[/chest\s*press/i,'chest-press-reference.jpg',true], [/weight\s*plates?/i,'weight-plate-reference.jpg',true],
[/storage rack|dumbbell rack/i,'imgPhotoRack.webp',true], [/barbell dock/i,'imgPhotoDock.png',false], [/\bghd\b/i,'imgPhotoGhd.png',false], [/auto.adjustable.*bench/i,'imgPhotoBench.png',false], [/power sled|weight.*sled/i,'imgPhotoReferencePowerSled.png',true], [/multi.*grip/i,'imgPhotoGrip.png',true], [/forearm/i,'imgPhotoForearm.png',true], [/seated preacher/i,'imgPhotoPreacher.png',false], [/hip thrust/i,'imgPhotoHipThrust.png',false], [/olympic bench/i,'imgPhotoOlympic.png',true], [/eleiko flat bench/i,'imgPhotoFlatUtility.png',true],
];
export function projectPhoto(p:Project){if(p.image)return {src:p.image,reference:false,uploaded:true};const match=imageMap.find(([r])=>r.test(p.name));return match?{src:ASSET+match[1],reference:match[2],uploaded:false}:null}
export async function readPhoto(file:File):Promise<string>{
  if(!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error('Choose a JPG, PNG or WebP image.');
  if(file.size>20*1024*1024)throw Error('Image must be under 20 MB.');
  const bitmap=await createImageBitmap(file);try{const scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=c.getContext('2d');if(!ctx)throw Error('Could not read image.');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.78);}finally{bitmap.close()}
}
