// Static-preview-safe URLs. Existing project and checklist screens are retained.
export const projectHref = (id:string, unit?:number) => '/production/detail/?id='+encodeURIComponent(id)+(unit===undefined?'':'&unit='+unit);
export const checklistHref = (id:string, department:string, unit=0) => '/production/checklist/?id='+encodeURIComponent(id)+'&department='+encodeURIComponent(department)+'&unit='+unit;
