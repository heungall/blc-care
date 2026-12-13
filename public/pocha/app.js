import {config} from './config.js';
import {fetchVerse} from './api.js';
import {generateWallpapers} from './wallpaper.js';
const $=id=>document.getElementById(id);
let current=null,busy=false,saving=false,urls=[],redrawRequestId=null;
$('demo-note').hidden=config.mode!=='demo';
function state(name){for(const id of ['intro','loading','result','error'])$(id).hidden=id!==name;}
async function draw(redraw=false){
 if(busy||saving)return;
 if(!$('name-form').reportValidity())return;
 busy=true;state('loading');$('status').textContent='말씀을 준비하고 있어요.';
 for(const id of ['draw','redraw','retry'])$(id).disabled=true;
 try{
  current=await fetchVerse($('participant-name').value,redraw,redraw ? (redrawRequestId ||= crypto.randomUUID()) : null);redrawRequestId=null;$('verse').textContent=current.verse;$('reference').textContent=current.reference;
  $('redraw').hidden=!config.allowRedraw;
  $('recipient').textContent=`${current.name || $('participant-name').value.trim()} 님의 말씀${current.reused?' · 기존에 받은 말씀이에요':''}`;state('result');
  $('status').textContent='말씀이 도착했어요. '+current.verse+' '+current.reference;
  $('status').classList.add('sr-only');
 }catch(error){if(redraw && current){state('result');announce(error.message);}else{state('error');$('error-text').textContent=error.message;$('status').textContent=error.message;$('status').classList.add('sr-only');}}
 finally{busy=false;for(const id of ['draw','redraw','retry'])$(id).disabled=false;}
}
$('name-form').addEventListener('submit',event=>{event.preventDefault();draw();});
$('redraw').addEventListener('click',()=>draw(true));
$('retry').addEventListener('click',()=>draw(false));
for(const id of ['change-name','error-back'])$(id).addEventListener('click',()=>{if(busy||saving)return;state('intro');current=null;redrawRequestId=null;$('status').textContent='';$('participant-name').value='';$('participant-name').focus();});
function announce(text){$('status').classList.remove('sr-only');$('status').textContent=text;}
$('copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(`${current.verse}\n\n${current.reference}`);announce('말씀 전문을 복사했어요.');}
 catch{announce('자동 복사를 사용할 수 없어요. 말씀 본문을 길게 누르거나 선택해서 복사해 주세요.');}
});
$('save').addEventListener('click',async()=>{
 if(!current||saving)return;
 saving=true;$('save').disabled=true;$('redraw').disabled=true;announce('저장할 이미지를 만들고 있어요.');
 try{
  const {images}=await generateWallpapers(current);
  for(const url of urls)URL.revokeObjectURL(url);urls=[];$('previews').replaceChildren();
  $('save-help').textContent=(images.length>1?`말씀 전문을 빠짐없이 담기 위해 ${images.length}장으로 나눴어요. 각 이미지를 저장해 주세요. `:'')+'PNG를 저장하거나 공유 메뉴를 이용하세요. 저장이 안 되면 이미지를 길게 눌러 저장해 주세요.';
  images.forEach(({blob,filename},index)=>{
   const url=URL.createObjectURL(blob);urls.push(url);
   const section=document.createElement('section');
   const title=document.createElement('h3');title.textContent=`${index+1} / ${images.length}`;
   const img=document.createElement('img');img.src=url;img.alt=`말씀 배경화면 ${index+1} / ${images.length}`;
   const link=document.createElement('a');link.href=url;link.download=filename;link.textContent='PNG 저장';
   const open=document.createElement('a');open.href=url;open.target='_blank';open.rel='noopener';open.textContent='이미지 열기';
   section.append(title,img,link,open);
   const file=new File([blob],filename,{type:'image/png'});
   if(navigator.canShare?.({files:[file]})){
    const share=document.createElement('button');share.textContent='공유 / 사진에 저장';
    share.addEventListener('click',async()=>{try{await navigator.share({files:[file],title:'블홍포차 말씀'});}catch(error){if(error.name!=='AbortError')$('save-help').textContent='공유를 사용할 수 없어요. PNG 저장 또는 이미지 열기를 이용해 주세요.';}});section.append(share);
   }
   $('previews').append(section);
  });
  $('save-dialog').showModal();announce('저장할 이미지가 준비됐어요.');
 }catch{announce('이미지를 만들지 못했어요. 다시 시도하거나 말씀 전문을 복사해 주세요.');}
 finally{saving=false;$('save').disabled=false;$('redraw').disabled=false;}
});
$('close-dialog').addEventListener('click',()=>$('save-dialog').close());
