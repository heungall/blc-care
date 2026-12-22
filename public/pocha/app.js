import {config} from './config.js';
import {fetchVerse} from './api.js';
import {generateWallpapers} from './wallpaper.js';
import {generatePrints, PRINT_YEAR} from './print.js';
const $=id=>document.getElementById(id);
let current=null,busy=false,saving=false,urls=[];
$('demo-note').hidden=config.mode!=='demo';
$('print').hidden=Number(location.pathname.split('/').filter(Boolean).pop())!==PRINT_YEAR;
function state(name){for(const id of ['intro','loading','result','error'])$(id).hidden=id!==name;}
async function draw(){
 if(busy||saving)return;
 if(!$('name-form').reportValidity())return;
 busy=true;state('loading');$('status').textContent='말씀을 준비하고 있어요.';
 for(const id of ['draw','retry'])$(id).disabled=true;
 try{
  current=await fetchVerse($('participant-name').value);$('verse').textContent=current.verse;
  const length=Array.from(current.verse).length;$('verse').dataset.length=length>180?'long':length>90?'medium':'short';
  $('reference').textContent=current.reference;
  $('recipient').textContent=`${current.name || $('participant-name').value.trim()} 님의 말씀${current.reused?' · 기존에 받은 말씀이에요':''}`;state('result');
  $('status').textContent='말씀이 도착했어요. '+current.verse+' '+current.reference;
  $('status').classList.add('sr-only');
 }catch(error){state('error');$('error-text').textContent=error.message;$('status').textContent=error.message;$('status').classList.add('sr-only');}
 finally{busy=false;for(const id of ['draw','retry'])$(id).disabled=false;}
}
$('name-form').addEventListener('submit',event=>{event.preventDefault();draw();});
$('retry').addEventListener('click',()=>draw());
for(const id of ['change-name','error-back'])$(id).addEventListener('click',()=>{if(busy||saving)return;state('intro');current=null;$('status').textContent='';$('participant-name').value='';$('participant-name').focus();});
function announce(text){$('status').classList.remove('sr-only');$('status').textContent=text;}
$('copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(`${current.verse}\n\n${current.reference}`);announce('말씀 전문을 복사했어요.');}
 catch{announce('자동 복사를 사용할 수 없어요. 말씀 본문을 길게 누르거나 선택해서 복사해 주세요.');}
});
async function saveImages(print){
 if(!current||saving)return;
 saving=true;for(const id of ['save','print'])$(id).disabled=true;announce(print?'출력용 이미지를 만들고 있어요.':'폰 배경화면용 이미지를 만들고 있어요.');
 try{
  const {images,width,height}=await (print?generatePrints(current):generateWallpapers(current));
  for(const url of urls)URL.revokeObjectURL(url);urls=[];$('previews').replaceChildren();
  $('save-title').textContent=print?'출력용 이미지':'폰 배경화면용 이미지';
  $('image-note').textContent=print?`${width} × ${height} PNG · 인쇄할 때 원본 비율을 유지해 주세요.`:'1800 × 2700 PNG · 기기에 맞춰 배경화면 위치를 조정하세요.';
  $('save-help').textContent=(images.length>1?`말씀 전문을 빠짐없이 담기 위해 ${images.length}장으로 나눴어요. 각 이미지를 저장해 주세요. `:'')+'PNG를 저장하거나 공유 메뉴를 이용하세요. 저장이 안 되면 이미지를 길게 눌러 저장해 주세요.';
  images.forEach(({blob,filename},index)=>{
   const url=URL.createObjectURL(blob);urls.push(url);
   const section=document.createElement('section');
   const title=document.createElement('h3');title.textContent=`${index+1} / ${images.length}`;
   const img=document.createElement('img');img.src=url;img.alt=`${print?'출력용 말씀':'말씀 배경화면'} ${index+1} / ${images.length}`;
   const link=document.createElement('a');link.href=url;link.download=filename;link.textContent=print?'출력용 저장':'폰 배경화면용 저장';
   const open=document.createElement('a');open.href=url;open.target='_blank';open.rel='noopener';open.textContent='이미지 열기';
   section.append(title,img,link,open);
   const file=new File([blob],filename,{type:'image/png'});
   if(navigator.canShare?.({files:[file]})){
    const share=document.createElement('button');share.textContent='공유 / 사진에 저장';
    share.addEventListener('click',async()=>{try{await navigator.share({files:[file],title:'블홍포차 말씀'});}catch(error){if(error.name!=='AbortError')$('save-help').textContent='공유를 사용할 수 없어요. 저장 버튼 또는 이미지 열기를 이용해 주세요.';}});section.append(share);
   }
   $('previews').append(section);
  });
  $('save-dialog').showModal();announce(print?'출력용 이미지가 준비됐어요.':'폰 배경화면용 이미지가 준비됐어요.');
 }catch(error){announce(print?error.message:'이미지를 만들지 못했어요. 다시 시도하거나 말씀 전문을 복사해 주세요.');}
 finally{saving=false;for(const id of ['save','print'])$(id).disabled=false;}
}
$('save').addEventListener('click',()=>saveImages(false));
$('print').addEventListener('click',()=>saveImages(true));
$('close-dialog').addEventListener('click',()=>$('save-dialog').close());
