import {config} from './config.js';
export function validateVerse(data) {
 if (!data || typeof data.verse !== 'string' || !data.verse.trim() || typeof data.reference !== 'string' || !data.reference.trim()) throw new Error('말씀 응답을 확인할 수 없어요. 잠시 후 다시 시도해 주세요.');
 return {id:data.id, verse:data.verse, reference:data.reference, name:data.name, reused:data.reused === true};
}
export async function fetchVerse(name, redraw = false, requestId = null) {
 if(config.mode==='demo') {
  await new Promise(resolve=>setTimeout(resolve,850));
  return validateVerse({id:'demo',verse:'오늘 이 자리에서 나눈 작은 마음이\n서로에게 따뜻한 선물이 되기를 바랍니다.\n함께하는 모든 걸음을 응원합니다.',reference:'화면 확인용 예시 · 성경 말씀 아님'});
 }
 if(!config.endpoint) throw new Error('말씀 서버 연결이 아직 설정되지 않았어요.');
 const url=new URL(config.endpoint,location.href);
 if(url.origin!==location.origin) throw new Error('동일 출처의 말씀 API를 설정해 주세요.');
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),config.timeoutMs);
 try {
  const response=await fetch(url,{signal:controller.signal,credentials:'same-origin',method:'POST',headers:{Accept:'application/json','Content-Type':'application/json','X-Pocha-Request':'1'},body:JSON.stringify({name,year:Number(location.pathname.split("/").filter(Boolean).pop()),redraw,requestId}),cache:'no-store'});
  if(!response.ok){const data=await response.json().catch(()=>null);throw new Error(data?.error?.message || '말씀을 가져오지 못했어요. 잠시 후 다시 시도해 주세요.');}
  return validateVerse(await response.json());
 } catch(error) {
  if(error.name==='AbortError') throw new Error('응답이 늦어지고 있어요. 다시 시도해 주세요.');
  if(error instanceof TypeError || error instanceof SyntaxError) throw new Error('서버 연결 또는 응답을 확인할 수 없어요. 다시 시도해 주세요.');
  throw error;
 } finally {clearTimeout(timer);}
}
